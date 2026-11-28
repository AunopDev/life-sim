"""ตัดพื้นหลังชมพูและย่อภาพจาก ../art/incoming ไปไว้ที่ public/art
รันจากที่ไหนก็ได้:  py web/tools/process_art.py   (ต้องมี pygame-ce และ imageio-ffmpeg)"""
import json
from pathlib import Path

import pygame

from walk_video import WALK_FRAMES, cycle_frames

WEB = Path(__file__).resolve().parent.parent
SOURCE = WEB.parent / "art" / "incoming"
OUT = WEB / "public" / "art"
# ภาพถูกเก็บละเอียดกว่าขนาดในโลกเกมกี่เท่า เพื่อให้ซูมแล้วยังคม
RES = 2

# อาคารที่วัดจุดมุมล่างของฐานจากภาพต้นฉบับด้วยมือ: (มุม, ขอบซ้าย a, ขอบขวา b, ตัวคูณขนาด)
MEASURED = {
    "house_modern": ((600, 872), 500, 332, 0.50),
    "temple": ((640, 852), 450, 263, 0.56),
    "shop_grocery": ((565, 900), 425, 335, 0.45),
    # โรงเรียนหันหน้าอาคารไปทางขวาล่าง ม้านั่งยื่นออกมาด้านหน้า
    "bld_school": ((263, 778), 161, 645, 0.62),
}
# อาคารอื่นหามุมฐานอัตโนมัติ ค่าคือความกว้างในโลกเกม
WIDTHS = {
    "house_lv0": 300, "house_lv3": 470, "bld_coffee": 390, "bld_barn": 400, "sala": 300,
    "bld_clinic": 420, "bld_police": 280, "bld_sao": 390, "bld_district": 500,
    "bld_pao": 440, "bld_market": 480, "market_stall": 260, "fishing_pier": 420,
}
# ภาพเดี่ยว: ชื่อ -> ความสูงในโลกเกม
HEIGHTS = {
    "npc_auntie_stand": 108, "npc_mother": 108, "npc_father": 110, "npc_friend": 112, "npc_love_f": 106,
    "npc_love_m": 112, "npc_monk": 108, "npc_farmer": 112, "npc_teacher": 108, "npc_officer": 112,
    "npc_headman": 112, "npc_tycoon": 112, "npc_nurse": 106, "npc_police": 106, "npc_reporter": 108,
    "tree_mango": 230, "tree_mango_bare": 230, "tree_mango_flower": 230, "tree_mango_green": 230,
    "tree_banana": 160, "tree_banana_young": 160, "tree_banana_ripe": 160,
}
# แผ่นรวม: ชื่อแผ่น -> (คอลัมน์, แถว, [(ชื่อชิ้น, ความสูงในโลกเกม)]) เรียงซ้ายไปขวา บนลงล่าง
SHEETS = {
    "animals": (3, 2, [("dog", 44), ("cat", 40), ("rooster", 44), ("hen", 40), ("buffalo", 96), ("ducks", 46)]),
    "props_street": (4, 2, [("pole", 220), ("spirit_house", 130), ("bench", 80), ("cart", 130),
                            ("bus_stop", 140), ("jar", 52), ("speaker", 200), ("board", 120)]),
    "props_nature": (4, 2, [("coconut", 260), ("sugar_palm", 260), ("bamboo", 220), ("flower_bush", 100),
                            ("haystack", 100), ("lotus", 80), ("rocks", 70), ("tall_grass", 80)]),
}
TEXTURES = ["grass", "dirt", "asphalt", "water", "paddy", "paddy_plowed", "paddy_green", "paddy_ripe",
            "paddy_stubble"]
SCENES = ["title", "city_office", "city_traffic", "leaving", "ending", "return_city", "festival", "flood",
          "harvest", "election", "envelope", "arrest"]


def load(name):
    return pygame.image.load(SOURCE / f"{name}.png")


# ภาพที่มีสีชมพูหรือม่วงเป็นของจริง จึงลบเฉพาะสีที่ขอบ
KEEP_PINK = {"flower_bush", "lotus", "spirit_house", "npc_auntie_stand"}


