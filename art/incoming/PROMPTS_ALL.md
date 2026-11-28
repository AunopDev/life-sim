# พรอมต์ภาพครบทั้งเวอร์ชันแรก

รวม 56 ภาพ ใช้ AI เจ้าเดียวกันทุกภาพ บันทึกลงโฟลเดอร์นี้ตามชื่อไฟล์ ทำลำดับไหนก่อนก็ได้ แต่กลุ่ม A สำคัญสุด ภาพที่ยังไม่มี เกมจะใช้ภาพชั่วคราว

ไฟล์นี้แทน PROMPTS.md ชุดที่ 4-6 และ `props_street`

## รายการเช็ก

**A. ตัวผู้เล่น (ทำก่อน)**

- [ ] `idle_front.png` ยืน มุมหน้า
- [ ] `idle_back.png` ยืน มุมหลัง

**A2. ท่าเดิน (ทำแทน walk8 เดิมที่ใช้ไม่ได้)**

- [ ] `walk_front.png` เดินมุมหน้า (วิดีโอ)
- [ ] `walk_back.png` เดินมุมหลัง (วิดีโอ)

**A3. ท่าตกปลาของผู้เล่น**

- [ ] `fish_back.png` ยืนตกปลา มุมหลัง
- [ ] `fish_front.png` ยืนตกปลา มุมหน้า

**B. ตัวละคร (ภาพเดียวใช้ทั้งบนแผนที่และตัดครึ่งตัวตอนคุย)**

- [ ] `npc_mother.png` แม่
- [ ] `npc_father.png` พ่อ
- [ ] `npc_friend.png` เพื่อนสนิท
- [ ] `npc_love_f.png` คนที่ชอบ (หญิง)
- [ ] `npc_love_m.png` คนที่ชอบ (ชาย)
- [ ] `npc_monk.png` หลวงตา
- [ ] `npc_farmer.png` ลุงชาวนา
- [ ] `npc_teacher.png` ครู
- [ ] `npc_officer.png` หัวหน้าราชการ
- [ ] `npc_headman.png` กำนันคนเก่า
- [ ] `npc_tycoon.png` เสี่ยคู่แข่ง
- [ ] `npc_nurse.png` พยาบาลอนามัย
- [ ] `npc_police.png` ตำรวจ
- [ ] `npc_reporter.png` นักข่าว

**C. อาคาร**

- [ ] `bld_sao.png` ที่ทำการ อบต.
- [ ] `bld_district.png` ที่ว่าการอำเภอ
- [ ] `bld_pao.png` ที่ทำการ อบจ.
- [ ] `bld_market.png` ตลาดสด
- [ ] `bld_school.png` โรงเรียน
- [ ] `bld_clinic.png` อนามัย
- [ ] `bld_police.png` ป้อมตำรวจ
- [ ] `bld_coffee.png` ร้านกาแฟ (สภากาแฟ)
- [ ] `bld_barn.png` ยุ้งข้าวและโรงเก็บของ
- [ ] `house_lv0.png` บ้านเริ่มต้นหลังเล็ก
- [ ] `house_lv3.png` บ้านอัปเกรดสูงสุด
- [ ] `sala.png` ศาลาริมทาง
- [ ] `market_stall.png` แผงตลาดนัด
- [ ] `fishing_pier.png` ท่าตกปลา

**D. ชุดของประกอบฉากและไอคอน**

- [ ] `animals.png` สัตว์
- [ ] `props_street.png` ของข้างทาง
- [ ] `props_nature.png` ธรรมชาติ
- [ ] `crops.png` พืชตามระยะโต
- [ ] `items.png` ไอคอนของใช้

**E. พื้นผิว (ไม่ต้องแนบภาพ)**

- [ ] `tex_grass.png` หญ้า
- [ ] `tex_dirt.png` ถนนดิน
- [ ] `tex_asphalt.png` ถนนลาดยาง
- [ ] `tex_water.png` น้ำ
- [ ] `tex_paddy.png` นาข้าว

**F. ภาพเหตุการณ์**

