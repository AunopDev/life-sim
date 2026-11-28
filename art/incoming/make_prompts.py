"""สร้างไฟล์ PROMPTS_ALL.md: พรอมต์ภาพครบทั้งเวอร์ชันแรก
แก้รายการในไฟล์นี้แล้วรัน  py art/incoming/make_prompts.py"""
from pathlib import Path

FOLDER = Path(__file__).parent
KEY = "Plain solid magenta #FF00FF background"
ISO = ("Art style: detailed hand-painted 2D game asset with a crisp pixel-art finish, thin dark outlines, rich "
       "small details, warm natural colours. Isometric view (2:1 dimetric) with the left and right faces both "
       "visible, soft light from the upper left. Present-day (2020s) rural Thailand, not historical, not fantasy.")
BUILD_END = (f"The entrance faces the lower left. Entire structure centered with a small margin, no ground tile, "
             f"no cast shadow, no people, no readable text, no logos. {KEY}. Square 1024x1024.")


def building(name, title, subject):
    return name, title, None, f"{subject} {ISO} {BUILD_END}"


FOOTWEAR = {
    "npc_mother": "simple dark blue rubber flip-flops with a thin Y-shaped strap",
    "npc_father": "knee-high black rubber farm boots",
    "npc_friend": "bright green rubber flip-flops with a thin Y-shaped strap",
    "npc_love_f": "white canvas sneakers",
    "npc_love_m": "brown lace-up work shoes",
    "npc_monk": "completely BARE FEET: no shoes, no sandals, no socks, all toes visible on both feet",
    "npc_farmer": "completely bare feet with a little dried mud, no shoes and no sandals",
    "npc_teacher": "black closed-toe low-heel court shoes",
    "npc_officer": "polished black leather lace-up oxford shoes with dark socks",
    "npc_headman": "shiny brown leather loafers with dark socks",
    "npc_tycoon": "pointed white leather loafers",
    "npc_nurse": "plain white closed nursing shoes",
    "npc_police": "black leather ankle boots",
    "npc_reporter": "white and red running sneakers",
}


def person(name, title, subject):
    return name, title, None, (
        f"A new character: {subject}. FOOTWEAR (important): {FOOTWEAR[name]}. Art style: detailed 2D cartoon "
        "illustration with clean dark line art and soft cel shading, realistic adult proportions about six and "
        "a half heads tall. Full body, standing still in a relaxed pose, three-quarter front view turned toward "
        "the lower left, slightly elevated camera, both feet flat, whole body from head to feet visible with a "
        "small margin, face clear and detailed. Present-day Thailand. One character only, no shadow, no text. "
        f"{KEY}. Portrait 1024x1536.")


def sheet(name, title, count, items):
    return name, title, None, (
        f"A sheet of exactly {count} separate objects in a tidy grid with wide empty space between them, in this "
        f"order from left to right, top to bottom: {items}. {ISO} Nothing touching or overlapping. No ground, no "
        f"shadows, no text, no grid lines. {KEY}. Wide image 1536x1024.")


def texture(name, title, subject):
    return name, title, None, (
        f"Seamless tileable texture of {subject}, viewed straight from above (flat top-down, no perspective), "
        "hand-painted game art with soft detail and even lighting, no objects standing out, no border, no text. "
        "Edges must wrap perfectly. Square 1024x1024.")


def scene(name, title, subject):
    return name, title, None, (
        f"A detailed cartoon illustration with clean dark line art and soft cel shading: {subject}. "
        "Present-day rural Thailand, fictional people only, warm cinematic composition with calm empty space in "
        "the lower third for game text. No readable text, no logos, no violence shown. Landscape 1536x1024.")


def idle(name, title, reference, view):
    return name, title, reference, (
        "Redraw the exact same young man from the attached image (same hair, light blue T-shirt, grey backpack, "
        "dark blue jeans, white sneakers, same line art and shading) in a completely different pose: idle "
        "standing, NOT walking. Both feet flat side by side, shoulder-width apart, at the same level, legs "
        "straight. Both arms hang straight down, relaxed, close to the body, hands next to the thighs. "
        f"{view}, slightly elevated isometric camera. Exactly one full-body character, five fingers per hand. "
        f"No ground, no shadow, no text. {KEY}. Portrait 1024x1536.")


