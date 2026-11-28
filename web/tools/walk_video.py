"""ดึงหนึ่งรอบการเดินจากวิดีโอ (art/incoming/walk_front.mp4, walk_back.mp4)
ต้องมี imageio-ffmpeg:  py -m pip install imageio-ffmpeg"""
import imageio_ffmpeg
import pygame

WALK_FRAMES = 12
# ช่วงหนึ่งรอบ (เฟรมเริ่ม, ความยาว) เลือกจากช่วงที่หัวกับท้ายต่อกันสนิทที่สุด
# ถ้าเปลี่ยนวิดีโอ ต้องหาช่วงใหม่
CYCLES = {"player_front": (103, 28), "player_back": (121, 32)}


def cycle_frames(path, name):
    """คืนภาพ WALK_FRAMES ภาพที่กระจายเท่า ๆ กันตลอดหนึ่งรอบ (ยังไม่ตัดพื้นหลัง)"""
    start, length = CYCLES[name]
    wanted = [start + round(i * length / WALK_FRAMES) for i in range(WALK_FRAMES)]
    reader = imageio_ffmpeg.read_frames(str(path), pix_fmt="rgb24")
    size = next(reader)["size"]
    found = {}
    for index, data in enumerate(reader):
        if index in wanted:
            found[index] = pygame.image.frombytes(data, size, "RGB")
        if index >= wanted[-1]:
            break
    reader.close()
    if len(found) != len(set(wanted)):
        raise ValueError(f"{path.name} สั้นกว่าช่วงที่กำหนด")
    return [found[index] for index in wanted]