- [ ] `scene_title.png` หน้าปก: ลงรถถึงบ้านนอก
- [ ] `scene_city_office.png` เปิดเรื่อง: ออฟฟิศในเมือง
- [ ] `scene_city_traffic.png` เปิดเรื่อง: รถติดในเมือง
- [ ] `scene_leaving.png` เปิดเรื่อง: ตัดสินใจออกจากเมือง
- [ ] `scene_ending.png` ตอนจบ: ชีวิตที่เลือก
- [ ] `scene_return_city.png` ตอนจบ: กลับเข้าเมือง
- [ ] `scene_election.png` วันเลือกตั้ง
- [ ] `scene_flood.png` น้ำท่วม
- [ ] `scene_festival.png` งานวัด
- [ ] `scene_harvest.png` เก็บเกี่ยว
- [ ] `scene_envelope.png` ซองใต้โต๊ะ
- [ ] `scene_arrest.png` ถูกจับ

## A. ตัวผู้เล่น (ทำก่อน)

### idle_front.png : ยืน มุมหน้า
แนบ `ref_player_front.png`

```
Redraw the exact same young man from the attached image (same hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers, same line art and shading) in a completely different pose: idle standing, NOT walking. Both feet flat side by side, shoulder-width apart, at the same level, legs straight. Both arms hang straight down, relaxed, close to the body, hands next to the thighs. Three-quarter FRONT view, body and face turned toward the lower right, slightly elevated isometric camera. Exactly one full-body character, five fingers per hand. No ground, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### idle_back.png : ยืน มุมหลัง
แนบ `ref_player_back.png`

```
Redraw the exact same young man from the attached image (same hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers, same line art and shading) in a completely different pose: idle standing, NOT walking. Both feet flat side by side, shoulder-width apart, at the same level, legs straight. Both arms hang straight down, relaxed, close to the body, hands next to the thighs. Three-quarter BACK view, face not visible, backpack visible, facing the upper right, slightly elevated isometric camera. Exactly one full-body character, five fingers per hand. No ground, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

## A2. ท่าเดิน (ทำแทน walk8 เดิมที่ใช้ไม่ได้)

### walk_front.png : เดินมุมหน้า (วิดีโอ)
แนบ `ref_player_front.png`

```
Use the attached image ONLY as the character reference: same young man, same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers, same line art and cel shading. He walks IN PLACE with a steady, natural, relaxed walking pace: knees bend on every step, the feet alternate clearly left-right-left-right, the arms swing opposite to the legs, the body stays upright. three-quarter FRONT view, facing the lower right, slightly elevated isometric camera, exactly the same as the reference. The camera is completely static, the character stays in the exact center of the frame, same size, no zoom, no pan, no cut. Feet stay on the same ground line. Exactly one character, no shadow, no text. Plain solid magenta #FF00FF background. Video: 4 seconds, seamless loop, 16:9 or square, no camera movement.
```

### walk_back.png : เดินมุมหลัง (วิดีโอ)
แนบ `ref_player_back.png`

```
Use the attached image ONLY as the character reference: same young man, same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers, same line art and cel shading. He walks IN PLACE with a steady, natural, relaxed walking pace: knees bend on every step, the feet alternate clearly left-right-left-right, the arms swing opposite to the legs, the body stays upright. three-quarter BACK view, face not visible, facing the upper right, slightly elevated isometric camera, exactly the same as the reference. The camera is completely static, the character stays in the exact center of the frame, same size, no zoom, no pan, no cut. Feet stay on the same ground line. Exactly one character, no shadow, no text. Plain solid magenta #FF00FF background. Video: 4 seconds, seamless loop, 16:9 or square, no camera movement.
```

## A3. ท่าตกปลาของผู้เล่น

### fish_back.png : ยืนตกปลา มุมหลัง
แนบ `ref_player_back.png`

```
Redraw the exact same young man from the attached image (same hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers, same line art and shading) in a new pose: fishing while standing. Both feet flat, shoulder-width apart, knees slightly relaxed. Both hands hold one long bamboo fishing rod at waist height, the rod angled forward and upward, a thin fishing line hanging from the tip with a small red and white float at its end. Three-quarter BACK view, face not visible, backpack visible, facing and casting toward the upper right, slightly elevated isometric camera. Exactly one full-body character, five fingers per hand, the whole rod and float inside the frame. No water, no ground, no shadow, no text. Plain solid magenta #FF00FF background. Square 1536x1536.
```

