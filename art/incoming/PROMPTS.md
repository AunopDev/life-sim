# พรอมต์ภาพ ชุดที่ 1 (ฉากต้นแบบ) ยุคปัจจุบัน

ฉากหลังคือชนบทและเมืองต่างจังหวัดไทยในยุค 2020s
บันทึกภาพที่ได้ไว้ในโฟลเดอร์นี้ ตั้งชื่อตามหัวข้อ
ภาพอ้างอิงใช้เพื่อ "วิธีลงสีและความละเอียด" เท่านั้น ไม่ใช้สถาปัตยกรรมหรือเสื้อผ้าของมัน

## house_modern.png
แนบภาพอ้างอิง: `vendor/spritecook-free-game-assets/examples/isometric-buildings/building1.png`

```
A present-day (2020s) Thai rural family house: two storeys, concrete ground floor with a wooden or painted upper floor, red metal-sheet roof, aluminium sliding windows, air-conditioner unit, satellite dish, stainless steel water tank, a motorcycle parked under a front carport, potted plants, a water jar. Contemporary setting, not historical, not medieval, not fantasy. Detailed hand-painted pixel-art game asset. Use the attached image ONLY as a reference for rendering quality, level of detail and outline treatment; do not copy its architecture. Isometric view (2:1 dimetric), front-left and front-right walls visible, soft light from the upper left. Entire building centered with a small margin, no ground tile, no cast shadow, no people, no text. Plain solid magenta #FF00FF background. Square 1024x1024.
```

## temple.png
แนบภาพอ้างอิง: `house_modern.png` ที่พอใจแล้ว

```
A present-day Thai village Buddhist temple hall, tiered orange and green tiled roof with golden chofa finials, white walls, golden window frames, short stairway with naga railings, with modern details: fluorescent lamps, a loudspeaker on a pole, a metal donation box. Contemporary setting. Match the attached reference exactly in art style, isometric angle (2:1 dimetric), scale of details and upper-left lighting. Entire building centered with a small margin, no ground tile, no cast shadow, no people, no text. Plain solid magenta #FF00FF background. Square 1024x1024.
```

## shop_grocery.png
แนบภาพอ้างอิง: `house_modern.png`

```
A present-day Thai neighbourhood grocery shop in a concrete shophouse, metal roll-up shutter open, glass-door drink refrigerators, snack racks, hanging sachets, a coin-operated water vending machine, an ice chest, crates of fruit, a motorcycle in front. Contemporary setting. Match the attached reference exactly in art style, isometric angle (2:1 dimetric), scale of details and upper-left lighting. Entire building centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos or brands. Plain solid magenta #FF00FF background. Square 1024x1024.
```

## npc_auntie_portrait.png
แนบภาพอ้างอิง: `vendor/spritecook-free-game-assets/examples/detailed-characters-anime/gnome_merchant.png`

