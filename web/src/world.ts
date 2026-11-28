// เรขาคณิตและผังแผนที่มุมเอียง
// พิกัดพื้น (u, v)  แปลงเป็นจอด้วย  x = u - v,  y = (u + v) / 2
import meta from './art-meta.json' with { type: 'json' };

export const WIDTH = 2600;
export const HEIGHT = 2560;
export const RADIUS = 16;

export interface Point { u: number; v: number }
export interface Rect { u: number; v: number; w: number; h: number }
export type BuildingId = keyof typeof meta.buildings;

export const toScreen = ({ u, v }: Point) => ({ x: u - v, y: (u + v) / 2 });
/** แปลงระยะบนจอกลับเป็นระยะบนพื้น */
export const toGround = (x: number, y: number): Point => ({ u: y + x / 2, v: y - x / 2 });

// ผังสามแถว: ชีวิตในหมู่บ้าน ชุมชน และหน่วยงาน แต่ละแถวมีถนนอยู่ด้านหน้า เชื่อมกันด้วยถนนซอย
export const ROADS = [
  { u: 0, v: 700, w: WIDTH, h: 100, surface: 'dirt' },
  { u: 620, v: 800, w: 80, h: 1580, surface: 'dirt' },
  { u: 0, v: 1700, w: WIDTH, h: 100, surface: 'asphalt' },
  { u: 0, v: 2380, w: WIDTH, h: 100, surface: 'asphalt' },
] as const;

export const FIELDS: Rect[] = [0, 1, 2, 3].map((i) => ({ u: 760 + i * 330, v: 870, w: 290, h: 240 }));
export const POND: Rect = { u: 2140, v: 860, w: 390, h: 250 };

interface Placement {
  id: string;
  art: BuildingId;
  /** (u, v) คือมุมล่างสุดของฐานอาคาร */
  u: number;
  v: number;
  label: string;
  /** ความกว้างทางเดินเข้า */
  walkway?: number;
}

const placements: Placement[] = [
  // แถวบน: วัดและบ้านเรือน
  { id: 'temple', art: 'temple', u: 400, v: 520, label: 'วัดบ้านดอน', walkway: 76 },
  { id: 'sala', art: 'sala', u: 720, v: 520, label: 'ศาลาริมทาง' },
  { id: 'home', art: 'house_lv0', u: 1100, v: 520, label: 'บ้านของคุณ' },
  { id: 'parents', art: 'house_modern', u: 1560, v: 520, label: 'บ้านพ่อแม่', walkway: 66 },
  { id: 'shop', art: 'shop_grocery', u: 1960, v: 520, label: 'ร้านป้าน้อย', walkway: 130 },
  { id: 'coffee', art: 'bld_coffee', u: 2430, v: 520, label: 'สภากาแฟ' },
  // แถวกลาง: ชุมชนและการทำมาหากิน
  { id: 'school', art: 'bld_school', u: 500, v: 1520, label: 'โรงเรียน' },
  { id: 'clinic', art: 'bld_clinic', u: 1050, v: 1520, label: 'อนามัย' },
  { id: 'market', art: 'bld_market', u: 1520, v: 1520, label: 'ตลาดสด' },
  { id: 'stall', art: 'market_stall', u: 1860, v: 1540, label: 'แผงตลาดนัด' },
  { id: 'barn', art: 'bld_barn', u: 2340, v: 1520, label: 'ยุ้งข้าว' },
  // แถวล่าง: หน่วยงาน
  { id: 'sao', art: 'bld_sao', u: 940, v: 2200, label: 'ที่ทำการ อบต.' },
  { id: 'district', art: 'bld_district', u: 1440, v: 2200, label: 'ที่ว่าการอำเภอ' },
  { id: 'pao', art: 'bld_pao', u: 1940, v: 2200, label: 'อบจ.' },
  { id: 'police', art: 'bld_police', u: 2380, v: 2200, label: 'ป้อมตำรวจ' },
];

export const BUILDINGS = placements.map((p) => {
  const art = meta.buildings[p.art];
  const door = (art as { door?: Point }).door ?? { u: -art.a / 2, v: 0 };
  // บ้านผู้เล่นอัปเกรดได้ จึงกันพื้นที่ตามแบบที่ใหญ่ที่สุด
  const size = p.id === 'home' ? meta.buildings.house_lv3 : art;
  return {
    ...p, a: size.a, b: size.b, originX: art.originX, originY: art.originY,
    u0: p.u - size.a, v0: p.v - size.b, entry: { u: p.u + door.u, v: p.v + door.v }, walkway: p.walkway ?? 60,
  };
});

