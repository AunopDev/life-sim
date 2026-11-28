"""สร้างเฟรมเดินจากภาพเดียว: ตัดขาหนึ่งข้างมาใช้สองชั้น แล้วหมุนรอบสะโพก
พิกัดทั้งหมดอ้างอิงเฟรมแรก (ซ้ายสุด) ของ player_front.png / player_back.png"""
import math

import pygame

SWING = 18   # องศาที่ขาแกว่งไปแต่ละด้าน
LIFT = 14    # ความสูงที่ยกเท้าตอนก้าว (พิกเซลต้นฉบับ)
ARM_SWING = 12  # องศาที่ท่อนแขนแกว่ง สวนกับขาข้างเดียวกัน
WALK_FRAMES = 8
MARGIN = 120

RIGS = {
    "player_front": {
        "leg": [(172, 393), (240, 393), (250, 420), (240, 445), (256, 485), (264, 525), (280, 565),
                (294, 580), (340, 598), (340, 648), (238, 648), (228, 605), (214, 565), (198, 505),
                (178, 462), (176, 424)],
        "hip": (203, 390), "rest": 19, "far_shift": (5, -5),
        "ankle": (270, 586), "stand": 22,
        # ขอบล่างของเสื้อจากซ้ายไปขวา และช่วงสะโพกที่ระบายสีกางเกงเต็ม
        "hem": [(140, 370), (165, 385), (200, 390), (235, 386), (264, 371)],
        "pelvis": [(165, 362), (252, 362), (243, 420), (212, 440), (180, 422)],
        # (รูปหลายเหลี่ยมของท่อนแขน, จุดหมุนที่ข้อศอก, ทิศแกว่ง, มุมชดเชย)
        "arms": [
            ([(90, 296), (128, 292), (124, 340), (121, 385), (128, 415), (122, 448), (98, 448),
              (74, 418), (76, 388), (86, 368)], (108, 298), -1, 0),
            ([(266, 282), (292, 272), (308, 300), (326, 335), (352, 362), (358, 402), (336, 412),
              (314, 396), (314, 372), (290, 344), (272, 312)], (278, 282), 1, -5),
        ],
    },
    "player_back": {
        "leg": [(172, 393), (224, 393), (224, 420), (205, 468), (188, 503), (155, 538), (140, 562),
                (166, 630), (68, 630), (68, 545), (96, 530), (113, 492), (138, 466), (160, 424)],
        "hip": (192, 390), "rest": -24, "far_shift": (9, -5),
        "ankle": (118, 554), "stand": 22,
        "hem": [(148, 364), (175, 381), (210, 388), (250, 385), (282, 370)],
        "pelvis": [(168, 360), (262, 360), (250, 412), (212, 436), (172, 420)],
        "arms": [
            ([(104, 345), (122, 342), (128, 354), (146, 366), (148, 418), (118, 422), (96, 396),
              (100, 365)], (114, 345), -1, 0),
            ([(262, 298), (304, 288), (322, 318), (346, 345), (372, 358), (370, 394), (346, 400),
              (324, 382), (324, 368), (298, 346), (274, 322)], (282, 296), 1, -5),
        ],
    },
}
OUTLINE = (22, 28, 40)


def fill_shape(surface, color, polygon, grow=0):
    """ระบายรูปหลายเหลี่ยม grow = ขยายขอบออกกี่พิกเซล"""
    pygame.draw.polygon(surface, color, polygon)
    if grow:
        pygame.draw.lines(surface, color, True, polygon, grow * 2)
        for corner in polygon:
            pygame.draw.circle(surface, color, corner, grow)


def masked(image, polygon, grow=0):
    layer = pygame.Surface(image.get_size(), pygame.SRCALPHA)
    fill_shape(layer, (255, 255, 255, 255), polygon, grow)
    layer.blit(image, (0, 0), special_flags=pygame.BLEND_RGBA_MIN)
    return layer


def darkened(layer):
    result = layer.copy()
    result.fill((170, 170, 185, 255), special_flags=pygame.BLEND_RGBA_MULT)
    return result


def place_leg(canvas, leg, hip, angle, shift, lift):
    """หมุนขารอบสะโพกจนชี้ไปที่มุม angle (บวก = ไปทางขวา)"""
    center = pygame.Vector2(leg.get_width() / 2, leg.get_height() / 2)
    offset = center - hip
    # pygame หมุนทวนเข็มเมื่อค่าบวก ซึ่งพาเท้าไปทางขวา
    rotated = pygame.transform.rotozoom(leg, angle, 1)
    new_center = pygame.Vector2(hip) + offset.rotate(-angle)
    target = new_center + shift + (MARGIN, MARGIN - lift)
    canvas.blit(rotated, rotated.get_rect(center=target))