```
A cheerful present-day Thai woman in her fifties who runs a grocery shop: short permed hair, reading glasses on a cord, floral blouse, denim apron, smartphone in hand. Modern everyday clothes, not historical, not fantasy. Use the attached image ONLY as a reference for line work and shading; draw a realistically proportioned human. Half-body portrait, facing slightly to the viewer's left, warm friendly expression. No text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

## player_walk.png
แนบภาพอ้างอิง: `npc_auntie_portrait.png`

```
Game sprite sheet of one present-day young Thai man, short modern haircut, light blue T-shirt, jeans, white sneakers, small backpack. Compact proportions (about 3 heads tall), detailed cartoon style matching the attached reference. Exactly 4 rows and 4 columns on an evenly spaced grid: each row is a walking cycle of 4 frames in one isometric direction: row 1 facing down-left, row 2 facing down-right, row 3 facing up-left, row 4 facing up-right. Same character, same size, feet on the same baseline in every cell, nothing overlapping between cells. No shadows, no text, no grid lines. Plain solid magenta #FF00FF background. Square 1024x1024.
```

## แก้ชุดตัวละครเดิน: สร้างทีละทิศ (ทิศซ้ายใช้การกลับภาพ)

ทั้งสองภาพแนบ `player_walk.png` เป็นภาพอ้างอิงตัวละคร

### player_front.png

```
Use the attached image only for the character's design and art style. Sprite strip of this same young man: exactly 4 frames in ONE horizontal row, evenly spaced. All 4 frames show a three-quarter FRONT view, body and face turned toward the lower right of the screen, seen from a slightly elevated isometric camera. A walk cycle with clearly different leg poses: frame 1 right leg forward and left leg back (wide stride), frame 2 legs passing each other, standing upright, frame 3 left leg forward and right leg back (wide stride), frame 4 legs passing each other. Arms swing opposite to the legs. Same size in every frame, feet on the same baseline, nothing overlapping. No shadows, no text, no grid lines. Plain solid magenta #FF00FF background. Wide image 1536x640.
```

### player_back.png

```
Use the attached image only for the character's design and art style. Sprite strip of this same young man: exactly 4 frames in ONE horizontal row, evenly spaced. All 4 frames show a three-quarter BACK view: we see the back of his head and his backpack, his face is NOT visible, and he walks away toward the upper right of the screen, seen from a slightly elevated isometric camera. A walk cycle with clearly different leg poses: frame 1 right leg forward and left leg back (wide stride), frame 2 legs passing each other, standing upright, frame 3 left leg forward and right leg back (wide stride), frame 4 legs passing each other. Arms swing opposite to the legs. Same size in every frame, feet on the same baseline, nothing overlapping. No shadows, no text, no grid lines. Plain solid magenta #FF00FF background. Wide image 1536x640.
```

# พรอมต์ภาพ ชุดที่ 2 (เติมชีวิตให้ฉากต้นแบบ)

## npc_auntie_stand.png
แนบ `npc_auntie_portrait.png` (หน้าตาและชุด) และ `player_front.png` (สัดส่วนและลายเส้น)

```
Full-body game sprite of the exact woman from the first attached image, same face, hair, glasses, floral blouse and denim apron, with dark trousers and sandals. Match the body proportions, line work and shading of the second attached image. Standing relaxed, three-quarter front view turned toward the lower left of the screen, seen from a slightly elevated isometric camera. Whole body visible with a small margin, single character, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

## tree_mango.png
แนบ `house_modern.png`

```
A single mature Thai mango tree with a thick trunk, dense rounded dark-green canopy and a few hanging mangoes. Match the attached image exactly in art style, isometric angle, level of detail and upper-left lighting. Only the tree, no ground tile, no cast shadow, no text. Plain solid magenta #FF00FF background. Square 1024x1024.
```

## tree_banana.png
แนบ `house_modern.png`

```
A small clump of Thai banana plants with broad torn leaves and one bunch of green bananas. Match the attached image exactly in art style, isometric angle, level of detail and upper-left lighting. Only the plants, no ground tile, no cast shadow, no text. Plain solid magenta #FF00FF background. Square 1024x1024.
```

## props_street.png
แนบ `house_modern.png`

```
A sheet of exactly 4 separate objects in one horizontal row with wide empty space between them: (1) a concrete electricity pole with tangled wires cut off short, (2) a small Thai spirit house on a pedestal with garlands, (3) a wooden roadside bench table set, (4) a street food cart with a glass cabinet and umbrella. Match the attached image exactly in art style, isometric angle, level of detail and upper-left lighting. No ground, no shadows, no text. Plain solid magenta #FF00FF background. Wide image 1536x640.
```

# ชุดที่ 3: ท่าเดิน 8 เฟรม (ใช้ภาพไกด์ท่า)

แนบ 2 ภาพ: (1) `player_front.png` หรือ `player_back.png` เป็นตัวละคร (2) `walk_pose_guide.png` เป็นท่า

## walk8_front.png

```
Image 1 is the character design. Image 2 is a pose guide: 8 stick figures in a 4x2 grid, red limbs are the side nearest the camera, blue limbs are the far side. Draw the character from image 1 in exactly those 8 poses, same grid order, matching each leg and arm position, so that frames 1-4 have one leg leading and frames 5-8 have the other leg leading. Three-quarter FRONT view walking toward the lower right, slightly elevated isometric camera. Do not copy the stick figure colors or lines. Same size and proportions in every cell, feet on the same baseline, nothing overlapping. No shadows, no text, no grid lines. Plain solid magenta #FF00FF background. Image 1536x1024.
```

## walk8_back.png

