"""กติกาของเกม: ค่าสถานะ ภารกิจ ตำแหน่ง และการเซฟ (ไม่เกี่ยวกับ pygame)"""
import json
from pathlib import Path

FOLDER = Path(__file__).parent
SAVE_FILE = FOLDER / "save.json"


def load_data():
    with open(FOLDER / "data.json", encoding="utf-8") as file:
        return json.load(file)


class GameState:
    """ข้อมูลทั้งหมดของผู้เล่นหนึ่งคน"""

    def __init__(self):
        self.money = 1000
        self.reputation = 50
        self.corruption = 0
        self.day = 1
        self.rank = 0
        self.flags = []          # สิ่งที่เคยเกิดขึ้นแล้ว
        self.done_today = []     # ฉากรายวันที่เล่นไปแล้ววันนี้
        self.x = 400
        self.y = 300

    def can_afford(self, effects):
        return self.money + effects.get("money", 0) >= 0

    def apply_effects(self, effects):
        self.money = max(0, self.money + effects.get("money", 0))
        self.reputation = clamp(self.reputation + effects.get("reputation", 0))
        self.corruption = clamp(self.corruption + effects.get("corruption", 0))

    def is_available(self, scene):
        """ฉากนี้เล่นได้ตอนนี้ไหม"""
        if self.rank < scene.get("min_rank", 0):
            return False
        if any(flag not in self.flags for flag in scene.get("needs", [])):
            return False
        if scene.get("once") and scene["id"] in self.flags:
            return False
        if scene.get("daily") and scene["id"] in self.done_today:
            return False
        return True

    def find_scene(self, npc):
        """คืนฉากแรกที่เล่นได้ของ NPC หรือ None"""
        for scene in npc["scenes"]:
            if self.is_available(scene):
                return scene
        return None

    def choose(self, scene, choice):
        """ใช้ผลของทางเลือก คืน False ถ้าเงินไม่พอ"""
        effects = choice.get("effects", {})
        if not self.can_afford(effects):
            return False
        self.apply_effects(effects)
        # ทางเลือกที่มี "later" คือยังไม่ตัดสินใจ ฉากจึงกลับมาได้อีก
        if not choice.get("later"):
            if scene.get("once"):
                self.flags.append(scene["id"])
            if scene.get("daily"):
                self.done_today.append(scene["id"])
            if "flag" in choice:
                self.flags.append(choice["flag"])
        return True

    def sleep(self, ranks):
        """ขึ้นวันใหม่ รับเงินเดือน"""
        salary = ranks[self.rank]["salary"]
        self.day += 1
        self.done_today = []
        self.apply_effects({"money": salary, "corruption": -3})
        return salary

    def missing_for_promotion(self, ranks):
        """คืนรายการสิ่งที่ยังขาดสำหรับตำแหน่งถัดไป"""
        goal = ranks[self.rank + 1]
        missing = []
        if self.reputation < goal["reputation"]:
            missing.append(f"ชื่อเสียง {goal['reputation']}")
        if self.money < goal["cost"]:
            missing.append(f"ค่าหาเสียง {goal['cost']} บาท")
        if goal["quest"] not in self.flags:
            missing.append(f"ภารกิจ: {goal['quest_name']}")
        return missing

    def promote(self, ranks):
        if self.rank + 1 >= len(ranks) or self.missing_for_promotion(ranks):
            return False
        self.money -= ranks[self.rank + 1]["cost"]
        self.rank += 1
        return True

    def ending(self, ranks):
        """คืนข้อความฉากจบ หรือ None ถ้ายังเล่นต่อได้"""
        if self.corruption >= 100:
            return "ถูกจับ! ป.ป.ช. มาเคาะประตูบ้านพร้อมแฟ้มหนาสามเล่ม"
        if self.reputation <= 0:
            return "ถูกขับออกจากตำแหน่ง ชาวบ้านไม่เหลือความเชื่อใจให้คุณ"
        if self.rank == len(ranks) - 1:
            if self.corruption >= 50:
                return "คุณได้เป็นผู้ว่าฯ ... พร้อมเครือข่ายผู้รับเหมาที่รอทวงบุญคุณ"
            return "คุณได้เป็นผู้ว่าฯ ที่ประชาชนไว้ใจ ปาฏิหาริย์มีจริง!"
        return None

    def save(self, path=SAVE_FILE):
        with open(path, "w", encoding="utf-8") as file:
            json.dump(self.__dict__, file, ensure_ascii=False, indent=2)

    @classmethod
    def load(cls, path=SAVE_FILE):
        state = cls()
        with open(path, encoding="utf-8") as file:
            state.__dict__.update(json.load(file))
        return state


def clamp(value, low=0, high=100):
    return max(low, min(high, value))