### fish_front.png : ยืนตกปลา มุมหน้า
แนบ `ref_player_front.png`

```
Redraw the exact same young man from the attached image (same hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers, same line art and shading) in a new pose: fishing while standing. Both feet flat, shoulder-width apart, knees slightly relaxed. Both hands hold one long bamboo fishing rod at waist height, the rod angled forward and upward, a thin fishing line hanging from the tip with a small red and white float at its end. Three-quarter FRONT view, body and face turned and casting toward the lower right, slightly elevated isometric camera. Exactly one full-body character, five fingers per hand, the whole rod and float inside the frame. No water, no ground, no shadow, no text. Plain solid magenta #FF00FF background. Square 1536x1536.
```

## B. ตัวละคร (ภาพเดียวใช้ทั้งบนแผนที่และตัดครึ่งตัวตอนคุย)

### npc_mother.png : แม่
ไม่ต้องแนบภาพ

```
A new character: the player's mother, late forties, kind tired eyes, house blouse and long sarong-style skirt. FOOTWEAR (important): simple dark blue rubber flip-flops with a thin Y-shaped strap. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_father.png : พ่อ
ไม่ต้องแนบภาพ

```
A new character: the player's father, early fifties, sun-tanned rice farmer, work shirt, rolled trousers, loincloth sash. FOOTWEAR (important): knee-high black rubber farm boots. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_friend.png : เพื่อนสนิท
ไม่ต้องแนบภาพ

```
A new character: a cheerful man of 23 who works as a motorcycle taxi rider, orange vest without any writing, shorts. FOOTWEAR (important): bright green rubber flip-flops with a thin Y-shaped strap. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_love_f.png : คนที่ชอบ (หญิง)
ไม่ต้องแนบภาพ

```
A new character: a woman of 23 who runs a small coffee cart, short bob hair, casual shirt, apron, bright smile. FOOTWEAR (important): white canvas sneakers. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_love_m.png : คนที่ชอบ (ชาย)
ไม่ต้องแนบภาพ

```
A new character: a man of 24, a veterinary assistant, glasses, polo shirt, cargo trousers, gentle smile. FOOTWEAR (important): brown lace-up work shoes. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_monk.png : หลวงตา
ไม่ต้องแนบภาพ

```
A new character: an elderly Thai Buddhist monk in properly worn saffron robes, calm respectful expression, holding a broom. FOOTWEAR (important): completely BARE FEET: no shoes, no sandals, no socks, all toes visible on both feet. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_farmer.png : ลุงชาวนา
ไม่ต้องแนบภาพ

```
A new character: a wiry old farmer, wide woven hat, indigo cotton shirt, fisherman trousers, holding a hoe. FOOTWEAR (important): completely bare feet with a little dried mud, no shoes and no sandals. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_teacher.png : ครู
ไม่ต้องแนบภาพ

```
A new character: a woman teacher in her thirties, neat modest blouse and long skirt, holding books. FOOTWEAR (important): black closed-toe low-heel court shoes. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_officer.png : หัวหน้าราชการ
ไม่ต้องแนบภาพ

```
A new character: a strict male district official in his forties, khaki civil-servant style uniform without insignia or emblems, thick file folder. FOOTWEAR (important): polished black leather lace-up oxford shoes with dark socks. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_headman.png : กำนันคนเก่า
ไม่ต้องแนบภาพ

```
A new character: a portly village leader in his sixties, safari-style suit without insignia, gold watch, confident grin. FOOTWEAR (important): shiny brown leather loafers with dark socks. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_tycoon.png : เสี่ยคู่แข่ง
ไม่ต้องแนบภาพ