export type Building = (typeof BUILDINGS)[number];
const building = (id: string) => BUILDINGS.find((b) => b.id === id)!;

/** ถนนที่อยู่ถัดจากอาคาร ใช้ลากทางเดินจากประตูไปหา */
const roadBelow = (v: number) => ROADS.find((r) => r.w === WIDTH && r.v > v)!.v;

function walkway(b: Building, door: Point = b.entry): Rect {
  // โรงเรียนหันหน้าไปแกน +u จึงต่อเข้าถนนซอย
  if (b.id === 'school') return { u: door.u - 8, v: door.v - b.walkway / 2, w: ROADS[1].u - door.u + 16, h: b.walkway };
  return { u: door.u - b.walkway / 2, v: door.v - 8, w: b.walkway, h: roadBelow(door.v) - door.v + 14 };
}

export const PATHS: Rect[] = BUILDINGS.map((b) => walkway(b));

/** ทางเข้าบ้านผู้เล่นเปลี่ยนตามแบบบ้าน */
export function pathsFor(house: keyof typeof meta.buildings): Rect[] {
  return BUILDINGS.map((b) => {
    if (b.id !== 'home') return walkway(b);
    const door = meta.buildings[house] as { door?: { u: number; v: number } };
    return walkway(b, door.door ? { u: b.u + door.door.u, v: b.v + door.door.v } : b.entry);
  });
}

const temple = building('temple');
/** บันไดวัดยื่นออกมานอกฐานอาคาร */
const STAIRS = { u0: temple.entry.u - 55, u: temple.entry.u + 55, v0: temple.v, v: temple.entry.v - 14 };

/** ท่าตกปลา: ภาพยื่นจากฝั่งขึ้นไปในบ่อ */
export const PIER: Point = { u: 2320, v: 1180 };
export const FISHING_AT: Point = { u: PIER.u - 35, v: PIER.v + 28 };

export const NPCS: { id: string; at: Point }[] = [
  { id: 'monk', at: { u: 175, v: 600 } },
  { id: 'love_f', at: { u: 810, v: 590 } },
  { id: 'mother', at: { u: 1370, v: 585 } },
  { id: 'father', at: { u: 1650, v: 600 } },
  { id: 'auntie', at: { u: 2030, v: 575 } },
  { id: 'tycoon', at: { u: 2490, v: 575 } },
  { id: 'friend', at: { u: 560, v: 860 } },
  { id: 'farmer', at: { u: 960, v: 830 } },
  { id: 'teacher', at: { u: 560, v: 1420 } },
  { id: 'love_m', at: { u: 780, v: 1565 } },
  { id: 'nurse', at: { u: 910, v: 1575 } },
  { id: 'reporter', at: { u: 1590, v: 1575 } },
  { id: 'headman', at: { u: 790, v: 2250 } },
  { id: 'officer', at: { u: 1420, v: 2250 } },
  { id: 'police', at: { u: 2440, v: 2250 } },
];

/** แปลงนาที่ลงมือเกี่ยวได้ และต้นไม้ที่เก็บผลได้ */
export const HARVEST_FIELD: Point = { u: 1180, v: 835 };
export const FRUIT_TREES: (Point & { kind: 'mango' | 'banana' })[] = [
  { u: 800, v: 340, kind: 'mango' },
  { u: 1230, v: 380, kind: 'banana' },
];
export const BUS_STOP: Point = { u: 90, v: 640 };

export interface Prop extends Point { key: string; radius: number }

/** เสาไฟแต่ละแนวเรียงตาม u สายไฟโยงระหว่างต้นที่ติดกัน */
export const POLE_LINES: Point[][] = [
  { v: 678, at: [440, 850, 1250, 1740, 2110, 2540] },
  { v: 1678, at: [330, 850, 1250, 1700, 2100, 2540] },
  { v: 2358, at: [330, 960, 1250, 1700, 2100, 2540] },
].map((line) => line.at.map((u) => ({ u, v: line.v })));

/** จุดปักเสาธงที่สร้างด้วยโค้ด สำหรับอาคารที่ภาพไม่มีเสา */
export const FLAG_POLES: Point[] = [
  { u: 1090, v: 1545 },
  { u: 1980, v: 2225 },
  { u: 2430, v: 2185 },
];

