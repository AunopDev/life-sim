// เรขาคณิตของแผนที่มุมเอียง
// พิกัดพื้น (u, v)  แปลงเป็นจอด้วย  x = u - v,  y = (u + v) / 2
import meta from './art-meta.json' with { type: 'json' };

export const SIZE = 1400;
export const RADIUS = 16;

export interface Point { u: number; v: number }
export type BuildingId = keyof typeof meta.buildings;

export const toScreen = ({ u, v }: Point) => ({ x: u - v, y: (u + v) / 2 });
/** แปลงระยะบนจอกลับเป็นระยะบนพื้น */
export const toGround = (x: number, y: number): Point => ({ u: y + x / 2, v: y - x / 2 });

// ทางเข้าของทุกอาคารในภาพหันไปทางแกน +v จึงวางอาคารเรียงริมถนนด้านเดียวกัน
const FRONT = 520;
export const ROAD = { v: 660, width: 100 };

/** (u, v) คือมุมล่างสุดของฐานอาคาร  door คือระยะจากมุมนั้นไปกลางทางเดินหน้าประตู */
const placements: { id: BuildingId; u: number; v: number; door: number; label: string }[] = [
  { id: 'temple', u: 400, v: FRONT, door: -155, label: 'วัดบ้านดอน' },
  { id: 'house_modern', u: 820, v: FRONT, door: -65, label: 'บ้านของคุณ' },
  { id: 'shop_grocery', u: 1220, v: FRONT, door: -125, label: 'ร้านป้าน้อย' },
];

export const BUILDINGS = placements.map((p) => {
  const art = meta.buildings[p.id];
  return { ...p, ...art, u0: p.u - art.a, v0: p.v - art.b };
});

/** ทางเดินจากหน้าประตูลงถนน */
export const PATHS = BUILDINGS.map((b) => ({
  u: b.u + b.door - 35, v: b.v - 5, w: 70, h: ROAD.v - b.v + 10,
}));

const [temple, house, shop] = BUILDINGS;
/** บันไดวัดยื่นออกมานอกฐานอาคาร */
const STAIRS = { u0: temple.u - 215, u: temple.u - 100, v0: temple.v, v: temple.v + 50 };

export const AUNTIE: Point = { u: shop.u - 215, v: shop.v + 55 };
export const START: Point = { u: house.u + house.door, v: ROAD.v - 40 };
export const SPOTS = [
  { id: 'auntie', label: 'คุยกับป้าน้อย', at: AUNTIE },
  { id: 'home', label: 'เข้าบ้าน', at: { u: house.u + house.door, v: house.v + 30 } },
  { id: 'temple', label: 'เข้าวัด', at: { u: temple.u + temple.door, v: STAIRS.v + 30 } },
] as const;

export interface Tree extends Point { kind: 'tree_mango' | 'tree_banana'; scale: number }

function plantTrees(): Tree[] {
  const trees: Tree[] = [];
  const add = (u: number, v: number, kind: Tree['kind'], scale = 1) => trees.push({ u, v, kind, scale });
  // แนวต้นไม้รอบขอบพื้นที่เดิน สลับชนิดและขนาด
  for (let i = 0, along = 0; along <= SIZE; i++, along += 135) {
    const scale = 0.75 + ((i * 7) % 5) / 14;
    const kind = i % 3 === 2 ? 'tree_banana' : 'tree_mango';
    for (const [u, v] of [[along, -10], [-10, along], [along, SIZE + 20], [SIZE + 20, along]]) {
      if (v > ROAD.v - 60 && v < ROAD.v + ROAD.width + 90) continue;
      add(u, v, kind, scale);
    }
  }
  // สวนหลังบ้าน
  for (let i = 0, u = 90; u < SIZE; i++, u += 190) add(u, 150 + (u % 70), i % 2 ? 'tree_banana' : 'tree_mango', 0.85);
  // ระหว่างอาคาร
  add(485, 420, 'tree_banana', 0.9);
  add(930, 390, 'tree_mango', 0.8);
  return trees;
}

export const TREES = plantTrees();

export function blocked(p: Point): boolean {
  if (p.u < 40 || p.v < 40 || p.u > SIZE - 40 || p.v > SIZE - 40) return true;
  if (Math.hypot(p.u - AUNTIE.u, p.v - AUNTIE.v) < RADIUS * 2) return true;
  if (TREES.some((t) => Math.hypot(p.u - t.u, p.v - t.v) < RADIUS * 2)) return true;
  return [...BUILDINGS, STAIRS].some((b) =>
    p.u > b.u0 - RADIUS && p.u < b.u + RADIUS && p.v > b.v0 - RADIUS && p.v < b.v + RADIUS);
}

/** ขยับทีละแกน จึงไถลไปตามผนังได้ */
export function walk(from: Point, du: number, dv: number): Point {
  let next = from;
  if (!blocked({ u: next.u + du, v: next.v })) next = { u: next.u + du, v: next.v };
  if (!blocked({ u: next.u, v: next.v + dv })) next = { u: next.u, v: next.v + dv };
  return next;
}

export function nearestSpot(p: Point) {
  return SPOTS.find((s) => Math.hypot(p.u - s.at.u, p.v - s.at.v) < 90) ?? null;
}

const ordered = [...BUILDINGS].sort((a, b) => a.u + a.v - (b.u + b.v));
export const buildingDepth = (id: BuildingId) => 10 + ordered.findIndex((b) => b.id === id) * 10;

/** คนที่จุด p อยู่หลังอาคาร b หรือไม่ */
export const behind = (p: Point, b: { u: number; v: number }) => p.u < b.u && p.v < b.v;

/** ลำดับการซ้อนภาพของคนที่ยืนจุด p เทียบกับอาคาร */
export function depthOf(p: Point): number {
  let depth = 5;
  for (const b of ordered) {
    if (!behind(p, b)) depth = Math.max(depth, buildingDepth(b.id) + 5);
  }
  // เศษส่วนใช้จัดลำดับคนด้วยกันเอง
  return depth + (p.u + p.v) / (SIZE * 4);
}