def standing_legs(leg, rig, size, jeans):
    """ขาสองข้างตั้งตรงเคียงกัน: หมุนช่วงขาให้ตั้ง แต่เลื่อนรองเท้าไปโดยไม่หมุน เท้าจึงราบกับพื้น"""
    width, height = leg.get_size()
    ankle = pygame.Vector2(rig["ankle"])
    hip = pygame.Vector2(rig["hip"])
    cut = int(ankle.y)
    shin = masked(leg, [(0, 0), (width, 0), (width, cut + 4), (0, cut + 4)])
    shoe = masked(leg, [(0, cut - 6), (width, cut - 6), (width, height), (0, height)])
    angle = -rig["rest"]
    straight = hip + (ankle - hip).rotate(-angle)
    moved = straight - ankle
    layer = pygame.Surface(size, pygame.SRCALPHA)
    for side, shade, rise in ((1, True, -8), (-1, False, 0)):
        shift = pygame.Vector2(side * rig["stand"], rise)
        part, foot = (darkened(shin), darkened(shoe)) if shade else (shin, shoe)
        rotated = pygame.Surface(size, pygame.SRCALPHA)
        place_leg(rotated, part, hip, angle, shift, 0)
        # ตัดให้เหลือเฉพาะแนวขาตรง เศษของเส้นตัดเดิมจะได้ไม่ยื่นออกมา
        top = hip + shift + (MARGIN, MARGIN)
        bottom = straight + shift + (MARGIN, MARGIN)
        corridor = [top + (-30, 8), top + (30, 8), bottom + (22, 6), bottom + (-22, 6)]
        layer.blit(masked(rotated, corridor), (0, 0))
        layer.blit(foot, moved + shift + (MARGIN, MARGIN))
    # สะโพกคลุมหัวขาทั้งสองข้าง
    middle = hip + (MARGIN, MARGIN)
    half = rig["stand"] + 27
    corners = [middle + (-half + 6, -28), middle + (half - 6, -28), middle + (half, 24),
               middle + (0, 40), middle + (-half, 26)]
    pygame.draw.polygon(layer, jeans, corners)
    for first, second in ((corners[0], corners[4]), (corners[1], corners[2])):
        pygame.draw.line(layer, OUTLINE, first, second, 4)
    pygame.draw.line(layer, OUTLINE, middle + (2, 40), middle + (0, 8), 3)
    return layer


def frames_for(image, name):
    """รับภาพเฟรมต้นแบบที่ตัดพื้นหลังแล้ว คืน (เฟรมเดิน 8 + ยืน 1) บนผืนภาพขนาดเท่ากัน"""
    rig = RIGS[name]
    leg = masked(image, rig["leg"])
    # สะโพกเป็นสีกางเกงทึบ จึงไม่มีช่องโหว่หรือเศษภาพตอนขาหมุน
    jeans = image.get_at((int(rig["hip"][0]) + 8, int(rig["hip"][1]) + 14))
    pelvis = pygame.Surface(image.get_size(), pygame.SRCALPHA)
    corners = rig["pelvis"]
    pygame.draw.polygon(pelvis, jeans, corners)
    for start, end in ((corners[0], corners[-1]), (corners[1], corners[2])):
        pygame.draw.line(pelvis, OUTLINE, start, end, 4)
    # ลำตัวตัดตามแนวชายเสื้อจริง ไม่ติดกางเกงที่อยู่นิ่งมาด้วย
    width = image.get_width()
    hem = rig["hem"]
    body = [(0, 0), (width, 0), (width, hem[-1][1]), *reversed(hem), (0, hem[0][1])]
    upper = masked(image, body)
    arms = []
    for polygon, pivot, direction, bias in rig["arms"]:
        arms.append((masked(image, polygon, 5), pygame.Vector2(pivot), direction, bias))
        fill_shape(upper, (0, 0, 0, 0), polygon, 5)
    hip = pygame.Vector2(rig["hip"])

    poses = []
    for index in range(WALK_FRAMES):
        turn = 2 * math.pi * index / WALK_FRAMES
        near = SWING * math.cos(turn)
        # ขายกขึ้นเฉพาะช่วงที่กำลังเหวี่ยงไปข้างหน้า
        poses.append((near, max(0, -math.sin(turn)) * LIFT, -near, max(0, math.sin(turn)) * LIFT))
    poses.append(None)  # ยืนพัก

    size = (image.get_width() + MARGIN * 2, image.get_height() + MARGIN * 2)
    ground = image.get_height() + MARGIN - 20
    frames = []
    for pose in poses:
        near = 0
        if pose is None:
            legs = standing_legs(leg, rig, size, jeans)
        else:
            near, near_lift, far, far_lift = pose
            legs = pygame.Surface(size, pygame.SRCALPHA)
            place_leg(legs, darkened(leg), hip, far - rig["rest"], rig["far_shift"], far_lift)
            legs.blit(pelvis, (MARGIN, MARGIN))
            place_leg(legs, leg, hip, near - rig["rest"], (0, 0), near_lift)
        lowest = legs.get_bounding_rect(min_alpha=40).bottom
        legs.blit(upper, (MARGIN, MARGIN))
        pygame.draw.lines(legs, OUTLINE, False, [(x + MARGIN, y + MARGIN) for x, y in hem], 4)
        for arm, pivot, direction, bias in arms:
            # แขนฝั่งเดียวกับขาใกล้แกว่งสวนทางกับขา แขนอีกข้างแกว่งตาม
            swing = direction * near / SWING * ARM_SWING + bias
            place_leg(legs, arm, pivot, swing, (0, 0), 0)
        # เลื่อนทั้งตัวให้เท้าที่ยันอยู่แตะพื้น จึงเกิดการยกตัวตามธรรมชาติ
        frame = pygame.Surface(size, pygame.SRCALPHA)
        frame.blit(legs, (0, ground - lowest))
        frames.append(frame)
    return frames
