"""ตัดพื้นหลังชมพูและย่อภาพจาก ../art/incoming ไปไว้ที่ public/art
รันจากที่ไหนก็ได้:  py web/tools/process_art.py   (ต้องมี pygame-ce)"""
import json
from pathlib import Path

import pygame

from walk_rig import frames_for

WEB = Path(__file__).resolve().parent.parent
SOURCE = WEB.parent / "art" / "incoming"
TEXTURES = WEB.parent / "vendor/spritecook-free-game-assets/examples/stylized-seamless-textures"
OUT = WEB / "public" / "art"
# ภาพถูกเก็บละเอียดกว่าขนาดในโลกเกมกี่เท่า เพื่อให้ซูมแล้วยังคม
RES = 2

# จุดมุมล่างของฐานอาคารในภาพต้นฉบับ และความกว้างบนจอของขอบซ้าย (a) ขอบขวา (b)
BUILDINGS = {
    "house_modern": {"corner": (600, 872), "a": 500, "b": 332, "scale": 0.50},
    "temple": {"corner": (640, 852), "a": 450, "b": 263, "scale": 0.56},
    "shop_grocery": {"corner": (565, 900), "a": 425, "b": 335, "scale": 0.45},
}


def cut_out(surface):
    """คืนภาพใหม่ที่พื้นหลังโปร่งใส พร้อมลบสีชมพูที่ติดขอบ"""
    width, height = surface.get_size()
    data = bytearray(pygame.image.tobytes(surface, "RGBA"))
    corners = [surface.get_at(p) for p in ((2, 2), (width - 3, 2), (2, height - 3), (width - 3, height - 3))]
    bg = [sum(c[i] for c in corners) // 4 for i in range(3)]

    def distance(index):
        return max(abs(data[index] - bg[0]), abs(data[index + 1] - bg[1]), abs(data[index + 2] - bg[2]))

    clear = bytearray(width * height)
    for p in range(width * height):
        if distance(p * 4) <= 55:
            clear[p] = 1
    # ขอบ: พิกเซลที่ห่างจากพื้นหลังไม่เกิน 2 พิกเซล
    edge = set()
    frontier = [p for p in range(width * height) if clear[p]]
    for _ in range(2):
        following = []
        for p in frontier:
            for q in (p - 1, p + 1, p - width, p + width):
                if 0 <= q < width * height and not clear[q] and q not in edge:
                    edge.add(q)
                    following.append(q)
        frontier = following
    for p in edge:
        i = p * 4
        excess = min(data[i], data[i + 2]) - data[i + 1]
        if excess > 25:
            if distance(i) < 110:
                data[i + 3] = 0
            data[i] -= excess - 25
            data[i + 2] -= excess - 25
    for p in range(width * height):
        if clear[p]:
            data[p * 4:p * 4 + 4] = b"\0\0\0\0"
    return pygame.image.frombytes(bytes(data), (width, height), "RGBA")


def scaled(surface, factor):
    size = (max(1, round(surface.get_width() * factor)), max(1, round(surface.get_height() * factor)))
    return pygame.transform.smoothscale(surface, size)


def solid_bounds(surface):
    return surface.get_bounding_rect(min_alpha=40)


def walk_strip(name, frame_height=104 * RES):
    """สร้างแถบเฟรมเดินจากเฟรมแรกของภาพต้นฉบับ จัดให้หัวตรงกลางและเท้าอยู่ระดับเดียวกัน"""
    image = cut_out(pygame.image.load(SOURCE / f"{name}.png"))
    base = image.subsurface((0, 0, image.get_width() // 4, image.get_height())).copy()
    frames = frames_for(base, name)
    bounds = [solid_bounds(f) for f in frames]
    top = min(b.top for b in bounds)
    bottom = max(b.bottom for b in bounds)
    factor = frame_height / (bottom - top)
    # ท่ายืนไม่ใช้ภาพหุ่นเชิด (เห็นรอยต่อชัดตอนอยู่นิ่ง)
    # ใช้ idle_front.png / idle_back.png ถ้ามี ไม่อย่างนั้นใช้เฟรมขาชิดจากภาพต้นฉบับ
    idle_file = SOURCE / f"{name.replace('player', 'idle')}.png"
    if idle_file.exists():
        idle = cut_out(pygame.image.load(idle_file))
    else:
        idle = image.subsurface((base.get_width(), 0, base.get_width(), base.get_height())).copy()
    idle = idle.subsurface(solid_bounds(idle)).copy()
    frame_width = 100 * RES
    sheet = pygame.Surface((frame_width * len(frames), frame_height), pygame.SRCALPHA)
    parts = [(f.subsurface((0, top, f.get_width(), bottom - top)), factor) for f in frames[:-1]]
    parts.append((idle, frame_height / idle.get_height()))
    for index, (part, factor) in enumerate(parts):
        head = part.subsurface((0, 0, part.get_width(), part.get_height() // 3))
        # ใช้ตำแหน่งหัวจัดกึ่งกลาง จึงไม่ส่ายซ้ายขวา
        head_center = solid_bounds(head.subsurface((0, 0, head.get_width(), head.get_height() // 2))).centerx
        small = scaled(part, factor)
        cell = pygame.Surface((frame_width, frame_height), pygame.SRCALPHA)
        cell.blit(small, (frame_width // 2 - round(head_center * factor), 0))
        sheet.blit(cell, (index * frame_width, 0))
    pygame.image.save(sheet, OUT / f"{name}.png")
    return {"frameWidth": frame_width, "frameHeight": frame_height}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    meta = {"buildings": {}}
    for name, info in BUILDINGS.items():
        image = cut_out(pygame.image.load(SOURCE / f"{name}.png"))
        bounds = solid_bounds(image)
        factor = info["scale"]
        result = scaled(image.subsurface(bounds), factor * RES)
        pygame.image.save(result, OUT / f"{name}.png")
        meta["buildings"][name] = {
            "originX": (info["corner"][0] - bounds.x) / bounds.width,
            "originY": (info["corner"][1] - bounds.y) / bounds.height,
            "a": round(info["a"] * factor),
            "b": round(info["b"] * factor),
        }
        print(name, result.get_size())
    meta["res"] = RES
    portrait = cut_out(pygame.image.load(SOURCE / "npc_auntie_portrait.png"))
    pygame.image.save(scaled(portrait, 0.55), OUT / "auntie.png")
    # ภาพเต็มตัวและต้นไม้: ตัดขอบว่างแล้วย่อตามความสูงที่ใช้ในเกม
    for source, target, height in (("npc_auntie_stand", "auntie_stand", 108),
                                   ("tree_mango", "tree_mango", 230),
                                   ("tree_banana", "tree_banana", 160)):
        image = cut_out(pygame.image.load(SOURCE / f"{source}.png"))
        image = image.subsurface(solid_bounds(image))
        pygame.image.save(scaled(image, height * RES / image.get_height()), OUT / f"{target}.png")
    for name in ("player_front", "player_back"):
        meta["player"] = walk_strip(name)
    for source, target in (("seamless_stylized_grass", "grass"), ("seamless_stylized_dirt", "dirt")):
        pygame.image.save(scaled(pygame.image.load(TEXTURES / f"{source}.png"), 0.25 * RES), OUT / f"{target}.png")
    (WEB / "src" / "art-meta.json").parent.mkdir(exist_ok=True)
    (WEB / "src" / "art-meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
