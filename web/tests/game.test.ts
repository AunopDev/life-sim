import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apply, auntieScene, newState, parseSave, sleep, templeScene } from '../src/logic.ts';
import { AUNTIE, RADIUS, SPOTS, START, blocked, nearestSpot, type Point } from '../src/world.ts';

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
  assert.deepEqual([...reached].sort(), SPOTS.map((s) => s.id).sort());
  assert.ok(blocked({ u: AUNTIE.u + RADIUS, v: AUNTIE.v }));
});

test('ป้าจำหนี้ได้ ทวงจนกว่าจะจ่าย', () => {
  let state = apply(newState(), auntieScene(newState()).choices[2]);
  assert.equal(state.debt, 60);
  state = sleep(state);
  assert.match(auntieScene(state).text, /60/);
  state = apply(state, auntieScene(state).choices[0]);
  assert.equal(state.debt, 0);
  assert.equal(state.money, 140);
  assert.equal(state.memories.at(-1), 'paid');
});

test('ไม่มีเงินยังใช้หนี้ด้วยแรงได้', () => {
  let state = { ...newState(), money: 0, debt: 60 };
  const work = auntieScene(state).choices[2];
  state = apply(state, work);
  assert.equal(state.debt, 0);
  assert.equal(state.money, 0);
});

test('คำทักเปลี่ยนตามเรื่องล่าสุด', () => {
  let state = apply(newState(), auntieScene(newState()).choices[0]);
  state = sleep(state);
  assert.match(auntieScene(state).text, /ขยัน/);
  state = apply(state, templeScene(state).choices[1]);
  assert.match(auntieScene(state).text, /ทำบุญ/);
});

test('เลือกสิ่งที่จ่ายไม่ไหวไม่ได้ และกิจกรรมจำกัดวันละครั้ง', () => {
  const poor = { ...newState(), money: 0 };
  assert.equal(apply(poor, templeScene(poor).choices[0]), poor);
  const after = apply(newState(), templeScene(newState()).choices[0]);
  assert.equal(templeScene(after).choices.length, 1);
});

test('เซฟเสียถูกปฏิเสธ', () => {
  assert.equal(parseSave('{bad'), null);
  assert.equal(parseSave('{"day":1}'), null);
  assert.deepEqual(parseSave(JSON.stringify(newState())), newState());
});