def cut_out(surface, keep_pink=False):
    """คืนภาพใหม่ที่พื้นหลังโปร่งใส และไม่เหลือคราบชมพู

    1. ลบพิกเซลที่สีใกล้พื้นหลัง หรือเป็นชมพูเข้มจัด (ช่องว่างในพุ่มไม้ กระจก ซี่ล้อ)
    2. พิกเซลที่ปนชมพูบางส่วน ดึงสีชมพูออก ถ้าอยู่ติดขอบจะทำให้โปร่งตามสัดส่วนที่ปน
    """
    width, height = surface.get_size()
    corners = [(1, 1), (width - 2, 1), (1, height - 2), (width - 2, height - 2)]
    if surface.get_masks()[3] and sum(surface.get_at(p).a < 10 for p in corners) >= 3:
        return surface.copy()
    total = width * height
    data = bytearray(pygame.image.tobytes(surface, "RGBA"))
    corners = [surface.get_at(p) for p in ((2, 2), (width - 3, 2), (2, height - 3), (width - 3, height - 3))]
    bg = [sorted(c[i] for c in corners)[1] for i in range(3)]
    low = [max(0, value - 55) for value in bg]
    high = [min(255, value + 55) for value in bg]
    strongest = max(60, min(bg[0], bg[2]) - bg[1])

    clear = bytearray(total)
    tinted = {}
    for p, (r, g, b) in enumerate(zip(data[0::4], data[1::4], data[2::4])):
        excess = (r if r < b else b) - g
        if low[0] <= r <= high[0] and low[1] <= g <= high[1] and low[2] <= b <= high[2]:
            clear[p] = 1
        elif excess > 12 and -70 < r - b < 70:
            if not keep_pink and excess >= strongest * 0.55:
                clear[p] = 1
            else:
                tinted[p] = excess
    # ขอบ: พิกเซลที่ห่างจากส่วนที่ลบไม่เกิน 3 พิกเซล
    edge = set()
    frontier = [p for p in range(total) if clear[p]]
    for _ in range(3):
        following = []
        for p in frontier:
            for q in (p - 1, p + 1, p - width, p + width):
                if 0 <= q < total and not clear[q] and q not in edge:
                    edge.add(q)
                    following.append(q)
        frontier = following
    for p, excess in tinted.items():
        near = p in edge
        if keep_pink and not near:
            continue
        i = p * 4
        remove = excess - 8
        data[i] -= remove
        data[i + 2] -= remove
        if near:
            data[i + 3] = max(0, 255 - 255 * excess // strongest)
    for p in range(total):
        if clear[p]:
            data[p * 4:p * 4 + 4] = b"\0\0\0\0"
    return pygame.image.frombytes(bytes(data), (width, height), "RGBA")


def largest_piece(image):
    """เหลือเฉพาะชิ้นที่ใหญ่ที่สุด ตัดของลอยแยก เช่น แป้นบาสและม้านั่งหน้าโรงเรียน"""
    width, height = image.get_size()
    alpha = pygame.image.tobytes(image, "RGBA")[3::4]
    seen = bytearray(width * height)
    best = []
    for start in range(width * height):
        if seen[start] or alpha[start] <= 40:
            continue
        seen[start] = 1
        piece = [start]
        for p in piece:
            for q in (p - 1, p + 1, p - width, p + width):
                if 0 <= q < width * height and not seen[q] and alpha[q] > 40:
                    seen[q] = 1
                    piece.append(q)
        if len(piece) > len(best):
            best = piece
    result = pygame.Surface((width, height), pygame.SRCALPHA)
    for p in best:
        result.set_at((p % width, p // width), image.get_at((p % width, p // width)))
    return result


def scaled(surface, factor):
    size = (max(1, round(surface.get_width() * factor)), max(1, round(surface.get_height() * factor)))
    return pygame.transform.smoothscale(surface, size)


def solid_bounds(surface):
    return surface.get_bounding_rect(min_alpha=40)


def trimmed(surface):
    return surface.subsurface(solid_bounds(surface)).copy()


def save(surface, name):
    pygame.image.save(surface, str(OUT / name))


def remove_red_logo(image):
    """รองเท้านักข่าวยังมีโลโก้สีแดง จึงทาเป็นสีเทาของรองเท้า (เฉพาะช่วงเท้า)"""
    for y in range(image.get_height() * 85 // 100, image.get_height()):
        for x in range(image.get_width()):
            r, g, b, a = image.get_at((x, y))
            if a and r > 110 and r - g > 50 and r - b > 40:
                image.set_at((x, y), (200, 200, 205, a))


# จุดบนพื้นตรงทางเข้าในภาพต้นฉบับ ใช้ลากทางเดินให้ต่อพอดี (วัดจากภาพ ถ้าเจ็นภาพใหม่ต้องวัดใหม่)
DOORS = {
    "temple": (245, 822), "house_modern": (527, 826), "shop_grocery": (300, 765), "bld_school": (586, 653),
    "bld_clinic": (621, 835), "bld_police": (369, 678), "bld_sao": (339, 774), "bld_district": (294, 794),
    "bld_pao": (294, 804), "bld_market": (224, 781), "bld_coffee": (384, 794), "bld_barn": (275, 736),
    "sala": (410, 768), "market_stall": (307, 787), "house_lv0": (314, 794), "house_lv3": (237, 819),
}


# ธงในภาพต้นฉบับ: (ซ้าย, บน, ขวา, ล่าง) เกมวาดธงพลิ้วทับตำแหน่งนี้
FLAGS = {
    "bld_district": (278, 492, 378, 590),
    "bld_school": (622, 438, 664, 502),
    # อบต. มีแต่เสา จึงกำหนดผืนธงใต้ยอดเสา
    "bld_sao": (432, 424, 524, 486),
}


def building(name, meta):
    image = cut_out(load(name))
    if name == "bld_school":
        image = largest_piece(image)
    bounds = solid_bounds(image)
    if name in MEASURED:
        (cx, cy), a, b, factor = MEASURED[name]
    else:
        # มุมล่างสุดของฐาน = กึ่งกลางของพิกเซลทึบในแถวล่างสุด
        low = solid_bounds(image.subsurface((bounds.x, bounds.bottom - 6, bounds.width, 6)))
        cx, cy = bounds.x + low.centerx, bounds.bottom - 2
        a, b = cx - bounds.x, bounds.right - cx
        factor = WIDTHS[name] / bounds.width
    save(scaled(image.subsurface(bounds), factor * RES), f"{name}.png")
    meta[name] = {
        "originX": (cx - bounds.x) / bounds.width,
        "originY": (cy - bounds.y) / bounds.height,
        "a": round(a * factor),
        "b": round(b * factor),
    }
    if name in FLAGS:
        left, top, right, bottom = FLAGS[name]
        meta[name]["flag"] = {"x": round((left - cx) * factor), "y": round((top - cy) * factor),
                              "w": round((right - left) * factor), "h": round((bottom - top) * factor)}
    if name in DOORS:
        # ระยะบนภาพ -> พิกัดพื้นเทียบกับมุมฐาน (u = y + x/2, v = y - x/2)
        x, y = (DOORS[name][0] - cx) * factor, (DOORS[name][1] - cy) * factor
        meta[name]["door"] = {"u": round(y + x / 2), "v": round(y - x / 2)}


def head_center(figure):
    """ตำแหน่ง x กลางศีรษะ ใช้จัดทุกเฟรมให้ตรงกันโดยไม่ส่าย"""
    head = figure.subsurface((0, 0, figure.get_width(), max(1, figure.get_height() // 6)))
    return solid_bounds(head).centerx


def walk_strip(name, frame_height=104 * RES):
    """แถบภาพของตัวละคร: เฟรมเดินจากวิดีโอ ตามด้วยเฟรมยืนจากภาพ idle"""
    video = SOURCE / f"{name.replace('player', 'walk')}.mp4"
    frames = []
    for raw in cycle_frames(video, name):
        # ตัวละครอยู่กลางจอ จึงตัดเฉพาะช่วงกลางก่อน เพื่อให้ลบพื้นหลังเร็วขึ้น
        width, height = raw.get_size()
        frames.append(cut_out(raw.subsurface((width // 4, 0, width // 2, height)).copy()))
    bounds = [solid_bounds(f) for f in frames]
    top = min(b.top for b in bounds)
    bottom = max(b.bottom for b in bounds)
    factor = frame_height / (bottom - top)
    # ใช้กรอบร่วมกันทุกเฟรม การยกตัวขึ้นลงตามธรรมชาติจึงยังอยู่
    parts = []
    for frame, box in zip(frames, bounds):
        part = frame.subsurface((box.left, top, box.width, bottom - top))
        parts.append((part, factor, head_center(frame.subsurface(box)), 0))

    idle = trimmed(cut_out(load(name.replace("player", "idle"))))
    # ให้ตัวตอนยืนสูงเท่าตอนเดิน และเท้าอยู่ระดับเดียวกับพื้น
    walking_height = sorted(b.height for b in bounds)[len(bounds) // 2] * factor
    idle_factor = walking_height / idle.get_height()
    parts.append((idle, idle_factor, head_center(idle), frame_height - walking_height))

    frame_width = 100 * RES
    sheet = pygame.Surface((frame_width * len(parts), frame_height), pygame.SRCALPHA)
    for index, (part, scale, center, offset) in enumerate(parts):
        cell = pygame.Surface((frame_width, frame_height), pygame.SRCALPHA)
        cell.blit(scaled(part, scale), (frame_width // 2 - round(center * scale), round(offset)))
        sheet.blit(cell, (index * frame_width, 0))
    save(sheet, f"{name}.png")
    return {"frameWidth": frame_width, "frameHeight": frame_height}


def fishing(name, meta):
    """ภาพตกปลา: ตัวสูงเท่าตอนยืน เก็บจุดกลางเท้าไว้วางบนพื้น"""
    image = trimmed(cut_out(load(name)))
    # คันเบ็ดสูงเลยหัว จึงเผื่อความสูงรวมมากกว่าตัวคน
    image = scaled(image, 118 * RES / image.get_height())
    feet = solid_bounds(image.subsurface((0, image.get_height() - 12, image.get_width(), 12)))
    save(image, f"{name}.png")
    meta[name] = {"originX": feet.centerx / image.get_width()}


def texture(name):
    """ย่อและต่อแบบกระจกเงา 2x2 จึงปูซ้ำได้ไม่เห็นรอยต่อ"""
    image = load(f"tex_{name}")
    if name == "paddy_stubble":
        # แถวล่างของภาพมีข้าวสุกปนอยู่ ใช้เฉพาะส่วนบน
        image = image.subsurface((0, 0, image.get_width(), image.get_height() * 2 // 3))
    tile = pygame.transform.smoothscale(image, (256, 256))
    sheet = pygame.Surface((512, 512))
    for dx, flip_x in ((0, False), (256, True)):
        for dy, flip_y in ((0, False), (256, True)):
            sheet.blit(pygame.transform.flip(tile, flip_x, flip_y), (dx, dy))
    save(sheet, f"tex_{name}.png")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.iterdir():
        old.unlink()
    meta = {"buildings": {}, "fishing": {}, "res": RES, "walkFrames": WALK_FRAMES}
    for name in [*MEASURED, *WIDTHS]:
        building(name, meta["buildings"])
        print(name)
    for name, height in HEIGHTS.items():
        image = trimmed(cut_out(load(name), name in KEEP_PINK))
        if name == "npc_reporter":
            remove_red_logo(image)
        save(scaled(image, height * RES / image.get_height()), f"{name}.png")
        if name.startswith("npc_"):
            # ครึ่งตัวบนใช้ในหน้าต่างบทสนทนา
            portrait = image.subsurface((0, 0, image.get_width(), image.get_height() * 58 // 100))
            save(scaled(portrait, min(1, 560 / portrait.get_height())), f"{name}_portrait.png")
        print(name)
    for sheet_name, (columns, rows, items) in SHEETS.items():
        sheet = load(sheet_name)
        cell_w, cell_h = sheet.get_width() // columns, sheet.get_height() // rows
        for index, (name, height) in enumerate(items):
            area = (index % columns * cell_w, index // columns * cell_h, cell_w, cell_h)
            piece = trimmed(cut_out(sheet.subsurface(area).copy(), name in KEEP_PINK))
            save(scaled(piece, height * RES / piece.get_height()), f"{name}.png")
        print(sheet_name)
    for name in ("player_front", "player_back"):
        meta["player"] = walk_strip(name)
    for name in ("fish_front", "fish_back"):
        fishing(name, meta["fishing"])
    for name in TEXTURES:
        texture(name)
    for name in SCENES:
        image = load(f"scene_{name}")
        save(scaled(image, 1200 / image.get_width()), f"scene_{name}.jpg")
    (WEB / "src" / "art-meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print("done")


if __name__ == "__main__":
    main()