```
A new character: a wealthy local businessman in his forties, bright patterned shirt, gold chain, sunglasses pushed up, sly smile. FOOTWEAR (important): pointed white leather loafers. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_nurse.png : พยาบาลอนามัย
ไม่ต้องแนบภาพ

```
A new character: a friendly community health nurse in her thirties, simple white and pale blue uniform, tablet in hand. FOOTWEAR (important): plain white closed nursing shoes. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_police.png : ตำรวจ
ไม่ต้องแนบภาพ

```
A new character: a relaxed middle-aged local police officer, plain brown uniform without badges or insignia, coffee bag drink in hand. FOOTWEAR (important): black leather ankle boots. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

### npc_reporter.png : นักข่าว
ไม่ต้องแนบภาพ

```
A new character: a sharp young woman reporter, casual blazer, jeans, phone on a gimbal, curious expression. FOOTWEAR (important): white and red running sneakers. Art style: detailed 2D cartoon illustration with clean dark line art and soft cel shading, realistic adult proportions about six and a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. Plain solid magenta #FF00FF background. Portrait 1024x1536.
```

## C. อาคาร

### bld_sao.png : ที่ทำการ อบต.
ไม่ต้องแนบภาพ

```
A Thai sub-district administration office, clearly a government building and not a house: symmetrical two-storey cream-yellow concrete block, low blue-grey hip roof, central entrance portico with two square columns and wide steps, two even rows of identical office windows, a flagpole without a flag, a blank sign board. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### bld_district.png : ที่ว่าการอำเภอ
ไม่ต้องแนบภาพ

```
A grand Thai district office, clearly a government building and not a house: very wide and long two-storey white building, dark green tiled hip roof, a tall central Thai gable with golden ornament, a long colonnade of many white columns on both floors, broad central staircase, the gable decorated only with a simple golden lotus pattern and no official emblem. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### bld_pao.png : ที่ทำการ อบจ.
ไม่ต้องแนบภาพ

```
A modern three-storey Thai provincial administration building, glass and concrete, broad entrance canopy. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### bld_market.png : ตลาดสด
ไม่ต้องแนบภาพ

```
A Thai open-sided fresh market hall with a large metal roof, rows of stalls with produce. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### bld_school.png : โรงเรียน
ไม่ต้องแนบภาพ

```
A Thai village primary school, not a house: one very long single-storey classroom block with five identical classroom doors, bright yellow walls, blue metal roof, open front corridor with slim posts, a basketball hoop and two long benches in front. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### bld_clinic.png : อนามัย
ไม่ต้องแนบภาพ

```
A Thai sub-district health clinic, clearly a public clinic and not a house: long low single-storey building standing directly on the ground, white walls with a pale blue band, flat-pitched blue-grey metal roof, wide glass double door, wheelchair ramp, covered waiting benches, one plain green cross symbol on the wall. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### bld_police.png : ป้อมตำรวจ
ไม่ต้องแนบภาพ

```
A tiny Thai roadside police checkpoint booth, not a house: one small square room with a flat overhanging roof, white walls with a thick maroon band, large glass windows on two sides, a service counter, a red and blue light bar on the roof, two traffic cones, one police motorcycle. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### bld_coffee.png : ร้านกาแฟ (สภากาแฟ)
ไม่ต้องแนบภาพ

```
An open-air Thai morning coffee shop, wooden posts, tin roof, marble tables, kettles on a counter, old television. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### bld_barn.png : ยุ้งข้าวและโรงเก็บของ
ไม่ต้องแนบภาพ

```
A Thai farm rice barn, not a house: a windowless square granary of weathered wooden planks raised on thick low stilts with a rusty corrugated roof and a small ladder, beside an open tool shed holding a red two-wheel walking tractor, stacked rice sacks and farm tools. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### house_lv0.png : บ้านเริ่มต้นหลังเล็ก
ไม่ต้องแนบภาพ

```
A very small run-down one-storey Thai house with patched corrugated metal walls and a single door. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### house_lv3.png : บ้านอัปเกรดสูงสุด
ไม่ต้องแนบภาพ

```
A large upscale contemporary Thai family house: two storeys, white and light grey walls, dark slate-grey hip roof, wide glass balcony, tall windows, covered garage with a silver pickup truck, trimmed lawn plants and a low modern fence segment. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### sala.png : ศาลาริมทาง
ไม่ต้องแนบภาพ