/** ของประกอบฉากและสัตว์  radius 0 = เดินผ่านได้ */
export const PROPS: Prop[] = [
  { key: 'bus_stop', u: 90, v: 600, radius: 40 },
  ...POLE_LINES.flat().map((p) => ({ key: 'pole', ...p, radius: 10 })),
  { key: 'speaker', u: 480, v: 610, radius: 10 },
  { key: 'spirit_house', u: 830, v: 480, radius: 24 },
  { key: 'cart', u: 890, v: 560, radius: 34 },
  { key: 'bench', u: 2500, v: 645, radius: 30 },
  { key: 'jar', u: 1290, v: 560, radius: 16 },
  { key: 'board', u: 520, v: 2250, radius: 24 },
  { key: 'haystack', u: 2450, v: 1590, radius: 34 },
  { key: 'dog', u: 1140, v: 610, radius: 0 },
  { key: 'cat', u: 2120, v: 560, radius: 0 },
  { key: 'rooster', u: 2380, v: 1580, radius: 0 },
  { key: 'hen', u: 2420, v: 1630, radius: 0 },
  { key: 'buffalo', u: 880, v: 1170, radius: 50 },
  { key: 'ducks', u: 2090, v: 1140, radius: 0 },
  { key: 'flower_bush', u: 450, v: 480, radius: 28 },
  { key: 'flower_bush', u: 1660, v: 420, radius: 28 },
  { key: 'flower_bush', u: 2080, v: 2120, radius: 28 },
  { key: 'coconut', u: 520, v: 150, radius: 14 },
  { key: 'coconut', u: 2100, v: 180, radius: 14 },
  { key: 'sugar_palm', u: 1180, v: 1200, radius: 14 },
  { key: 'sugar_palm', u: 420, v: 2050, radius: 14 },
  { key: 'bamboo', u: 2500, v: 300, radius: 40 },
  { key: 'bamboo', u: 220, v: 1050, radius: 40 },
  { key: 'bamboo', u: 250, v: 2200, radius: 40 },
  { key: 'rocks', u: 300, v: 920, radius: 34 },
  { key: 'tall_grass', u: 2550, v: 1150, radius: 0 },
  { key: 'tall_grass', u: 2110, v: 845, radius: 0 },
  { key: 'lotus', u: 2185, v: 915, radius: 0 },
  { key: 'lotus', u: 2465, v: 1055, radius: 0 },
];

export interface Tree extends Point { kind: 'mango' | 'banana'; scale: number }

function plantTrees(): Tree[] {
  const trees: Tree[] = [];
  const add = (u: number, v: number, kind: Tree['kind'], scale: number) => trees.push({ u, v, kind, scale });
  // แนวต้นไม้รอบขอบพื้นที่เดิน เว้นช่วงถนน
  const nearRoad = (v: number) => ROADS.some((r) => r.w === WIDTH && v > r.v - 70 && v < r.v + r.h + 100);
  for (let i = 0, u = 0; u <= WIDTH; i++, u += 150) {
    add(u, -10, i % 3 === 2 ? 'banana' : 'mango', 0.75 + ((i * 7) % 5) / 14);
    add(u + 60, HEIGHT + 30, i % 3 === 0 ? 'banana' : 'mango', 0.75 + ((i * 5) % 5) / 14);
    if (u > 100 && u < WIDTH - 100) add(u + 40, 130 + (u % 80), i % 2 ? 'banana' : 'mango', 0.8);
  }
  for (let i = 0, v = 100; v <= HEIGHT; i++, v += 150) {
    if (nearRoad(v)) continue;
    add(-10, v, i % 3 === 2 ? 'banana' : 'mango', 0.8);
    add(WIDTH + 20, v, i % 3 === 1 ? 'banana' : 'mango', 0.85);
  }
  return trees;
}

export const TREES = plantTrees();

const circles = [
  ...NPCS.map((n) => ({ ...n.at, radius: RADIUS })),
  ...PROPS.filter((p) => p.radius > 0),
  ...TREES.map((t) => ({ u: t.u, v: t.v, radius: RADIUS })),
  ...FRUIT_TREES.map((t) => ({ u: t.u, v: t.v, radius: RADIUS })),
  ...FLAG_POLES.map((p) => ({ ...p, radius: 8 })),
];
const boxes = [...BUILDINGS, STAIRS, { u0: POND.u, u: POND.u + POND.w, v0: POND.v, v: POND.v + POND.h }];