def video_walk(name, title, reference, view):
    return name, title, reference, (
        "Use the attached image ONLY as the character reference: same young man, same face, short dark hair, "
        "light blue T-shirt, grey backpack, dark blue jeans, white sneakers, same line art and cel shading. "
        "He walks IN PLACE with a steady, natural, relaxed walking pace: knees bend on every step, the feet "
        "alternate clearly left-right-left-right, the arms swing opposite to the legs, the body stays upright. "
        f"{view}, slightly elevated isometric camera, exactly the same as the reference. The camera is completely "
        "static, the character stays in the exact center of the frame, same size, no zoom, no pan, no cut. "
        "Feet stay on the same ground line. Exactly one character, no shadow, no text. "
        f"{KEY}. Video: 4 seconds, seamless loop, 16:9 or square, no camera movement.")


def fishing(name, title, reference, view):
    return name, title, reference, (
        "Redraw the exact same young man from the attached image (same hair, light blue T-shirt, grey backpack, "
        "dark blue jeans, white sneakers, same line art and shading) in a new pose: fishing while standing. Both "
        "feet flat, shoulder-width apart, knees slightly relaxed. Both hands hold one long bamboo fishing rod at "
        "waist height, the rod angled forward and upward, a thin fishing line hanging from the tip with a small "
        f"red and white float at its end. {view}, slightly elevated isometric camera. Exactly one full-body "
        "character, five fingers per hand, the whole rod and float inside the frame. No water, no ground, no "
        f"shadow, no text. {KEY}. Square 1536x1536.")


