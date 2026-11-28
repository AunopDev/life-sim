"""หน้าจอและการควบคุมของเกม รันด้วย: py main.py"""
import sys

import pygame

from logic import SAVE_FILE, GameState, load_data

WIDTH, HEIGHT = 800, 600
TILE = 40
SPEED = 200  # พิกเซลต่อวินาที

TILE_COLORS = {
    ".": (96, 160, 80),    # หญ้า
    "#": (60, 60, 60),     # ขอบแผนที่
    "H": (170, 90, 60),    # บ้านคุณ / บ้านคน
    "O": (210, 210, 190),  # ที่ว่าการ
    "~": (60, 130, 200),   # สระน้ำ
    "T": (30, 100, 40),    # ต้นไม้
    "M": (200, 150, 90),   # ตลาด
}
WHITE = (255, 255, 255)
YELLOW = (255, 220, 90)
GRAY = (130, 130, 130)
PANEL = (20, 20, 30)


class Game:
    def __init__(self):
        pygame.init()
        pygame.display.set_caption("ผู้ใหญ่บ้านไต่เต้า")
        self.screen = pygame.display.set_mode((WIDTH, HEIGHT))
        self.clock = pygame.time.Clock()
        self.font = pygame.font.SysFont("leelawadeeui,tahoma", 22)
        self.big_font = pygame.font.SysFont("leelawadeeui,tahoma", 34)

        data = load_data()
        self.map = data["map"]
        self.ranks = data["ranks"]
        self.npcs = data["npcs"]

        # จุดโต้ตอบของอาคาร: ตำแหน่งเป็นช่องแผนที่ (คอลัมน์, แถว)
        self.places = [
            {"name": "บ้าน (นอน)", "x": 4, "y": 4, "action": self.sleep},
            {"name": "ที่ว่าการ (เลื่อนตำแหน่ง)", "x": 17, "y": 4, "action": self.open_office},
        ]

        self.state = GameState()
        self.mode = "menu"       # menu, walk, dialog, ending
        self.dialog = None
        self.message = ""
        self.message_time = 0

    # ---------- ตัวช่วย ----------
    def notify(self, text):
        self.message = text
        self.message_time = 4

    def player_rect(self, x, y):
        return pygame.Rect(x - 13, y - 13, 26, 26)

    def tile_rect(self, column, row):
        return pygame.Rect(column * TILE, row * TILE, TILE, TILE)

    def is_blocked(self, rect):
        for npc in self.npcs:
            if rect.colliderect(self.tile_rect(npc["x"], npc["y"]).inflate(-12, -12)):
                return True
        for corner_x, corner_y in (rect.topleft, (rect.right - 1, rect.top),
                                   (rect.left, rect.bottom - 1), (rect.right - 1, rect.bottom - 1)):
            if self.map[corner_y // TILE][corner_x // TILE] != ".":
                return True
        return False

    def nearby(self):
        """คืน NPC หรืออาคารที่อยู่ใกล้พอจะกด E"""
        for thing in self.npcs + self.places:
            center = self.tile_rect(thing["x"], thing["y"]).center
            if pygame.Vector2(center).distance_to((self.state.x, self.state.y)) < 60:
                return thing
        return None

    # ---------- การกระทำ ----------
    def interact(self):
        thing = self.nearby()
        if thing is None:
            return
        if "action" in thing:
            thing["action"]()
            return
        scene = self.state.find_scene(thing)
        if scene is None:
            self.notify(f"{thing['name']}: วันนี้ไม่มีเรื่องอะไรแล้ว")
            return
        self.dialog = {"speaker": thing["name"], "scene": scene}
        self.mode = "dialog"

    def pick(self, index):
        scene = self.dialog["scene"]
        if index >= len(scene["choices"]):
            return
        choice = scene["choices"][index]
        before = (self.state.money, self.state.reputation, self.state.corruption)
        if not self.state.choose(scene, choice):
            self.notify("เงินไม่พอ เลือกข้ออื่น")
            return
        after = (self.state.money, self.state.reputation, self.state.corruption)
        labels = ("เงิน", "ชื่อเสียง", "ทุจริต")
        changes = [f"{label} {new - old:+}" for label, old, new in zip(labels, before, after) if new != old]
        self.notify("  ".join(changes) or "บันทึกไว้แล้ว")
        self.mode = "walk"
        self.check_ending()

    def sleep(self):
        salary = self.state.sleep(self.ranks)
        self.notify(f"เช้าวันที่ {self.state.day} รับเงินเดือน {salary} บาท")

    def open_office(self):
        if self.state.promote(self.ranks):
            self.notify(f"ยินดีด้วย! คุณเป็น{self.ranks[self.state.rank]['name']}แล้ว")
            self.check_ending()
        else:
            missing = ", ".join(self.state.missing_for_promotion(self.ranks))
            self.notify(f"ยังขาด: {missing}")

    def check_ending(self):
        if self.state.ending(self.ranks):
            self.mode = "ending"

    def new_game(self):
        self.state = GameState()
        self.mode = "walk"
        self.notify("คุยกับชาวบ้าน (E) แล้วไต่เต้าให้ถึงผู้ว่าฯ")

    def load_game(self):
        if not SAVE_FILE.exists():
            self.notify("ยังไม่มีไฟล์เซฟ")
            return
        self.state = GameState.load()
        self.mode = "walk"
        self.notify("โหลดเกมแล้ว")
        self.check_ending()

    # ---------- รับปุ่ม ----------
    def handle_key(self, key):
        if self.mode in ("menu", "ending"):
            if key == pygame.K_RETURN:
                self.new_game()
            elif key == pygame.K_l:
                self.load_game()
        elif self.mode == "walk":
            if key == pygame.K_e:
                self.interact()
            elif key == pygame.K_F5:
                self.state.save()
                self.notify("เซฟเกมแล้ว")
            elif key == pygame.K_F9:
                self.load_game()
            elif key == pygame.K_ESCAPE:
                self.mode = "menu"
        elif self.mode == "dialog":
            if key == pygame.K_ESCAPE:
                self.mode = "walk"
            elif pygame.K_1 <= key <= pygame.K_9:
                self.pick(key - pygame.K_1)

    def move(self, seconds):
        keys = pygame.key.get_pressed()
        direction = pygame.Vector2(
            (keys[pygame.K_d] or keys[pygame.K_RIGHT]) - (keys[pygame.K_a] or keys[pygame.K_LEFT]),
            (keys[pygame.K_s] or keys[pygame.K_DOWN]) - (keys[pygame.K_w] or keys[pygame.K_UP]),
        )
        if direction.length_squared() == 0:
            return
        step = direction.normalize() * SPEED * seconds
        # ขยับทีละแกน จะได้ไถลไปตามกำแพงได้
        new_x = self.state.x + step.x
        if not self.is_blocked(self.player_rect(new_x, self.state.y)):
            self.state.x = new_x
        new_y = self.state.y + step.y
        if not self.is_blocked(self.player_rect(self.state.x, new_y)):
            self.state.y = new_y

    # ---------- วาดภาพ ----------
    def text(self, content, x, y, color=WHITE, font=None):
        self.screen.blit((font or self.font).render(content, True, color), (x, y))

    def wrapped_text(self, content, x, y, width):
        """ตัดบรรทัดทีละตัวอักษร เพราะภาษาไทยไม่เว้นวรรคระหว่างคำ คืนตำแหน่ง y ถัดไป"""
        line = ""
        for letter in content:
            # ห้ามตัดก่อนสระบน/ล่างและวรรณยุกต์ (ความกว้างเป็นศูนย์)
            combining = letter in "ัิีึืฺุู็่้๊๋์ํ๎"
            if self.font.size(line + letter)[0] > width and not combining:
                self.text(line, x, y)
                y += 32
                line = ""
            line += letter
        self.text(line, x, y)
        return y + 32

    def draw_world(self):
        # กล้องตามผู้เล่น แต่ไม่ออกนอกแผนที่
        map_width, map_height = len(self.map[0]) * TILE, len(self.map) * TILE
        camera_x = max(0, min(self.state.x - WIDTH // 2, map_width - WIDTH))
        camera_y = max(0, min(self.state.y - HEIGHT // 2, map_height - HEIGHT))
        offset = (-int(camera_x), -int(camera_y))

        for row, line in enumerate(self.map):
            for column, symbol in enumerate(line):
                pygame.draw.rect(self.screen, TILE_COLORS[symbol], self.tile_rect(column, row).move(offset))
        for place in self.places:
            rect = self.tile_rect(place["x"], place["y"]).move(offset)
            pygame.draw.rect(self.screen, YELLOW, rect.inflate(-16, -16))
            self.text(place["name"], rect.x - 20, rect.y + 28)
        for npc in self.npcs:
            rect = self.tile_rect(npc["x"], npc["y"]).move(offset)
            pygame.draw.circle(self.screen, npc["color"], rect.center, 15)
            self.text(npc["name"], rect.x - 10, rect.y - 28)
            if self.state.find_scene(npc):
                self.text("!", rect.right, rect.y, YELLOW, self.big_font)
        player = self.player_rect(self.state.x, self.state.y).move(offset)
        pygame.draw.rect(self.screen, (40, 80, 220), player, border_radius=6)

    def draw_hud(self):
        state = self.state
        pygame.draw.rect(self.screen, PANEL, (0, 0, WIDTH, 70))
        self.text(f"วันที่ {state.day}  {self.ranks[state.rank]['name']}  เงิน {state.money}  "
                  f"ชื่อเสียง {state.reputation}  ทุจริต {state.corruption}", 10, 4)
        if state.rank + 1 < len(self.ranks):
            goal = self.ranks[state.rank + 1]
            done = "สำเร็จ" if goal["quest"] in state.flags else "ยังไม่เสร็จ"
            self.text(f"เป้าหมาย: {goal['name']} | ชื่อเสียง {goal['reputation']} | "
                      f"เงิน {goal['cost']} | {goal['quest_name']} ({done})", 10, 36, YELLOW)
        if self.message_time > 0:
            pygame.draw.rect(self.screen, PANEL, (0, 70, WIDTH, 36))
            self.text(self.message, 10, 74)
        thing = self.nearby()
        if thing and self.mode == "walk":
            self.text(f"กด E : {thing['name']}", 10, HEIGHT - 36, YELLOW)

    def draw_dialog(self):
        pygame.draw.rect(self.screen, PANEL, (20, 320, WIDTH - 40, 260), border_radius=10)
        self.text(self.dialog["speaker"], 40, 332, YELLOW)
        y = self.wrapped_text(self.dialog["scene"]["text"], 40, 366, WIDTH - 80) + 10
        for number, choice in enumerate(self.dialog["scene"]["choices"], start=1):
            color = WHITE if self.state.can_afford(choice.get("effects", {})) else GRAY
            self.text(f"{number}. {choice['text']}", 40, y, color)
            y += 34

    def draw(self):
        if self.mode == "menu":
            self.screen.fill(PANEL)
            self.text("ผู้ใหญ่บ้านไต่เต้า", 260, 150, YELLOW, self.big_font)
            self.text("Enter = เริ่มเกมใหม่     L = โหลดเกม", 220, 260)
            self.text("เดิน WASD/ลูกศร   คุย E   เลือก 1-3", 220, 320)
            self.text("เซฟ F5   โหลด F9   เมนู Esc", 220, 355)
            if self.message_time > 0:
                self.text(self.message, 220, 420, YELLOW)
        elif self.mode == "ending":
            self.screen.fill(PANEL)
            self.text("จบเกม", 350, 160, YELLOW, self.big_font)
            self.wrapped_text(self.state.ending(self.ranks), 100, 260, 600)
            self.text("Enter = เริ่มใหม่     L = โหลดเกม", 240, 420)
        else:
            self.draw_world()
            self.draw_hud()
            if self.mode == "dialog":
                self.draw_dialog()
        pygame.display.flip()

    # ---------- game loop ----------
    def run(self):
        while True:
            seconds = min(self.clock.tick(60) / 1000, 0.05)
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    pygame.quit()
                    sys.exit()
                if event.type == pygame.KEYDOWN:
                    self.handle_key(event.key)
            if self.mode == "walk":
                self.move(seconds)
            self.message_time = max(0, self.message_time - seconds)
            self.draw()


if __name__ == "__main__":
    Game().run()
