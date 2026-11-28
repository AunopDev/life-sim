"""กติกาของเกม ไม่เกี่ยวกับการวาดภาพ"""
import json
import random
from pathlib import Path

import content

SAVE_FILE = Path(__file__).parent / "save.json"
MAX_ENERGY = 6
START_POS = (600, 330)
FIELDS = {"m": "money", "r": "reputation", "c": "corruption", "n": "connections", "e": "energy"}


def clamp(value, low=0, high=100):
    return max(low, min(high, value))


class GameState:
    def __init__(self, name="ผู้ใหญ่", background=0, color=0):
        stats = content.BACKGROUNDS[background]["stats"]
        self.name = name
        self.background = background
        self.color = color
        self.money = stats["m"]
        self.reputation = stats["r"]
        self.corruption = stats["c"]
        self.connections = stats["n"]
        self.energy = MAX_ENERGY
        self.day = 1
        self.rank = 0
        self.area = 0
        self.x, self.y = START_POS
        self.flags = []
        self.done_today = []

    # ---------- ค่าสถานะ ----------
    def blocker(self, effects):
        """คืนเหตุผลที่เลือกไม่ได้ หรือ None ถ้าเลือกได้"""
        if self.money + effects.get("m", 0) < 0:
            return "เงินไม่พอ"
        if self.energy + effects.get("e", 0) < 0:
            return "หมดแรง กลับบ้านไปนอนก่อน"
        return None

    def apply(self, effects):
        """ใช้ผล แล้วคืนข้อความสรุปค่าที่เปลี่ยนจริง"""
        changes = []
        for key, amount in effects.items():
            field = FIELDS[key]
            old = getattr(self, field)
            if key == "m":
                new = max(0, old + amount)
            elif key == "e":
                new = clamp(old + amount, 0, MAX_ENERGY)
            else:
                new = clamp(old + amount)
            setattr(self, field, new)
            if new != old:
                changes.append(f"{content.STAT_NAMES[key]} {new - old:+,}")
        return "  ".join(changes)

    # ---------- ฉากและภารกิจ ----------
    def is_available(self, scene):
        if self.rank < scene["min_rank"]:
            return False
        if any(flag not in self.flags for flag in scene["needs"]):
            return False
        if scene["kind"] == "quest":
            return scene["id"] not in self.flags
        return scene["id"] not in self.done_today

    def find_scene(self, npc):
        for scene in npc["scenes"]:
            if self.is_available(scene):
                return scene
        return None

    def choose(self, scene, picked):
        """คืน (สำเร็จไหม, ข้อความ)"""
        reason = self.blocker(picked["effects"])
        if reason:
            return False, reason
        summary = self.apply(picked["effects"])
        if not picked["later"]:
            if scene["kind"] == "quest":
                self.flags.append(picked["flag"])
            else:
                self.done_today.append(scene["id"])
        return True, summary

    def active_quests(self):
        """ภารกิจที่รับได้ตอนนี้: (ชื่อพื้นที่, ชื่อ NPC, ชื่อภารกิจ)"""
        found = []
        for area in content.AREAS:
            if self.rank < area["min_rank"]:
                continue
            for npc in area["npcs"]:
                for scene in npc["scenes"]:
                    if scene["kind"] == "quest" and self.is_available(scene):
                        found.append((area["name"], npc["name"], scene["title"]))
        return found

    # ---------- การเลือกตั้ง ----------
    def is_champion(self):
        return self.rank == len(content.RANKS) - 1

    def missing_for_election(self):
        goal = content.RANKS[self.rank + 1]
        missing = []
        left = [q for q in content.RANK_QUESTS[self.rank] if q not in self.flags]
        if left:
            missing.append(f"ภารกิจอีก {len(left)} อย่าง")
        if self.reputation < goal["rep"]:
            missing.append(f"ชื่อเสียง {goal['rep']}")
        if self.money < goal["cost"]:
            missing.append(f"ค่าหาเสียง {goal['cost']:,}")
        return missing

    def win_chance(self, buy_votes=False):
        goal = content.RANKS[self.rank + 1]
        chance = 55 + (self.reputation - goal["rep"]) * 2 + self.connections // 3
        if buy_votes:
            chance += 25
        return clamp(chance, 5, 95)

    def election_cost(self, buy_votes=False):
        return content.RANKS[self.rank + 1]["cost"] * (2 if buy_votes else 1)

    def run_election(self, buy_votes=False, rng=random):
        """คืน True=ชนะ False=แพ้ None=ยังลงสมัครไม่ได้"""
        if self.is_champion() or self.missing_for_election():
            return None
        cost = self.election_cost(buy_votes)
        if self.money < cost:
            return None
        chance = self.win_chance(buy_votes)
        self.money -= cost
        if buy_votes:
            self.apply({"c": 15})
        if rng.randrange(100) < chance:
            self.rank += 1
            return True
        self.apply({"r": -3})
        return False

    # ---------- ข้ามวัน ----------
    def sleep(self, rng=random):
        """คืนรายการข่าวตอนเช้า"""
        salary = content.RANKS[self.rank]["salary"]
        self.day += 1
        self.energy = MAX_ENERGY
        self.done_today = []
        self.apply({"m": salary, "c": -2})
        news = [f"เช้าวันที่ {self.day} รับเงินเดือน {salary:,} บาท"]
        if rng.random() < 0.35:
            text, effects = rng.choice(content.NIGHT_EVENTS)
            news.append(f"{text} ({self.apply(effects)})")
        # ยิ่งทุจริตมาก ยิ่งเสี่ยงถูกสอบ
        if self.corruption >= 50 and rng.random() < (self.corruption - 40) / 200:
            effects = {"m": -self.money // 4, "r": -12, "n": -5}
            if self.connections >= 40:
                effects = {"n": -25, "r": -4}
                news.append(f"ถูกสอบทุจริต แต่ผู้ใหญ่ช่วยเคลียร์ ({self.apply(effects)})")
            else:
                news.append(f"ถูกสอบทุจริต! ({self.apply(effects)})")
        return news

    def ending(self):
        """คืน (หัวข้อ, คำบรรยาย) หรือ None"""
        if self.corruption >= 100:
            return "ติดคุก", "แฟ้มคดีหนาสามเล่มมาเคาะประตูบ้าน ครั้งนี้ไม่มีใครรับสายคุณ"
        if self.reputation <= 0:
            return "หมดอนาคต", "ชาวบ้านขับไล่คุณออกจากตำแหน่ง แม้แต่หมาวัดยังเมิน"
        if self.is_champion():
            if self.corruption >= 60:
                return "นายกฯ ในกำมือทุน", "คุณถึงยอดพีระมิด พร้อมเจ้าหนี้บุญคุณที่ต่อแถวยาวถึงชายแดน"
            if self.corruption >= 25:
                return "นายกฯ สีเทา", "คุณเป็นนายกฯ ที่ทำได้ทั้งงานและเรื่องที่ไม่ควรเล่าให้ใครฟัง"
            return "รัฐบุรุษ", "คุณเป็นนายกฯ โดยแทบไม่ต้องแจกกล้วย ประวัติศาสตร์ต้องจดไว้"
        return None

    # ---------- เซฟ ----------
    def save(self, path=SAVE_FILE):
        Path(path).write_text(json.dumps(self.__dict__, ensure_ascii=False, indent=2), encoding="utf-8")

    @classmethod
    def load(cls, path=SAVE_FILE):
        data = json.loads(Path(path).read_text(encoding="utf-8"))
        state = cls()
        if set(data) != set(state.__dict__):
            raise ValueError("ไฟล์เซฟไม่ตรงกับเกมเวอร์ชันนี้")
        state.__dict__.update(data)
        return state
