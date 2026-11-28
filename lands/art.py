"""วาดภาพพิกเซลด้วยโค้ด ไม่ต้องใช้ไฟล์รูป"""
import pygame

import content

TILE = 40

ROOF = {"home": (200, 80, 60), "office": (230, 225, 200), "temple": (230, 170, 40),
        "market": (60, 150, 190), "house": (160, 100, 80), "bus": (240, 200, 60)}


def draw_person(screen, x, y, shirt, step=0):
    """ตัวละครสูงราว 40 พิกเซล โดย (x, y) คือกลางลำตัว step ใช้ขยับขา"""
    x, y = int(x), int(y)
    pygame.draw.ellipse(screen, (40, 60, 40), (x - 13, y + 11, 26, 9))
    swing = (0, 3, 0, -3)[step % 4]
    pygame.draw.rect(screen, (45, 45, 70), (x - 8, y + 6, 6, 10 + swing))
    pygame.draw.rect(screen, (45, 45, 70), (x + 2, y + 6, 6, 10 - swing))
    pygame.draw.rect(screen, shirt, (x - 11, y - 8, 22, 17))
    pygame.draw.rect(screen, (235, 190, 150), (x - 9, y - 24, 18, 16))
    pygame.draw.rect(screen, (40, 28, 24), (x - 10, y - 27, 20, 7))
    pygame.draw.rect(screen, (30, 20, 20), (x - 5, y - 17, 3, 3))
    pygame.draw.rect(screen, (30, 20, 20), (x + 3, y - 17, 3, 3))


def draw_building(screen, rect, kind):
    if kind == "water":
        pygame.draw.rect(screen, (60, 135, 200), rect, border_radius=18)
        for y in range(rect.y + 18, rect.bottom - 8, 28):
            for x in range(rect.x + 16, rect.right - 30, 56):
                pygame.draw.line(screen, (150, 200, 240), (x, y), (x + 18, y), 3)
        return
    if kind == "tower":
        pygame.draw.rect(screen, (85, 95, 120), rect)
        for y in range(rect.y + 10, rect.bottom - 14, 22):
            for x in range(rect.x + 10, rect.right - 14, 22):
                pygame.draw.rect(screen, (170, 215, 235), (x, y, 12, 12))
        pygame.draw.rect(screen, (40, 45, 60), rect, 3)
        return
    wall = rect.inflate(-6, 0)
    wall.height = rect.height * 55 // 100
    wall.bottom = rect.bottom
    pygame.draw.rect(screen, (240, 225, 190), wall)
    pygame.draw.polygon(screen, ROOF[kind], [
        (rect.left, wall.top), (rect.left + 22, rect.top),
        (rect.right - 22, rect.top), (rect.right, wall.top)])
    pygame.draw.rect(screen, (110, 70, 45), (wall.centerx - 12, wall.bottom - 30, 24, 30))
    for x in (wall.left + 12, wall.right - 32):
        pygame.draw.rect(screen, (120, 180, 210), (x, wall.top + 10, 20, 18))
    if kind == "temple":
        pygame.draw.polygon(screen, (250, 210, 70), [
            (rect.centerx - 12, rect.top), (rect.centerx, rect.top - 30), (rect.centerx + 12, rect.top)])


def make_background(area):
    """วาดพื้น ถนน และอาคารครั้งเดียว แล้วเก็บไว้ใช้ซ้ำ"""
    surface = pygame.Surface((content.MAP_W * TILE, content.MAP_H * TILE))
    surface.fill(area["ground"])
    darker = [max(0, v - 14) for v in area["ground"]]
    for row in range(content.MAP_H):
        for column in range(content.MAP_W):
            if (column * 7 + row * 13) % 5 == 0:
                pygame.draw.rect(surface, darker, (column * TILE + 8, row * TILE + 22, 6, 8))
    pygame.draw.rect(surface, area["road"], (TILE, 7 * TILE + 20, (content.MAP_W - 2) * TILE, TILE))
    pygame.draw.rect(surface, area["road"], (14 * TILE + 20, 5 * TILE, TILE, 13 * TILE))
    # ต้นไม้รอบขอบแผนที่
    for row in range(content.MAP_H):
        for column in range(content.MAP_W):
            if row in (0, content.MAP_H - 1) or column in (0, content.MAP_W - 1):
                center = (column * TILE + 20, row * TILE + 18)
                pygame.draw.rect(surface, (100, 70, 45), (center[0] - 4, center[1] + 6, 8, 14))
                pygame.draw.circle(surface, (40, 110, 55), center, 18)
                pygame.draw.circle(surface, (60, 135, 65), (center[0] - 4, center[1] - 5), 9)
    for item in area["buildings"]:
        rect = pygame.Rect(item["x"] * TILE, item["y"] * TILE, item["w"] * TILE, item["h"] * TILE)
        draw_building(surface, rect, item["kind"])
    return surface