GROUPS = [
    ("A. ตัวผู้เล่น (ทำก่อน)", [
        idle("idle_front", "ยืน มุมหน้า", "ref_player_front.png",
             "Three-quarter FRONT view, body and face turned toward the lower right"),
        idle("idle_back", "ยืน มุมหลัง", "ref_player_back.png",
             "Three-quarter BACK view, face not visible, backpack visible, facing the upper right"),
    ]),
    ("A2. ท่าเดิน (ทำแทน walk8 เดิมที่ใช้ไม่ได้)", [
        video_walk("walk_front", "เดินมุมหน้า (วิดีโอ)", "ref_player_front.png", "three-quarter FRONT view, facing the lower right"),
        video_walk("walk_back", "เดินมุมหลัง (วิดีโอ)", "ref_player_back.png", "three-quarter BACK view, face not visible, facing the upper right"),
    ]),
    ("A3. ท่าตกปลาของผู้เล่น", [
        fishing("fish_back", "ยืนตกปลา มุมหลัง", "ref_player_back.png",
                "Three-quarter BACK view, face not visible, backpack visible, facing and casting toward the upper right"),
        fishing("fish_front", "ยืนตกปลา มุมหน้า", "ref_player_front.png",
                "Three-quarter FRONT view, body and face turned and casting toward the lower right"),
    ]),
    ("B. ตัวละคร (ภาพเดียวใช้ทั้งบนแผนที่และตัดครึ่งตัวตอนคุย)", [
        person("npc_mother", "แม่", "the player's mother, late forties, kind tired eyes, house blouse and long sarong-style skirt"),
        person("npc_father", "พ่อ", "the player's father, early fifties, sun-tanned rice farmer, work shirt, rolled trousers, loincloth sash"),
        person("npc_friend", "เพื่อนสนิท", "a cheerful man of 23 who works as a motorcycle taxi rider, orange vest without any writing, shorts"),
        person("npc_love_f", "คนที่ชอบ (หญิง)", "a woman of 23 who runs a small coffee cart, short bob hair, casual shirt, apron, bright smile"),
        person("npc_love_m", "คนที่ชอบ (ชาย)", "a man of 24, a veterinary assistant, glasses, polo shirt, cargo trousers, gentle smile"),
        person("npc_monk", "หลวงตา", "an elderly Thai Buddhist monk in properly worn saffron robes, calm respectful expression, holding a broom"),
        person("npc_farmer", "ลุงชาวนา", "a wiry old farmer, wide woven hat, indigo cotton shirt, fisherman trousers, holding a hoe"),
        person("npc_teacher", "ครู", "a woman teacher in her thirties, neat modest blouse and long skirt, holding books"),
        person("npc_officer", "หัวหน้าราชการ", "a strict male district official in his forties, khaki civil-servant style uniform without insignia or emblems, thick file folder"),
        person("npc_headman", "กำนันคนเก่า", "a portly village leader in his sixties, safari-style suit without insignia, gold watch, confident grin"),
        person("npc_tycoon", "เสี่ยคู่แข่ง", "a wealthy local businessman in his forties, bright patterned shirt, gold chain, sunglasses pushed up, sly smile"),
        person("npc_nurse", "พยาบาลอนามัย", "a friendly community health nurse in her thirties, simple white and pale blue uniform, tablet in hand"),
        person("npc_police", "ตำรวจ", "a relaxed middle-aged local police officer, plain brown uniform without badges or insignia, coffee bag drink in hand"),
        person("npc_reporter", "นักข่าว", "a sharp young woman reporter, casual blazer, jeans, phone on a gimbal, curious expression"),
    ]),
    ("C. อาคาร", [
        building("bld_sao", "ที่ทำการ อบต.", "A Thai sub-district administration office, clearly a government building and not a house: symmetrical two-storey cream-yellow concrete block, low blue-grey hip roof, central entrance portico with two square columns and wide steps, two even rows of identical office windows, a flagpole without a flag, a blank sign board."),
        building("bld_district", "ที่ว่าการอำเภอ", "A grand Thai district office, clearly a government building and not a house: very wide and long two-storey white building, dark green tiled hip roof, a tall central Thai gable with golden ornament, a long colonnade of many white columns on both floors, broad central staircase, the gable decorated only with a simple golden lotus pattern and no official emblem."),
        building("bld_pao", "ที่ทำการ อบจ.", "A modern three-storey Thai provincial administration building, glass and concrete, broad entrance canopy."),
        building("bld_market", "ตลาดสด", "A Thai open-sided fresh market hall with a large metal roof, rows of stalls with produce."),
        building("bld_school", "โรงเรียน", "A Thai village primary school, not a house: one very long single-storey classroom block with five identical classroom doors, bright yellow walls, blue metal roof, open front corridor with slim posts, a basketball hoop and two long benches in front."),
        building("bld_clinic", "อนามัย", "A Thai sub-district health clinic, clearly a public clinic and not a house: long low single-storey building standing directly on the ground, white walls with a pale blue band, flat-pitched blue-grey metal roof, wide glass double door, wheelchair ramp, covered waiting benches, one plain green cross symbol on the wall."),
        building("bld_police", "ป้อมตำรวจ", "A tiny Thai roadside police checkpoint booth, not a house: one small square room with a flat overhanging roof, white walls with a thick maroon band, large glass windows on two sides, a service counter, a red and blue light bar on the roof, two traffic cones, one police motorcycle."),
        building("bld_coffee", "ร้านกาแฟ (สภากาแฟ)", "An open-air Thai morning coffee shop, wooden posts, tin roof, marble tables, kettles on a counter, old television."),
        building("bld_barn", "ยุ้งข้าวและโรงเก็บของ", "A Thai farm rice barn, not a house: a windowless square granary of weathered wooden planks raised on thick low stilts with a rusty corrugated roof and a small ladder, beside an open tool shed holding a red two-wheel walking tractor, stacked rice sacks and farm tools."),
        building("house_lv0", "บ้านเริ่มต้นหลังเล็ก", "A very small run-down one-storey Thai house with patched corrugated metal walls and a single door."),
        building("house_lv3", "บ้านอัปเกรดสูงสุด", "A large upscale contemporary Thai family house: two storeys, white and light grey walls, dark slate-grey hip roof, wide glass balcony, tall windows, covered garage with a silver pickup truck, trimmed lawn plants and a low modern fence segment."),
        building("sala", "ศาลาริมทาง", "A Thai village roadside pavilion: a completely open square wooden structure with no walls, four carved posts, a two-tier green roof with orange trim, wooden benches around three sides and a blank notice board."),
        building("market_stall", "แผงตลาดนัด", "A Thai market food stall with a striped canvas umbrella, trays of food, plastic stools and a cooler box."),
        building("fishing_pier", "ท่าตกปลา", "A small Thai village fishing pier, not a house: a narrow walkway of weathered wooden planks on slim posts, starting at the lower left and extending toward the upper right, ending in a wider square platform with a low open bamboo shelter roofed with dry brown palm-leaf thatch, one bench, a bamboo fish basket, a bucket and two fishing rods resting on the rail. No water, no walls."),
    ]),
    ("D. ชุดของประกอบฉากและไอคอน", [
        sheet("animals", "สัตว์", 6, "a Thai village dog lying down, an orange cat sitting, a rooster, a hen with chicks, a water buffalo standing, two ducks"),
        sheet("props_street", "ของข้างทาง", 8, "a concrete electricity pole with short cut wires, a spirit house with garlands, a wooden bench table set, a street food cart with umbrella, a bus stop shelter, a large water jar, a village loudspeaker pole, a blank election campaign board"),
        sheet("props_nature", "ธรรมชาติ", 8, "a coconut palm, a sugar palm, a bamboo clump, a flowering bougainvillea bush, a haystack, a lotus pond patch, a mossy rock group, a tall grass clump"),
        sheet("crops", "พืชตามระยะโต", 8, "top row: rice seedlings, young green rice, tall green rice, golden ripe rice, each on a small square plot; bottom row: a vegetable bed freshly sown, sprouting, leafy, ready to harvest"),
        sheet("items", "ไอคอนของใช้", 12, "a bundle of fictional play-money notes with no portrait and no writing, a plain unprinted bag of rice, basket of vegetables, fresh fish, fishing rod, hoe, watering can, unlabelled soft drink bottle, plain unprinted medicine box, brown envelope, gift basket, ballot box"),
    ]),
    ("E. พื้นผิว (ไม่ต้องแนบภาพ)", [
        texture("tex_grass", "หญ้า", "lush tropical lawn grass with small variations"),
        texture("tex_dirt", "ถนนดิน", "packed reddish-brown dirt road with small pebbles"),
        texture("tex_asphalt", "ถนนลาดยาง", "worn grey asphalt road surface"),
        texture("tex_water", "น้ำ", "calm greenish-blue canal water with gentle ripples"),
        texture("tex_paddy", "นาข้าว", "flooded rice paddy with evenly spaced young rice plants"),
    ]),
    ("F. ภาพเหตุการณ์", [
        ('scene_title', 'หน้าปก: ลงรถถึงบ้านนอก', 'idle_front.png',
         'The main character is the exact same young man as in the attached image (same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers). Scene: he steps off an old blue country bus onto a quiet village road in bright morning light, taking a deep relieved breath and smiling; behind him rice fields, coconut palms and a temple roof; far on the horizon a tiny grey smoggy city skyline he has left behind. Detailed cartoon illustration with clean dark line art and soft cel shading. Present-day Thailand, fictional people and places, warm cinematic composition with calm empty space in the lower third for game text. Absolutely no writing, letters, signs with text, logos or brands. Landscape 1536x1024.'),
        ('scene_city_office', 'เปิดเรื่อง: ออฟฟิศในเมือง', 'idle_front.png',
         'The main character is the exact same young man as in the attached image (same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers). Scene: late at night in a cramped grey city office, he slumps exhausted at a desk buried under paper stacks, dark circles under his eyes, cold fluorescent light, rows of tired coworkers, dark skyscraper windows; he wears the same light blue T-shirt with an office lanyard and his backpack lies beside the chair; muted cold colours. Detailed cartoon illustration with clean dark line art and soft cel shading. Present-day Thailand, fictional people and places, warm cinematic composition with calm empty space in the lower third for game text. Absolutely no writing, letters, signs with text, logos or brands. Landscape 1536x1024.'),
        ('scene_city_traffic', 'เปิดเรื่อง: รถติดในเมือง', 'idle_front.png',
         "Use the attached image only for the main character's identity: the same young man (same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans). Draw him completely anew in this scene with a new pose, and light and colour him exactly like everything around him, never like a pasted cut-out. Scene: inside a crowded city bus stuck in a huge traffic jam. Medium shot from the aisle. He stands in the right third of the frame, one hand gripping the overhead rail, shoulders slumped, forehead sweaty, tired empty eyes looking out of the large window. Only four other passengers: two dozing on the seats, one scrolling a phone, one standing with their back to us. Through the window: lanes of gridlocked cars and motorcycles, grey high-rise buildings, an elevated train line and smog. Detailed cartoon illustration with clean dark line art and soft cel shading, cinematic composition, muted grey-green city colours with weak hazy afternoon light, calm uncluttered area in the lower third for game text. Correct anatomy, five fingers per hand, every person and vehicle clearly separated and complete. No writing, letters, logos or brands anywhere. Landscape 1536x1024."),
        ('scene_leaving', 'เปิดเรื่อง: ตัดสินใจออกจากเมือง', 'idle_front.png',
         'The main character is the exact same young man as in the attached image (same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers). Scene: at dawn in a crowded city bus terminal, he stands with a determined hopeful face holding a bus ticket, about to board an old blue country bus, the busy city behind him in cool shadow and warm golden light coming from the direction the bus faces. Detailed cartoon illustration with clean dark line art and soft cel shading. Present-day Thailand, fictional people and places, warm cinematic composition with calm empty space in the lower third for game text. Absolutely no writing, letters, signs with text, logos or brands. Landscape 1536x1024.'),
        ('scene_ending', 'ตอนจบ: ชีวิตที่เลือก', 'idle_front.png',
         'The main character is the man in the attached image, now aged about sixty: same face shape and hairstyle but grey hair and gentle wrinkles, wearing a light blue short-sleeved shirt and a loincloth sash, bare feet, his old grey backpack hanging on the wall behind him. Scene: he sits relaxed on the wooden porch of a village house at golden hour, smiling and looking over rice fields and the village. Detailed cartoon illustration with clean dark line art and soft cel shading. Present-day Thailand, fictional people and places, warm cinematic composition with calm empty space in the lower third for game text. Absolutely no writing, letters, signs with text, logos or brands. Landscape 1536x1024.'),
        ('scene_return_city', 'ตอนจบ: กลับเข้าเมือง', 'idle_front.png',
         'The main character is the exact same young man as in the attached image (same face, short dark hair, light blue T-shirt, grey backpack, dark blue jeans, white sneakers). Scene: at dusk he sits by the window of a bus heading back toward a glittering city skyline, looking back at the village and rice fields with a bittersweet expression. Detailed cartoon illustration with clean dark line art and soft cel shading. Present-day Thailand, fictional people and places, warm cinematic composition with calm empty space in the lower third for game text. Absolutely no writing, letters, signs with text, logos or brands. Landscape 1536x1024.'),
        scene("scene_election", "วันเลือกตั้ง", "villagers queueing at an outdoor polling station under tents with no signs, posters or writing anywhere"),
        scene("scene_flood", "น้ำท่วม", "villagers helping each other with sandbags and a small boat on a flooded street"),
        scene("scene_festival", "งานวัด", "a lively evening temple fair with lights, food stalls and a ferris wheel"),
        scene("scene_harvest", "เก็บเกี่ยว", "a family harvesting golden rice at sunset"),
        scene("scene_envelope", "ซองใต้โต๊ะ", "two people at a coffee shop table, one sliding a thick brown envelope across, tense but comedic"),
        scene("scene_arrest", "ถูกจับ", "officials with thick case files knocking at a house door at dawn, darkly comedic"),
    ]),
]