export function blocked(p: Point): boolean {
  if (p.u < 40 || p.v < 40 || p.u > WIDTH - 40 || p.v > HEIGHT - 40) return true;
  if (circles.some((c) => Math.hypot(p.u - c.u, p.v - c.v) < c.radius + RADIUS)) return true;
  return boxes.some((b) =>
    p.u > b.u0 - RADIUS && p.u < b.u + RADIUS && p.v > b.v0 - RADIUS && p.v < b.v + RADIUS);
}

/** ขยับทีละแกน จึงไถลไปตามผนังได้ */
export function walk(from: Point, du: number, dv: number): Point {
  let next = from;
  if (!blocked({ u: next.u + du, v: next.v })) next = { u: next.u + du, v: next.v };
  if (!blocked({ u: next.u, v: next.v + dv })) next = { u: next.u, v: next.v + dv };
  return next;
}

export const START: Point = { u: 180, v: 680 };

/** จุดกดเข้าอาคาร: บนทางเดิน พ้นแนวฐานอาคาร */
const doorSpot = (id: string, offset = 35) => {
  const b = building(id);
  return { u: b.entry.u, v: Math.max(b.entry.v, b.v) + offset };
};

export const SPOTS: { id: string; label: string; at: Point }[] = [
  { id: 'home', label: 'เข้าบ้าน', at: doorSpot('home') },
  { id: 'temple', label: 'เข้าวัด', at: doorSpot('temple', 20) },
  { id: 'sala', label: 'นั่งพักที่ศาลา', at: doorSpot('sala') },
  { id: 'coffee', label: 'นั่งร้านกาแฟ', at: doorSpot('coffee') },
  { id: 'stall', label: 'ดูแผงตลาดนัด', at: doorSpot('stall') },
  { id: 'barn', label: 'ดูยุ้งข้าว', at: doorSpot('barn') },
  { id: 'school', label: 'เข้าโรงเรียน', at: { u: building('school').u + 40, v: building('school').entry.v } },
  { id: 'clinic', label: 'เข้าอนามัย', at: doorSpot('clinic') },
  { id: 'police', label: 'แวะป้อมตำรวจ', at: doorSpot('police') },
  { id: 'sao', label: 'ติดต่อ อบต.', at: doorSpot('sao') },
  { id: 'district', label: 'ติดต่ออำเภอ', at: doorSpot('district') },
  { id: 'pao', label: 'ดูที่ทำการ อบจ.', at: doorSpot('pao') },
  { id: 'market', label: 'เข้าตลาด', at: doorSpot('market') },
  { id: 'fishing', label: 'ตกปลา', at: FISHING_AT },
  { id: 'harvest', label: 'ดูนาข้าว', at: HARVEST_FIELD },
  ...FRUIT_TREES.map((t) => ({
    id: `fruit_${t.kind}`, label: t.kind === 'mango' ? 'ดูต้นมะม่วง' : 'ดูกอกล้วย', at: { u: t.u, v: t.v + 55 },
  })),
  { id: 'bus', label: 'ท่ารถเข้าเมือง', at: BUS_STOP },
  ...NPCS.map((n) => ({ id: `npc_${n.id}`, label: 'คุย', at: n.at })),
];

/** จุดที่ใกล้ที่สุดในระยะกดได้ */
export function nearestSpot(p: Point) {
  let best: (typeof SPOTS)[number] | null = null;
  let distance = 90;
  for (const spot of SPOTS) {
    const d = Math.hypot(p.u - spot.at.u, p.v - spot.at.v);
    if (d < distance) [best, distance] = [spot, d];
  }
  return best;
}

/** คนที่จุด p อยู่หลังอาคาร b หรือไม่ */
export const behind = (p: Point, b: { u: number; v: number }) => p.u < b.u && p.v < b.v;

export const buildingDepth = (b: { u: number; v: number; a: number; b: number }) => b.u + b.v - (b.a + b.b) / 2;

/** ลำดับการซ้อนภาพของสิ่งที่ยืนจุด p: ใช้ u+v แล้วปรับเทียบกับอาคารที่ทับกันบนจอ */
export function depthOf(p: Point): number {
  const x = p.u - p.v;
  const overlapping = BUILDINGS.filter((b) => {
    const center = b.u - b.v;
    return x > center - b.a - 60 && x < center + b.b + 60;
  });
  let depth = p.u + p.v;
  for (const b of overlapping) if (!behind(p, b)) depth = Math.max(depth, buildingDepth(b) + 1);
  for (const b of overlapping) if (behind(p, b)) depth = Math.min(depth, buildingDepth(b) - 1);
  // เศษส่วนใช้จัดลำดับสิ่งที่ได้ค่าเท่ากัน
  return depth + (p.u + p.v) / 100000;
}
