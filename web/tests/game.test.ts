import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { PEOPLE, fishingResult, personScene, placeScene } from '../src/content.ts';
import {
  HOUSES, apply, auntieScene, morningEvent, newState, parseSave, sleep, stages, templeScene, upgradeHouse,
} from '../src/logic.ts';
import {
  BUILDINGS, FIELDS, NPCS, PATHS, POLE_LINES, POND, PROPS, ROADS, SPOTS, START, blocked, nearestSpot, type Point,
} from '../src/world.ts';

const art = (name: string) => existsSync(new URL(`../public/art/${name}`, import.meta.url));

test('ทุกจุดโต้ตอบเดินไปถึงได้จากจุดเริ่ม', () => {
  const step = 10;
  const seen = new Set<string>();
  const reached = new Set<string>();
  const queue: Point[] = [START];
  assert.ok(!blocked(START));
  while (queue.length) {
    const p = queue.pop()!;
    const spot = nearestSpot(p);
    if (spot) reached.add(spot.id);
    for (const [du, dv] of [[step, 0], [-step, 0], [0, step], [0, -step]]) {
      const next = { u: p.u + du, v: p.v + dv };
      const key = `${next.u},${next.v}`;
      if (!seen.has(key) && !blocked(next)) {
        seen.add(key);
        queue.push(next);
      }
    }
  }
  assert.deepEqual(SPOTS.map((s) => s.id).filter((id) => !reached.has(id)), []);
});

test('อาคาร นา และบ่อไม่ทับกัน', () => {
  const boxes = [
    ...BUILDINGS.map((b) => ({ id: b.id, u0: b.u0, u1: b.u, v0: b.v0, v1: b.v })),
    ...[...FIELDS, POND].map((f, i) => ({ id: `พื้น${i}`, u0: f.u, u1: f.u + f.w, v0: f.v, v1: f.v + f.h })),
  ];
  const clashes = boxes.flatMap((a, i) => boxes.slice(i + 1)
    .filter((b) => a.u0 < b.u1 && b.u0 < a.u1 && a.v0 < b.v1 && b.v0 < a.v1)
    .map((b) => `${a.id}+${b.id}`));
  assert.deepEqual(clashes, []);
});

test('ตัวละครทุกตัวมีบทและภาพ', () => {
  for (const { id } of NPCS) {
    const scene = personScene(newState(), id);
    assert.ok(scene.choices.length > 0, id);
    assert.ok(art(scene.portrait!.replace('art/', '')), scene.portrait);
    if (id !== 'auntie') assert.ok(PEOPLE[id], id);
  }
});

test('ความสนิทเพิ่มและคุยได้วันละครั้ง', () => {
  let state = apply(newState(), personScene(newState(), 'mother').choices[0]);
  assert.equal(state.bonds.mother, 6);
  assert.equal(personScene(state, 'mother').choices.length, 1);
  state = sleep(state);
  assert.equal(personScene(state, 'mother').text, PEOPLE.mother.again);
});

test('ทุกจุดมีเนื้อหา', () => {
  const special = ['home', 'fishing', 'bus'];
  for (const spot of SPOTS) {
    if (special.includes(spot.id) || spot.id.startsWith('npc_')) continue;
    assert.notEqual(placeScene(newState(), spot.id).speaker, 'ที่นี่', spot.id);
  }
});

test('พืชเปลี่ยนตามฤดู และเก็บได้เฉพาะตอนสุก', () => {
  assert.equal(stages(1).mango, 'tree_mango');
  assert.equal(stages(15).banana, 'tree_banana_ripe');
  assert.equal(stages(22).paddy, 'paddy_ripe');
  assert.equal(stages(26).paddy, 'paddy_stubble');
  assert.equal(stages(29).paddy, 'paddy_plowed');
  for (let day = 1; day <= 28; day++) {
    const now = stages(day);
    assert.ok([now.mango, now.banana, `tex_${now.paddy}`].every((k) => art(`${k}.png`)), `วัน ${day}`);
  }
  assert.equal(placeScene({ ...newState(), day: 22 }, 'harvest').choices.length, 2);
  assert.equal(placeScene(newState(), 'harvest').choices.length, 1);
});