def main():
    total = sum(len(items) for _, items in GROUPS)
    lines = [
        "# พรอมต์ภาพครบทั้งเวอร์ชันแรก", "",
        f"รวม {total} ภาพ ใช้ AI เจ้าเดียวกันทุกภาพ บันทึกลงโฟลเดอร์นี้ตามชื่อไฟล์ ทำลำดับไหนก่อนก็ได้ "
        "แต่กลุ่ม A สำคัญสุด ภาพที่ยังไม่มี เกมจะใช้ภาพชั่วคราว", "",
        "ไฟล์นี้แทน PROMPTS.md ชุดที่ 4-6 และ `props_street`", "", "## รายการเช็ก", "",
    ]
    for group, items in GROUPS:
        lines += [f"**{group}**", ""] + [f"- [ ] `{n}.png` {t}" for n, t, _, _ in items] + [""]
    for group, items in GROUPS:
        lines += [f"## {group}", ""]
        for name, title, reference, prompt in items:
            attach = f"แนบ `{reference}`" if reference else "ไม่ต้องแนบภาพ"
            lines += [f"### {name}.png : {title}", attach, "", "```", prompt, "```", ""]
    (FOLDER / "PROMPTS_ALL.md").write_text("\n".join(lines), encoding="utf-8")
    for _, items in GROUPS:
        for name, _, reference, _ in items:
            if reference:
                assert (FOLDER / reference).exists(), (name, reference)
    print(total, [len(items) for _, items in GROUPS])


if __name__ == "__main__":
    main()