```
A Thai village roadside pavilion: a completely open square wooden structure with no walls, four carved posts, a two-tier green roof with orange trim, wooden benches around three sides and a blank notice board. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### market_stall.png : แผงตลาดนัด
ไม่ต้องแนบภาพ

```
A Thai market food stall with a striped canvas umbrella, trays of food, plastic stools and a cooler box. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

### fishing_pier.png : ท่าตกปลา
ไม่ต้องแนบภาพ

```
A small Thai village fishing pier, not a house: a narrow walkway of weathered wooden planks on slim posts, starting at the lower left and extending toward the upper right, ending in a wider square platform with a low open bamboo shelter roofed with dry brown palm-leaf thatch, one bench, a bamboo fish basket, a bucket and two fishing rods resting on the rail. No water, no walls. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, no cast shadow, no people, no readable text, no logos. Plain solid magenta #FF00FF background. Square 1024x1024.
```

## D. ชุดของประกอบฉากและไอคอน

### animals.png : สัตว์
ไม่ต้องแนบภาพ

```
A sheet of exactly 6 separate objects in a tidy grid with wide empty space between them, in this order from left to right, top to bottom: a Thai village dog lying down, an orange cat sitting, a rooster, a hen with chicks, a water buffalo standing, two ducks. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. Nothing touching or overlapping. No ground, no shadows, no text, no grid lines. Plain solid magenta #FF00FF background. Wide image 1536x1024.
```

### props_street.png : ของข้างทาง
ไม่ต้องแนบภาพ

```
A sheet of exactly 8 separate objects in a tidy grid with wide empty space between them, in this order from left to right, top to bottom: a concrete electricity pole with short cut wires, a spirit house with garlands, a wooden bench table set, a street food cart with umbrella, a bus stop shelter, a large water jar, a village loudspeaker pole, a blank election campaign board. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. Nothing touching or overlapping. No ground, no shadows, no text, no grid lines. Plain solid magenta #FF00FF background. Wide image 1536x1024.
```

### props_nature.png : ธรรมชาติ
ไม่ต้องแนบภาพ

```
A sheet of exactly 8 separate objects in a tidy grid with wide empty space between them, in this order from left to right, top to bottom: a coconut palm, a sugar palm, a bamboo clump, a flowering bougainvillea bush, a haystack, a lotus pond patch, a mossy rock group, a tall grass clump. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. Nothing touching or overlapping. No ground, no shadows, no text, no grid lines. Plain solid magenta #FF00FF background. Wide image 1536x1024.
```

### crops.png : พืชตามระยะโต
ไม่ต้องแนบภาพ

```
A sheet of exactly 8 separate objects in a tidy grid with wide empty space between them, in this order from left to right, top to bottom: top row: rice seedlings, young green rice, tall green rice, golden ripe rice, each on a small square plot; bottom row: a vegetable bed freshly sown, sprouting, leafy, ready to harvest. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. Nothing touching or overlapping. No ground, no shadows, no text, no grid lines. Plain solid magenta #FF00FF background. Wide image 1536x1024.
```

### items.png : ไอคอนของใช้
ไม่ต้องแนบภาพ

```
A sheet of exactly 12 separate objects in a tidy grid with wide empty space between them, in this order from left to right, top to bottom: a bundle of fictional play-money notes with no portrait and no writing, a plain unprinted bag of rice, basket of vegetables, fresh fish, fishing rod, hoe, watering can, unlabelled soft drink bottle, plain unprinted medicine box, brown envelope, gift basket, ballot box. Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy. Nothing touching or overlapping. No ground, no shadows, no text, no grid lines. Plain solid magenta #FF00FF background. Wide image 1536x1024.
```

## E. พื้นผิว (ไม่ต้องแนบภาพ)

### tex_grass.png : หญ้า
ไม่ต้องแนบภาพ

```
Seamless tileable texture of lush tropical lawn grass with small variations, viewed straight from above (flat top-down, no perspective), hand-painted game art with soft detail and even lighting, no objects standing out, no border, no text. Edges must wrap perfectly. Square 1024x1024.
```