test('อัปเกรดบ้านต้องมีเงินพอ และหยุดที่ขั้นสูงสุด', () => {
  assert.equal(upgradeHouse(newState()).house, 0);
  let state = { ...newState(), money: 100000 };
  for (let i = 0; i < 5; i++) state = upgradeHouse(state);
  assert.equal(state.house, HOUSES.length - 1);
  assert.ok(HOUSES.every((h) => art(`${h.art}.png`)));
});

test('เหตุการณ์ตอนเช้ามีภาพประกอบ', () => {
  const events = Array.from({ length: 28 }, (_, i) => morningEvent(i + 1)).filter((e) => e !== null);
  assert.equal(events.length, 2);
  assert.ok(events.every((e) => art(`scene_${e.image}.jpg`)));
  assert.ok(fishingResult(0).money === 0 && fishingResult(0.99).money > 0);
});

test('ป้าจำหนี้ได้ ทวงจนกว่าจะจ่าย', () => {
  let state = apply(newState(), auntieScene(newState()).choices[2]);
  assert.equal(state.debt, 60);
  state = sleep(state);
  assert.match(auntieScene(state).text, /60/);
  state = apply(state, auntieScene(state).choices[0]);
  assert.equal(state.debt, 0);
  assert.equal(state.money, 140);
});

test('ไม่มีเงินยังใช้หนี้ด้วยแรงได้', () => {
  let state = { ...newState(), money: 0, debt: 60 };
  state = apply(state, auntieScene(state).choices[2]);
  assert.equal(state.debt, 0);
});

test('คำทักเปลี่ยนตามเรื่องล่าสุด และจ่ายไม่ไหวเลือกไม่ได้', () => {
  let state = sleep(apply(newState(), auntieScene(newState()).choices[0]));
  assert.match(auntieScene(state).text, /ขยัน/);
  state = apply(state, templeScene(state).choices[1]);
  assert.match(auntieScene(state).text, /ทำบุญ/);
  const poor = { ...newState(), money: 0 };
  assert.equal(apply(poor, templeScene(poor).choices[0]), poor);
});

test('เซฟเสียถูกปฏิเสธ', () => {
  assert.equal(parseSave('{bad'), null);
  assert.equal(parseSave('{"day":1}'), null);
  assert.equal(parseSave(JSON.stringify({ ...newState(), bonds: null })), null);
  assert.deepEqual(parseSave(JSON.stringify(newState())), newState());
});

test('ทางเดินทุกเส้นเริ่มที่ประตูและต่อถึงถนน', () => {
  PATHS.forEach((path, i) => {
    const b = BUILDINGS[i];
    const { u, v } = b.entry;
    assert.ok(u >= path.u && u <= path.u + path.w && v >= path.v && v <= path.v + path.h, `${b.id} ประตู`);
    assert.ok(ROADS.some((r) => path.u < r.u + r.w && r.u < path.u + path.w
      && path.v < r.v + r.h && r.v < path.v + path.h), `${b.id} ถนน`);
    // ประตูต้องอยู่แถวหน้าอาคาร ไม่ลอยไกลออกไป
    assert.ok(u > b.u0 - 20 && u < b.u + 60 && v > b.v0 && v < b.v + 100, `${b.id} ตำแหน่ง ${u},${v}`);
  });
});

test('ของประกอบไม่ขวางทางเดิน', () => {
  const inTheWay = PROPS.filter((p) => p.radius > 0 && PATHS.some((path) =>
    p.u > path.u - p.radius && p.u < path.u + path.w + p.radius && p.v > path.v && p.v < path.v + path.h))
    .map((p) => `${p.key}@${p.u},${p.v}`);
  assert.deepEqual(inTheWay, []);
});

test('ของประกอบไม่จมในอาคารหรือบ่อ และเสาไฟเรียงจากซ้ายไปขวา', () => {
  const inside = PROPS.filter((p) => p.radius > 0 && BUILDINGS.some((b) =>
    p.u > b.u0 && p.u < b.u && p.v > b.v0 && p.v < b.v)).map((p) => `${p.key}@${p.u},${p.v}`);
  assert.deepEqual(inside, []);
  for (const line of POLE_LINES) assert.ok(line.every((p, i) => !i || p.u > line[i - 1].u));
});
