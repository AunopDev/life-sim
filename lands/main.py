"""เส้นทางสู่ทำเนียบ: เกมเสียดสีการเมือง รันด้วย  py main.py"""
import random
import sys

import pygame

import art
import content
from art import TILE
from logic import MAX_ENERGY, SAVE_FILE, START_POS, GameState

WIDTH, HEIGHT = 960, 640
SPEED = 220
WHITE, YELLOW, GRAY = (255, 255, 255), (255, 215, 80), (135, 135, 150)
NAVY, BLUE, HOVER = (14, 16, 38), (35, 45, 110), (65, 80, 170)
THAI_MARKS = "ัิีึืฺุู็่้๊๋์ํ๎"
# ใช้ตำแหน่งปุ่ม (scancode) จึงเดินได้แม้แป้นพิมพ์อยู่ภาษาไทย
MOVE_KEYS = {
    pygame.KSCAN_W: (0, -1), pygame.KSCAN_UP: (0, -1),
    pygame.KSCAN_S: (0, 1), pygame.KSCAN_DOWN: (0, 1),
    pygame.KSCAN_A: (-1, 0), pygame.KSCAN_LEFT: (-1, 0),
    pygame.KSCAN_D: (1, 0), pygame.KSCAN_RIGHT: (1, 0),
}


def option(text, action, enabled=True):
    return {"text": text, "action": action, "enabled": enabled}