### tex_dirt.png : ถนนดิน
ไม่ต้องแนบภาพ

```
Seamless tileable texture of packed reddish-brown dirt road with small pebbles, viewed straight from above (flat top-down, no perspective), hand-painted game art with soft detail and even lighting, no objects standing out, no border, no text. Edges must wrap perfectly. Square 1024x1024.
```

### tex_asphalt.png : ถนนลาดยาง
ไม่ต้องแนบภาพ

```
Seamless tileable texture of worn grey asphalt road surface, viewed straight from above (flat top-down, no perspective), hand-painted game art with soft detail and even lighting, no objects standing out, no border, no text. Edges must wrap perfectly. Square 1024x1024.
```

### tex_water.png : น้ำ
ไม่ต้องแนบภาพ

```
Seamless tileable texture of calm greenish-blue canal water with gentle ripples, viewed straight from above (flat top-down, no perspective), hand-painted game art with soft detail and even lighting, no objects standing out, no border, no text. Edges must wrap perfectly. Square 1024x1024.
```

### tex_paddy.png : นาข้าว
ไม่ต้องแนบภาพ

```
Seamless tileable texture of flooded rice paddy with evenly spaced young rice plants, viewed straight from above (flat top-down, no perspective), hand-painted game art with soft detail and even lighting, no objects standing out, no border, no text. Edges must wrap perfectly. Square 1024x1024.
```

## F. ภาพเหตุการณ์

### scene_title.png : หน้าปก: ลงรถถึงบ้านนอก
แนบ `idle_front.png`

```
The main character is the exact same young man as in the attached image (same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers). Scene: he steps off an old blue country bus onto a quiet village road in bright morning light, taking a deep relieved breath and smiling; behind him rice fields, coconut palms and a temple roof; far on the horizon a tiny grey smoggy city skyline he has left behind. Detailed cartoon illustration with clean dark line art and soft cel shading. Present-day Thailand, fictional people and places, warm cinematic composition with calm empty space in the lower third for game text. Absolutely no writing, letters, signs with text, logos or brands. Landscape 1536x1024.
```

### scene_city_office.png : เปิดเรื่อง: ออฟฟิศในเมือง
แนบ `idle_front.png`

```
The main character is the exact same young man as in the attached image (same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers). Scene: late at night in a cramped grey city office, he slumps exhausted at a desk buried under paper stacks, dark circles under his eyes, cold fluorescent light, rows of tired coworkers, dark skyscraper windows; he wears the same light blue T-shirt with an office lanyard and his backpack lies beside the chair; muted cold colours. Detailed cartoon illustration with clean dark line art and soft cel shading. Present-day Thailand, fictional people and places, warm cinematic composition with calm empty space in the lower third for game text. Absolutely no writing, letters, signs with text, logos or brands. Landscape 1536x1024.
```

### scene_city_traffic.png : เปิดเรื่อง: รถติดในเมือง
แนบ `idle_front.png`

```
Use the attached image only for the main character's identity: the same young man (same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans). Draw him completely anew in this scene with a new pose, and light and colour him exactly like everything around him, never like a pasted cut-out. Scene: inside a crowded city bus stuck in a huge traffic jam. Medium shot from the aisle. He stands in the right third of the frame, one hand gripping the overhead rail, shoulders slumped, forehead sweaty, tired empty eyes looking out of the large window. Only four other passengers: two dozing on the seats, one scrolling a phone, one standing with their back to us. Through the window: lanes of gridlocked cars and motorcycles, grey high-rise buildings, an elevated train line and smog. Detailed cartoon illustration with clean dark line art and soft cel shading, cinematic composition, muted grey-green city colours with weak hazy afternoon light, calm uncluttered area in the lower third for game text. Correct anatomy, five fingers per hand, every person and vehicle clearly separated and complete. No writing, letters, logos or brands anywhere. Landscape 1536x1024.
```

### scene_leaving.png : เปิดเรื่อง: ตัดสินใจออกจากเมือง
แนบ `idle_front.png`