```
Image 1 is the character design. Image 2 is a pose guide: 8 stick figures in a 4x2 grid, red limbs are the side nearest the camera, blue limbs are the far side. Draw the character from image 1 in exactly those 8 poses, same grid order, matching each leg and arm position, so that frames 1-4 have one leg leading and frames 5-8 have the other leg leading. Three-quarter BACK view walking away toward the upper right (face not visible, backpack visible), slightly elevated isometric camera. Do not copy the stick figure colors or lines. Same size and proportions in every cell, feet on the same baseline, nothing overlapping. No shadows, no text, no grid lines. Plain solid magenta #FF00FF background. Image 1536x1024.
```

# ชุดที่ 4: เพิ่มรายละเอียดฉาก (แนบ house_modern.png ทุกภาพ)

props_street.png ใช้พรอมต์ในชุดที่ 2

## animals.png

```
A sheet of exactly 4 separate animals in one horizontal row with wide empty space between them: (1) a Thai village dog lying down, (2) an orange cat sitting, (3) a rooster standing, (4) a water buffalo standing. Match the attached image exactly in art style, isometric angle, level of detail and upper-left lighting. No ground, no shadows, no text. Plain solid magenta #FF00FF background. Wide image 1536x640.
```

## sala.png

```
A present-day Thai village roadside pavilion (sala) with a tin gable roof, concrete benches, a bulletin board and a water dispenser. Match the attached image exactly in art style, isometric angle, level of detail and upper-left lighting. Entire structure centered, no ground tile, no shadow, no people, no readable text. Plain solid magenta #FF00FF background. Square 1024x1024.
```

## market_stall.png

```
A present-day Thai fresh-market food stall: folding table under a large striped canvas umbrella, trays of vegetables and grilled food, a digital scale, plastic stools, a cooler box. Match the attached image exactly in art style, isometric angle, level of detail and upper-left lighting. Centered, no ground tile, no shadow, no people, no readable text. Plain solid magenta #FF00FF background. Square 1024x1024.
```

# ชุดที่ 5: ท่ายืนของตัวละครผู้เล่น

## idle_front.png
แนบ `player_front.png`

```
The exact same young man as in the attached image, same face, clothes, backpack, art style and proportions. One single full-body sprite, STANDING STILL in a relaxed natural pose: both feet flat on the ground side by side, hip-width apart, legs straight, both arms hanging relaxed beside the body. Three-quarter FRONT view turned toward the lower right, slightly elevated isometric camera. Single character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

## idle_back.png
แนบ `player_back.png`

```
The exact same young man as in the attached image, same clothes, backpack, art style and proportions. One single full-body sprite, STANDING STILL in a relaxed natural pose: both feet flat on the ground side by side, hip-width apart, legs straight, both arms hanging relaxed beside the body. Three-quarter BACK view facing the upper right (face not visible, backpack visible), slightly elevated isometric camera. Single character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

# ชุดที่ 6: ท่ายืน (แทนชุดที่ 5)

## idle_front.png
แนบ `ref_player_front.png`

```
Redraw the exact same young man from the attached image (same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers, same line art and cel shading) in a completely different pose: an idle standing pose. He is NOT walking. Both feet planted flat on the ground side by side, shoulder-width apart, at the same level. Legs straight, weight even on both legs. Both arms hang straight down, fully relaxed, close to the sides of his body, elbows barely bent, hands next to his thighs, no arm swinging forward or backward. Back upright. Three-quarter FRONT view, body and face turned toward the lower right, slightly elevated isometric camera. Exactly one full-body character with a small margin, anatomically correct hands with five fingers. No ground, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

## idle_back.png
แนบ `ref_player_back.png`

```
Redraw the exact same young man from the attached image (same short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers, same line art and cel shading) in a completely different pose: an idle standing pose. He is NOT walking. Both feet planted flat on the ground side by side, shoulder-width apart, at the same level. Legs straight, weight even on both legs. Both arms hang straight down, fully relaxed, close to the sides of his body, elbows barely bent, hands next to his thighs, no arm swinging forward or backward. Back upright. Three-quarter BACK view: we see the back of his head and the backpack, face not visible, body facing toward the upper right, slightly elevated isometric camera. Exactly one full-body character with a small margin, anatomically correct hands with five fingers. No ground, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```
