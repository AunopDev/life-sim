"""วาดภาพไกด์ท่าเดิน 8 เฟรม สำหรับแนบให้ AI สร้างภาพตัวละคร
แดง = แขนขาฝั่งใกล้กล้อง, น้ำเงิน = ฝั่งไกล"""
import math
from pathlib import Path

import pygame

OUT = Path(__file__).resolve().parent.parent.parent / "art" / "incoming" / "walk_pose_guide.png"
RED, BLUE, BLACK = (220, 40, 40), (40, 80, 220), (30, 30, 30)
# มุมของขาฝั่งใกล้ในแต่ละเฟรม: (มุมต้นขา, มุมงอเข่า) องศา บวก = ไปข้างหน้า
LEG = [(30, 0), (20, 15), (0, 5), (-18, 0), (-30, 10), (-10, 55), (12, 60), (30, 25)]


def point(start, degrees, length):
    angle = math.radians(degrees)
    return (start[0] + math.sin(angle) * length, start[1] + math.cos(angle) * length)


def figure(surface, x, ground, index):
    near, far = LEG[index], LEG[(index + 4) % 8]
    reach = max(math.cos(math.radians(t)) * 90 + math.cos(math.radians(t - k)) * 90 for t, k in (near, far))
    hip = (x, ground - reach)
    shoulder = (x + 8, hip[1] - 110)

    def limb(start, upper, lower, length, color):
        middle = point(start, upper, length)
        end = point(middle, lower, length)
        pygame.draw.lines(surface, color, False, [start, middle, end], 14)
        for joint in (start, middle, end):
            pygame.draw.circle(surface, color, joint, 9)
        return end

    for color, leg, draw_front in ((BLUE, far, False), (RED, near, True)):
        thigh, knee = leg
        # แขนแกว่งสวนทางกับขาฝั่งเดียวกัน
        limb(shoulder, -thigh * 0.8, -thigh * 0.8 + 20, 58, color)
        foot = limb(hip, thigh, thigh - knee, 90, color)
        pygame.draw.line(surface, color, foot, (foot[0] + 28, foot[1]), 14)
        if not draw_front:
            pygame.draw.line(surface, BLACK, hip, shoulder, 18)
    pygame.draw.circle(surface, BLACK, (shoulder[0] + 6, shoulder[1] - 48), 36)
    pygame.draw.polygon(surface, BLACK, [(shoulder[0] + 40, shoulder[1] - 58),
                                         (shoulder[0] + 60, shoulder[1] - 46), (shoulder[0] + 40, shoulder[1] - 36)])


def main():
    sheet = pygame.Surface((1536, 1024))
    sheet.fill((255, 255, 255))
    for index in range(8):
        column, row = index % 4, index // 4
        pygame.draw.line(sheet, (180, 180, 180), (column * 384 + 40, row * 512 + 470),
                         (column * 384 + 344, row * 512 + 470), 3)
        figure(sheet, column * 384 + 180, row * 512 + 460, index)
    pygame.image.save(sheet, OUT)


if __name__ == "__main__":
    main()