class Game:
    def __init__(self):
        pygame.init()
        pygame.display.set_caption("เส้นทางสู่ทำเนียบ")
        self.screen = pygame.display.set_mode((WIDTH, HEIGHT), pygame.SCALED | pygame.RESIZABLE)
        self.clock = pygame.time.Clock()
        self.font = pygame.font.SysFont("leelawadeeui,tahoma", 20)
        self.big = pygame.font.SysFont("leelawadeeui,tahoma", 34, bold=True)
        self.huge = pygame.font.SysFont("leelawadeeui,tahoma", 60, bold=True)
        self.mode = "menu"          # menu, create, walk, dialog, journal, ending
        self.state = None
        self.dialog = None
        self.messages = []
        self.message_time = 0
        self.buttons = []           # (กรอบปุ่ม, ฟังก์ชัน) ของเฟรมล่าสุด ใช้รับคลิกเมาส์
        self.backgrounds = {}
        self.walk_clock = 0
        self.held = set()           # scancode ของปุ่มที่กดค้างอยู่
        self.new_name, self.new_background, self.new_color = "", 0, 0

    # ---------- ตัวช่วย ----------
    @property
    def area(self):
        return content.AREAS[self.state.area]

    def notify(self, *lines):
        self.messages = [line for line in lines if line]
        self.message_time = 6

    def open_dialog(self, title, text, options):
        self.dialog = {"title": title, "text": text, "options": options}
        self.mode = "dialog"

    def close_dialog(self):
        self.mode = "walk"

    def check_ending(self):
        if self.state.ending():
            self.mode = "ending"

    # ---------- เริ่ม / โหลด / เซฟ ----------
    def start_create(self):
        self.new_name, self.new_background, self.new_color = "", 0, 0
        self.mode = "create"
        pygame.key.start_text_input()

    def start_game(self):
        name = self.new_name.strip() or "สมหวัง"
        self.state = GameState(name, self.new_background, self.new_color)
        self.mode = "walk"
        self.notify(f"ยินดีต้อนรับ ผู้ใหญ่{name}", "คุยกับคนที่มีเครื่องหมาย ! กด J ดูภารกิจ")

    def save_game(self):
        try:
            self.state.save()
            self.notify("เซฟเกมแล้ว")
        except OSError as error:
            self.notify(f"เซฟไม่สำเร็จ: {error}")

    def load_game(self):
        if not SAVE_FILE.exists():
            self.notify("ยังไม่มีไฟล์เซฟ")
            return
        try:
            self.state = GameState.load()
        except (OSError, ValueError):
            self.notify("โหลดไฟล์เซฟไม่สำเร็จ")
            return
        self.mode = "walk"
        self.notify("โหลดเกมแล้ว")
        self.check_ending()

    # ---------- การโต้ตอบ ----------
    def things(self):
        """สิ่งที่กด E ได้: (ชื่อ, กรอบในแผนที่, ฟังก์ชัน)"""
        for npc in self.area["npcs"]:
            rect = pygame.Rect(npc["x"] * TILE, npc["y"] * TILE, TILE, TILE)
            yield npc["name"], rect, lambda n=npc: self.talk(n)
        for item in self.area["buildings"]:
            if item["action"]:
                rect = pygame.Rect(item["x"] * TILE, item["y"] * TILE, item["w"] * TILE, item["h"] * TILE)
                yield item["label"], rect, getattr(self, "use_" + item["action"])

    def nearby(self):
        zone = pygame.Rect(0, 0, 56, 56)
        zone.center = (int(self.state.x), int(self.state.y))
        for name, rect, action in self.things():
            if zone.colliderect(rect):
                return name, action
        return None

    def talk(self, npc):
        scene = self.state.find_scene(npc)
        if scene is None:
            self.notify(f"{npc['name']}: วันนี้ไม่มีเรื่องอะไรแล้ว")
            return
        self.show_scene(npc["name"], scene)

    def show_scene(self, speaker, scene):
        options = []
        for picked in scene["choices"]:
            effects = "  ".join(f"{content.STAT_NAMES[k]} {v:+,}" for k, v in picked["effects"].items())
            label = picked["text"] + (f"   ({effects})" if effects else "")
            options.append(option(label, lambda p=picked: self.pick(scene, p),
                                  not self.state.blocker(picked["effects"])))
        self.open_dialog(speaker, scene["text"], options)

    def pick(self, scene, picked):
        done, summary = self.state.choose(scene, picked)
        if not done:
            self.notify(summary)
            return
        self.mode = "walk"
        finished = scene["kind"] == "quest" and not picked["later"]
        self.notify(f"ภารกิจสำเร็จ: {scene['title']}" if finished else "", summary)
        self.check_ending()

    def use_temple(self):
        self.use_daily("วัด", content.TEMPLE)

    def use_market(self):
        self.use_daily("ตลาด", content.MARKET)

    def use_daily(self, name, scene):
        if self.state.is_available(scene):
            self.show_scene(name, scene)
        else:
            self.notify(f"{name}: วันนี้มาแล้ว พรุ่งนี้ค่อยมาใหม่")

    def use_sleep(self):
        self.open_dialog("บ้านพัก", "จะเข้านอนเลยไหม พลังงานจะเต็ม และได้รับเงินเดือน",
                         [option("นอน", self.sleep), option("ยังก่อน", self.close_dialog)])

    def sleep(self):
        self.mode = "walk"
        self.notify(*self.state.sleep())
        self.check_ending()

    def use_travel(self):
        options = []
        for index, area in enumerate(content.AREAS):
            if index == self.state.area:
                continue
            open_now = self.state.rank >= area["min_rank"]
            lock = "" if open_now else f"  (ต้องเป็น{content.RANKS[area['min_rank']]['name']})"
            options.append(option(area["name"] + lock, lambda i=index: self.travel(i), open_now))
        options.append(option("ไม่ไปแล้ว", self.close_dialog))
        self.open_dialog("ท่ารถ", "จะไปไหนดี", options)

    def travel(self, index):
        self.state.area = index
        self.state.x, self.state.y = START_POS
        self.mode = "walk"
        self.notify(f"เดินทางถึง{content.AREAS[index]['name']}")

    def use_office(self):
        state = self.state
        missing = state.missing_for_election()
        goal = content.RANKS[state.rank + 1]
        title = f"เลือกตั้ง{goal['name']}"
        if missing:
            self.open_dialog(title, "ยังลงสมัครไม่ได้ ขาด: " + ", ".join(missing),
                             [option("รับทราบ", self.close_dialog)])
            return
        options = []
        for buy, label in ((False, "หาเสียงสุจริต"), (True, "ซื้อเสียง (ทุจริต +15)")):
            cost = state.election_cost(buy)
            options.append(option(f"{label}  ใช้ {cost:,} บาท  โอกาสชนะ {state.win_chance(buy)}%",
                                  lambda b=buy: self.vote(b), state.money >= cost))
        options.append(option("ยังไม่ลง", self.close_dialog))
        self.open_dialog(title, "ชาวบ้านรอฟังคำปราศรัย จะใช้วิธีไหน", options)

    def vote(self, buy_votes):
        won = self.state.run_election(buy_votes, random)
        if won is None:
            self.close_dialog()
            return
        if won:
            news = [f"ชนะการเลือกตั้ง! คุณเป็น{content.RANKS[self.state.rank]['name']}แล้ว",
                    "ลองไปท่ารถ อาจมีที่ใหม่เปิดให้ไป"]
        else:
            news = ["แพ้การเลือกตั้ง เสียค่าหาเสียงฟรี ลองใหม่ได้"]
        self.mode = "walk"
        self.notify(*news)
        self.check_ending()

    # ---------- รับอินพุต ----------
    def handle(self, event):
        if event.type == pygame.MOUSEBUTTONDOWN and event.button == 1:
            for rect, action in self.buttons:
                if rect.collidepoint(event.pos):
                    action()
                    break
        elif event.type == pygame.TEXTINPUT and self.mode == "create":
            self.new_name = (self.new_name + event.text)[:18]
        elif event.type == pygame.KEYDOWN:
            self.held.add(event.scancode)
            self.handle_key(event)
        elif event.type == pygame.KEYUP:
            self.held.discard(event.scancode)
        elif event.type == pygame.WINDOWFOCUSLOST:
            self.held.clear()

    def handle_key(self, event):
        # ใช้ scancode กับปุ่มตัวอักษร เพื่อให้กดได้แม้แป้นพิมพ์อยู่ภาษาไทย
        code, key = event.scancode, event.key
        if self.mode == "menu":
            if key == pygame.K_RETURN:
                self.start_create()
            elif code == pygame.KSCAN_L:
                self.load_game()
        elif self.mode == "create":
            if key == pygame.K_BACKSPACE:
                self.new_name = self.new_name[:-1]
            elif key == pygame.K_RETURN:
                self.start_game()
            elif key == pygame.K_ESCAPE:
                self.mode = "menu"
        elif self.mode == "walk":
            if code == pygame.KSCAN_E:
                target = self.nearby()
                if target:
                    target[1]()
            elif code == pygame.KSCAN_J:
                self.mode = "journal"
            elif key == pygame.K_F5:
                self.save_game()
            elif key == pygame.K_F9:
                self.load_game()
            elif key == pygame.K_ESCAPE:
                self.mode = "menu"
        elif self.mode == "dialog":
            if key == pygame.K_ESCAPE:
                self.close_dialog()
            elif pygame.K_1 <= key <= pygame.K_9 or pygame.KSCAN_1 <= code <= pygame.KSCAN_9:
                index = code - pygame.KSCAN_1 if pygame.KSCAN_1 <= code <= pygame.KSCAN_9 else key - pygame.K_1
                options = self.dialog["options"]
                if index < len(options) and options[index]["enabled"]:
                    options[index]["action"]()
        elif self.mode == "journal":
            if key == pygame.K_ESCAPE or code == pygame.KSCAN_J:
                self.mode = "walk"
        elif self.mode == "ending":
            if key == pygame.K_RETURN:
                self.mode = "menu"

    def blocked(self, x, y):
        feet = pygame.Rect(int(x) - 11, int(y) - 2, 22, 18)
        border = pygame.Rect(TILE, TILE, (content.MAP_W - 2) * TILE, (content.MAP_H - 2) * TILE)
        if not border.contains(feet):
            return True
        solids = [pygame.Rect(b["x"] * TILE, b["y"] * TILE, b["w"] * TILE, b["h"] * TILE)
                  for b in self.area["buildings"]]
        solids += [pygame.Rect(n["x"] * TILE + 8, n["y"] * TILE + 12, 24, 24) for n in self.area["npcs"]]
        return feet.collidelist(solids) != -1

    def move(self, seconds):
        direction = pygame.Vector2(0, 0)
        for scan, vector in MOVE_KEYS.items():
            if scan in self.held:
                direction += vector
        if direction.length_squared() == 0:
            self.walk_clock = 0
            return
        self.walk_clock += seconds
        step = direction.normalize() * SPEED * seconds
        if not self.blocked(self.state.x + step.x, self.state.y):
            self.state.x += step.x
        if not self.blocked(self.state.x, self.state.y + step.y):
            self.state.y += step.y

    # ---------- วาดภาพ ----------
    def text(self, content_, x, y, color=WHITE, font=None, center=False):
        image = (font or self.font).render(content_, True, color)
        rect = image.get_rect(midtop=(x, y)) if center else image.get_rect(topleft=(x, y))
        self.screen.blit(image, rect)

    def wrap(self, content_, width):
        """ตัดบรรทัดทีละตัวอักษร เพราะภาษาไทยไม่เว้นวรรคระหว่างคำ"""
        lines, line = [], ""
        for letter in content_:
            if line and self.font.size(line + letter)[0] > width and letter not in THAI_MARKS:
                cut = line.rfind(" ")
                if cut > len(line) // 2:
                    lines.append(line[:cut])
                    line = line[cut + 1:]
                else:
                    lines.append(line)
                    line = ""
            line += letter
        return lines + [line]

    def panel(self, rect, color=NAVY, border=BLUE):
        pygame.draw.rect(self.screen, color, rect, border_radius=10)
        pygame.draw.rect(self.screen, border, rect, 3, border_radius=10)

    def button(self, rect, label, action, enabled=True, selected=False):
        rect = pygame.Rect(rect)
        hover = enabled and rect.collidepoint(pygame.mouse.get_pos())
        self.panel(rect, HOVER if hover or selected else BLUE, YELLOW if selected else (110, 125, 200))
        self.text(label, rect.centerx, rect.centery - self.font.get_height() // 2,
                  WHITE if enabled else GRAY, center=True)
        if enabled:
            self.buttons.append((rect, action))

    def draw_messages(self, y):
        if self.message_time <= 0:
            return
        lines = [part for message in self.messages for part in self.wrap(message, WIDTH - 80)]
        if lines:
            self.panel(pygame.Rect(20, y, WIDTH - 40, 16 + 28 * len(lines)))
            for number, line in enumerate(lines):
                self.text(line, WIDTH // 2, y + 8 + 28 * number, YELLOW, center=True)

    def draw_menu(self):
        self.screen.fill(NAVY)
        self.text("เส้นทางสู่ทำเนียบ", WIDTH // 2, 100, YELLOW, self.huge, center=True)
        self.text("จากผู้ใหญ่บ้านถึงนายกรัฐมนตรี จะดีหรือเลว คุณเลือกเอง", WIDTH // 2, 200, center=True)
        self.button((330, 270, 300, 52), "เกมใหม่", self.start_create)
        self.button((330, 338, 300, 52), "โหลดเกม", self.load_game, SAVE_FILE.exists())
        if self.state and not self.state.ending():
            self.button((330, 406, 300, 52), "เล่นต่อ", self.close_dialog)
        self.text("ตัวละครและเหตุการณ์ทั้งหมดเป็นเรื่องสมมติ", WIDTH // 2, 590, GRAY, center=True)
        self.draw_messages(490)

    def draw_create(self):
        self.screen.fill(NAVY)
        self.text("สร้างตัวละคร", WIDTH // 2, 20, YELLOW, self.big, center=True)
        self.panel(pygame.Rect(40, 90, 200, 240))
        preview = pygame.Surface((50, 60), pygame.SRCALPHA)
        art.draw_person(preview, 25, 36, content.SHIRT_COLORS[self.new_color])
        self.screen.blit(pygame.transform.scale(preview, (150, 180)), (65, 120))
        self.text("ชื่อ (พิมพ์ได้เลย)", 270, 85, YELLOW)
        self.panel(pygame.Rect(270, 115, 650, 46))
        self.text(self.new_name + "|", 286, 123)
        self.text("สีเสื้อ", 270, 180, YELLOW)
        for index, color in enumerate(content.SHIRT_COLORS):
            rect = pygame.Rect(270 + index * 56, 212, 44, 44)
            pygame.draw.rect(self.screen, color, rect, border_radius=8)
            if index == self.new_color:
                pygame.draw.rect(self.screen, YELLOW, rect.inflate(8, 8), 3, border_radius=10)
            self.buttons.append((rect, lambda i=index: setattr(self, "new_color", i)))
        self.text("ภูมิหลัง", 270, 275, YELLOW)
        for index, item in enumerate(content.BACKGROUNDS):
            self.button((270, 308 + index * 52, 650, 44), f"{item['name']} : {item['desc']}",
                        lambda i=index: setattr(self, "new_background", i),
                        selected=index == self.new_background)
        stats = content.BACKGROUNDS[self.new_background]["stats"]
        summary = "   ".join(f"{content.STAT_NAMES[k]} {v:,}" for k, v in stats.items())
        self.text(summary, 595, 525, center=True)
        self.button((270, 565, 390, 50), "เริ่มชีวิตการเมือง (Enter)", self.start_game)
        self.button((680, 565, 240, 50), "กลับ", lambda: setattr(self, "mode", "menu"))

    def draw_world(self):
        state = self.state
        if state.area not in self.backgrounds:
            self.backgrounds[state.area] = art.make_background(self.area)
        camera_x = int(max(0, min(state.x - WIDTH / 2, content.MAP_W * TILE - WIDTH)))
        camera_y = int(max(-80, min(state.y - HEIGHT / 2, content.MAP_H * TILE - HEIGHT)))
        self.screen.fill(NAVY)
        self.screen.blit(self.backgrounds[state.area], (-camera_x, -camera_y))
        for item in self.area["buildings"]:
            if item["label"]:
                x = (item["x"] + item["w"] / 2) * TILE - camera_x
                y = (item["y"] + item["h"]) * TILE - camera_y
                label = self.font.render(item["label"], True, WHITE)
                box = label.get_rect(midtop=(x, y))
                pygame.draw.rect(self.screen, NAVY, box.inflate(12, 0), border_radius=6)
                self.screen.blit(label, box)
        # วาดคนจากบนลงล่าง คนที่อยู่ต่ำกว่าจะบังคนข้างหลัง
        people = [(n["y"] * TILE + 20, n["x"] * TILE + 20, n["color"], n, 0) for n in self.area["npcs"]]
        people.append((state.y, state.x, content.SHIRT_COLORS[state.color], None,
                       int(self.walk_clock * 8)))
        for y, x, color, npc, step in sorted(people, key=lambda person: person[0]):
            sx, sy = x - camera_x, y - camera_y
            art.draw_person(self.screen, sx, sy, color, step)
            if npc:
                self.text(npc["name"], sx, sy - 56, center=True)
                scene = state.find_scene(npc)
                if scene:
                    mark = YELLOW if scene["kind"] == "quest" else WHITE
                    self.text("!", sx + 22, sy - 36, mark, self.big)

    def draw_hud(self):
        state = self.state
        pygame.draw.rect(self.screen, NAVY, (0, 0, WIDTH, 76))
        self.text(f"{state.name}  |  {content.RANKS[state.rank]['name']}  |  {self.area['name']}"
                  f"  |  วันที่ {state.day}", 14, 6, YELLOW)
        self.text(f"{state.money:,} บาท", WIDTH - 160, 6, YELLOW)
        bars = (("ชื่อเสียง", state.reputation, 100, (80, 200, 110)),
                ("ทุจริต", state.corruption, 100, (220, 70, 70)),
                ("เส้นสาย", state.connections, 100, (170, 110, 230)),
                ("พลังงาน", state.energy, MAX_ENERGY, (240, 180, 50)))
        for index, (label, value, top, color) in enumerate(bars):
            x = 14 + index * 238
            self.text(f"{label} {value}", x, 40)
            pygame.draw.rect(self.screen, (50, 52, 80), (x + 108, 48, 110, 12), border_radius=6)
            if value:
                pygame.draw.rect(self.screen, color, (x + 108, 48, 110 * value // top, 12), border_radius=6)
        self.draw_messages(84)
        if self.mode == "walk":
            target = self.nearby()
            hint = f"กด E : {target[0]}" if target else "WASD เดิน   E คุย   J ภารกิจ   F5 เซฟ   F9 โหลด   Esc เมนู"
            self.panel(pygame.Rect(20, HEIGHT - 52, WIDTH - 40, 42))
            self.text(hint, WIDTH // 2, HEIGHT - 45, YELLOW if target else WHITE, center=True)

    def draw_dialog(self):
        lines = self.wrap(self.dialog["text"], WIDTH - 100)
        options = self.dialog["options"]
        height = 70 + 28 * len(lines) + 48 * len(options)
        top = HEIGHT - height - 12
        self.panel(pygame.Rect(24, top, WIDTH - 48, height))
        self.text(self.dialog["title"], 48, top + 10, YELLOW)
        y = top + 44
        for line in lines:
            self.text(line, 48, y)
            y += 28
        y += 14
        for number, item in enumerate(options, start=1):
            self.button((48, y, WIDTH - 96, 42), f"{number}. {item['text']}", item["action"], item["enabled"])
            y += 48

    def draw_journal(self):
        self.panel(pygame.Rect(60, 90, WIDTH - 120, 500))
        self.text("สมุดภารกิจ", WIDTH // 2, 100, YELLOW, self.big, center=True)
        y = 170
        quests = self.state.active_quests()
        for area_name, speaker, title in quests:
            self.text(f"• {title}  (หา{speaker} ที่{area_name})", 100, y)
            y += 34
        if not quests:
            self.text("ไม่มีภารกิจค้าง ไปหาเสียงกันเถอะ", 100, y)
        if not self.state.is_champion():
            goal = content.RANKS[self.state.rank + 1]
            self.text(f"เป้าหมาย: {goal['name']}", 100, 440, YELLOW)
            missing = ", ".join(self.state.missing_for_election()) or "พร้อมลงเลือกตั้งแล้ว"
            self.text(missing, 100, 474)
        self.button((380, 520, 200, 46), "ปิด (J)", self.close_dialog)

    def draw_ending(self):
        self.screen.fill(NAVY)
        title, story = self.state.ending()
        self.text("จบเกม", WIDTH // 2, 80, GRAY, self.big, center=True)
        self.text(title, WIDTH // 2, 150, YELLOW, self.huge, center=True)
        for number, line in enumerate(self.wrap(story, 700)):
            self.text(line, WIDTH // 2, 270 + number * 30, center=True)
        state = self.state
        self.text(f"ใช้เวลา {state.day} วัน  เงิน {state.money:,}  ชื่อเสียง {state.reputation}  "
                  f"ทุจริต {state.corruption}", WIDTH // 2, 390, center=True)
        self.button((330, 470, 300, 52), "กลับเมนู (Enter)", lambda: setattr(self, "mode", "menu"))

    def draw(self):
        self.buttons = []
        if self.mode == "menu":
            self.draw_menu()
        elif self.mode == "create":
            self.draw_create()
        elif self.mode == "ending":
            self.draw_ending()
        else:
            self.draw_world()
            self.draw_hud()
            if self.mode == "dialog":
                self.draw_dialog()
            elif self.mode == "journal":
                self.draw_journal()

    def run(self):
        while True:
            seconds = min(self.clock.tick(60) / 1000, 0.05)
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    pygame.quit()
                    sys.exit()
                self.handle(event)
            if self.mode == "walk":
                self.move(seconds)
            self.message_time = max(0, self.message_time - seconds)
            self.draw()
            pygame.display.flip()


if __name__ == "__main__":
    Game().run()