```
The main character is the exact same young man as in the attached image (same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers). Scene: at dawn in a crowded city bus terminal, he stands with a determined hopeful face holding a bus ticket, about to board an old blue country bus, the busy city behind him in cool shadow and warm golden light coming from the direction the bus faces. Detailed cartoon illustration with clean dark line art and soft cel shading. Present-day Thailand, fictional people and places, warm cinematic composition with calm empty space in the lower third for game text. Absolutely no writing, letters, signs with text, logos or brands. Landscape 1536x1024.
```

### scene_ending.png : ตอนจบ: ชีวิตที่เลือก
แนบ `idle_front.png`

```
The main character is the man in the attached image, now aged about sixty: same face shape and hairstyle but grey hair and gentle wrinkles, wearing a light blue short-sleeved shirt and a loincloth sash, bare feet, his old grey backpack hanging on the wall behind him. Scene: he sits relaxed on the wooden porch of a village house at golden hour, smiling and looking over rice fields and the village. Detailed cartoon illustration with clean dark line art and soft cel shading. Present-day Thailand, fictional people and places, warm cinematic composition with calm empty space in the lower third for game text. Absolutely no writing, letters, signs with text, logos or brands. Landscape 1536x1024.
```

### scene_return_city.png : ตอนจบ: กลับเข้าเมือง
แนบ `idle_front.png`

```
The main character is the exact same young man as in the attached image (same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers). Scene: at dusk he sits by the window of a bus heading back toward a glittering city skyline, looking back at the village and rice fields with a bittersweet expression. Detailed cartoon illustration with clean dark line art and soft cel shading. Present-day Thailand, fictional people and places, warm cinematic composition with calm empty space in the lower third for game text. Absolutely no writing, letters, signs with text, logos or brands. Landscape 1536x1024.
```

### scene_election.png : วันเลือกตั้ง
ไม่ต้องแนบภาพ

```
A detailed cartoon illustration with clean dark line art and soft cel shading: villagers queueing at an outdoor polling station under tents with no signs, posters or writing anywhere. Present-day rural Thailand, fictional people only, warm cinematic composition with calm empty space in the lower third for game text. No readable text, no logos, no violence shown. Landscape 1536x1024.
```

### scene_flood.png : น้ำท่วม
ไม่ต้องแนบภาพ

```
A detailed cartoon illustration with clean dark line art and soft cel shading: villagers helping each other with sandbags and a small boat on a flooded street. Present-day rural Thailand, fictional people only, warm cinematic composition with calm empty space in the lower third for game text. No readable text, no logos, no violence shown. Landscape 1536x1024.
```

### scene_festival.png : งานวัด
ไม่ต้องแนบภาพ

```
A detailed cartoon illustration with clean dark line art and soft cel shading: a lively evening temple fair with lights, food stalls and a ferris wheel. Present-day rural Thailand, fictional people only, warm cinematic composition with calm empty space in the lower third for game text. No readable text, no logos, no violence shown. Landscape 1536x1024.
```

### scene_harvest.png : เก็บเกี่ยว
ไม่ต้องแนบภาพ

```
A detailed cartoon illustration with clean dark line art and soft cel shading: a family harvesting golden rice at sunset. Present-day rural Thailand, fictional people only, warm cinematic composition with calm empty space in the lower third for game text. No readable text, no logos, no violence shown. Landscape 1536x1024.
```

### scene_envelope.png : ซองใต้โต๊ะ
ไม่ต้องแนบภาพ

```
A detailed cartoon illustration with clean dark line art and soft cel shading: two people at a coffee shop table, one sliding a thick brown envelope across, tense but comedic. Present-day rural Thailand, fictional people only, warm cinematic composition with calm empty space in the lower third for game text. No readable text, no logos, no violence shown. Landscape 1536x1024.
```

### scene_arrest.png : ถูกจับ
ไม่ต้องแนบภาพ

```
A detailed cartoon illustration with clean dark line art and soft cel shading: officials with thick case files knocking at a house door at dawn, darkly comedic. Present-day rural Thailand, fictional people only, warm cinematic composition with calm empty space in the lower third for game text. No readable text, no logos, no violence shown. Landscape 1536x1024.
```
