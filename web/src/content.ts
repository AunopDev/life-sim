// บทสนทนาและกิจกรรมของสถานที่ แก้ไฟล์นี้เพื่อเพิ่มเนื้อหา
import { auntieScene, seasonOf, stages, templeScene, type Choice, type Scene, type State } from './logic.ts';

interface Person {
  name: string;
  first: string;
  again: string;
  /** ทางเลือกเฉพาะตัว */
  special: Omit<Choice, 'daily' | 'bond'> & { bond: number };
}

export const PEOPLE: Record<string, Person> = {
  mother: { name: 'แม่', first: 'ผอมลงนะลูก ในเมืองไม่มีข้าวกินหรือไง กลับมาก็ดีแล้ว', again: 'กินข้าวหรือยังลูก',
    special: { label: 'กินข้าวฝีมือแม่', reply: 'กินเยอะ ๆ นะ', effects: { energy: 25, happiness: 8 }, bond: 6 } },
  father: { name: 'พ่อ', first: 'ทิ้งงานเมืองมาแล้วรึ ที่นาเรารอคนช่วยอยู่', again: 'ว่างก็มาจับจอบบ้าง',
    special: { label: 'ช่วยพ่อซ่อมคันนา', reply: 'เออ ใช้ได้นี่ เอาค่าขนมไป', effects: { energy: -30, money: 90 }, bond: 10 } },
  friend: { name: 'ไอ้ต้อม (วินมอเตอร์ไซค์)', first: 'เฮ้ย! เพื่อนยาก นึกว่าลืมกันไปแล้ว', again: 'ไปไหนวะ ซ้อนไหม',
    special: { label: 'ซ้อนรถกินลมรอบหมู่บ้าน', reply: 'ลมเย็นกว่าแอร์ออฟฟิศเยอะ', effects: { money: -20, happiness: 14 }, bond: 8 } },
  love_f: { name: 'มะปราง (รถเข็นกาแฟ)', first: 'ลูกค้าหน้าใหม่ รับอะไรดีคะ', again: 'มาอีกแล้ว ติดใจกาแฟหรือติดใจอะไรคะ',
    special: { label: 'อุดหนุนกาแฟเย็น', reply: 'แถมคุกกี้ให้ชิ้นนึงค่ะ', effects: { money: -35, energy: 20 }, bond: 9 } },
  love_m: { name: 'พี่ภูมิ (ผู้ช่วยสัตวแพทย์)', first: 'สวัสดีครับ ระวังหมาวัดนะ มันชอบคนใหม่', again: 'วันนี้ว่างช่วยจับไก่ไหมครับ',
    special: { label: 'ช่วยฉีดวัคซีนหมาในซอย', reply: 'ขอบคุณครับ มือเบาดีนะ', effects: { energy: -20, happiness: 12 }, bond: 10 } },
  monk: { name: 'หลวงตา', first: 'หนีทุกข์มาจากเมืองล่ะสิ ที่นี่ก็มีทุกข์ แต่มันเดินช้ากว่า', again: 'ใจนิ่งขึ้นบ้างไหมโยม',
    special: { label: 'นั่งฟังธรรมครู่หนึ่ง', reply: 'หายใจเข้าก็รู้ หายใจออกก็รู้', effects: { energy: -5, happiness: 10 }, bond: 7 } },
  farmer: { name: 'ลุงมั่น', first: 'จับเคียวเป็นไหมไอ้หนุ่ม', again: 'ข้าวมันไม่รอใครนะ',
    special: { label: 'เรียนวิชาทำนา', reply: 'ดูน้ำ ดูฟ้า แล้วก็ดูราคาข้าว', effects: { energy: -15, happiness: 5 }, bond: 9 } },
  teacher: { name: 'ครูแววดาว', first: 'เด็ก ๆ อยากรู้ว่าตึกในเมืองสูงแค่ไหนค่ะ', again: 'วันนี้ว่างมาเล่าเรื่องให้เด็กฟังไหมคะ',
    special: { label: 'เล่านิทานให้เด็กฟัง', reply: 'เด็กชอบมากเลยค่ะ', effects: { energy: -20, happiness: 12 }, bond: 9 } },
  officer: { name: 'ปลัดวิชัย', first: 'ติดต่อเรื่องอะไรครับ เอกสารครบไหม', again: 'ขาดสำเนาอีกหนึ่งชุดครับ',
    special: { label: 'ช่วยจัดแฟ้มเอกสาร', reply: 'ดี คนรุ่นใหม่ใช้เป็น', effects: { energy: -25, money: 80 }, bond: 8 } },
  headman: { name: 'กำนันเฮง', first: 'คนหนุ่มจบจากเมืองเรอะ สนใจงานการเมืองไหมล่ะ', again: 'คิดเรื่องมาช่วยงานฉันหรือยัง',
    special: { label: 'ฟังกำนันคุยโว', reply: 'อำนาจน่ะ ใช้เป็นก็หอมหวาน', effects: { energy: -10, happiness: -2 }, bond: 10 } },
  tycoon: { name: 'เสี่ยกิต', first: 'ที่ดินบ้านคุณสวยนะ จะขายเมื่อไรบอกผม', again: 'คนฉลาดอย่างเราคุยกันรู้เรื่องอยู่แล้ว',
    special: { label: 'รับเลี้ยงข้าวเสี่ย', reply: 'ของฟรีมีที่ไหน จำไว้ก็พอ', effects: { energy: 20, happiness: 4 }, bond: 8 } },
  nurse: { name: 'พยาบาลฝน', first: 'ย้ายมาใหม่ใช่ไหมคะ อย่าลืมลงทะเบียนสุขภาพนะ', again: 'พักผ่อนพอไหมคะ',
    special: { label: 'ตรวจสุขภาพ', reply: 'ความดันดีค่ะ แต่ดื่มน้ำเยอะ ๆ', effects: { energy: 10, happiness: 3 }, bond: 6 } },
  police: { name: 'ดาบสมศรี', first: 'คนแปลกหน้า... อ๋อ ลูกบ้านเรานี่เอง', again: 'เหตุการณ์ปกติ กาแฟก็ปกติ',
    special: { label: 'เลี้ยงโอเลี้ยง', reply: 'น้ำใจรับไว้ แต่ไม่ช่วยเรื่องใบสั่งนะ', effects: { money: -25, happiness: 4 }, bond: 10 } },
  reporter: { name: 'นักข่าวมะลิ', first: 'ขอสัมภาษณ์หน่อยค่ะ ทำไมคนเมืองถึงย้ายมาบ้านนอก', again: 'มีข่าวอะไรเด็ด ๆ ไหมคะ',
    special: { label: 'ให้สัมภาษณ์', reply: 'พาดหัวว่า "หนุ่มออฟฟิศทิ้งเงินเดือนมาเลี้ยงเป็ด" ดีไหมคะ', effects: { energy: -10, happiness: 6 }, bond: 7 } },
};

export function personScene(state: State, id: string): Scene {
  if (id === 'auntie') return auntieScene(state);
  const person = PEOPLE[id];
  const portrait = `art/npc_${id}_portrait.png`;
  const bond = state.bonds[id] ?? 0;
  const speaker = `${person.name}  ❤ ${bond}`;
  const daily = `npc:${id}`;
  if (state.today.includes(daily)) {
    return { speaker, portrait, text: 'ไว้พรุ่งนี้ค่อยคุยกันต่อนะ', choices: [{ label: 'ครับ', reply: 'โชคดี' }] };
  }
  return {
    speaker, portrait,
    text: bond === 0 ? person.first : person.again,
    choices: [
      { ...person.special, daily, bond: { id, amount: person.special.bond } },
      { label: 'คุยเรื่องทั่วไป', reply: 'คุยกันเพลินจนลืมเวลา', effects: { energy: -5, happiness: 4 }, daily, bond: { id, amount: 4 } },
      { label: 'ขอตัวก่อน', reply: 'ได้ ๆ' },
    ],
  };
}

const bye: Choice = { label: 'กลับ', reply: 'ไว้วันหลัง' };

/** กิจกรรมวันละครั้ง */
function activity(state: State, id: string, speaker: string, text: string, choices: Choice[]): Scene {
  if (state.today.includes(id)) {
    return { speaker, text: 'วันนี้ทำไปแล้ว พรุ่งนี้ค่อยมาใหม่', choices: [bye] };
  }
  return { speaker, text, choices: [...choices.map((c) => ({ ...c, daily: id })), bye] };
}

const info = (speaker: string, text: string): Scene => ({ speaker, text, choices: [bye] });

export function placeScene(state: State, id: string): Scene {
  const plants = stages(state.day);
  switch (id) {
    case 'temple': return templeScene(state);
    case 'sala': return activity(state, id, 'ศาลาริมทาง', 'ลมพัดเย็น มีป้ายข่าวหมู่บ้านติดอยู่', [
      { label: 'นั่งพักรับลม', reply: 'ไม่มีเสียงแตรรถเลยสักคัน', effects: { energy: 12, happiness: 5 } }]);
    case 'coffee': return activity(state, id, 'สภากาแฟ', 'ลุง ๆ กำลังถกการเมืองระดับโลกจากโต๊ะหินอ่อน', [
      { label: 'สั่งโอเลี้ยงแล้วนั่งฟัง', reply: 'ได้ความรู้ครึ่งหนึ่ง ข่าวลืออีกครึ่ง', effects: { money: -25, energy: 15, happiness: 6 } }]);
    case 'stall': return activity(state, id, 'แผงตลาดนัด', 'กลิ่นหมูปิ้งลอยมาแต่ไกล', [
      { label: 'ซื้อกับข้าวกิน', reply: 'อิ่มอร่อยในราคาที่ในเมืองหาไม่ได้', effects: { money: -50, energy: 25 } },
      { label: 'ช่วยขายของ', reply: 'เรียกลูกค้าเก่งนี่', effects: { energy: -20, money: 70 } }]);
    case 'market': return activity(state, id, 'ตลาดสด', 'แม่ค้ากำลังหาคนช่วยยกของ', [
      { label: 'รับจ้างยกของ', reply: 'เหนื่อยแต่ได้เงินสด', effects: { energy: -35, money: 130 } }]);
    case 'school': return activity(state, id, 'โรงเรียน', 'ครูขาดคนช่วยดูแลเด็ก', [
      { label: 'อาสาสอนการบ้าน', reply: 'เด็ก ๆ ยกมือไหว้พร้อมกัน', effects: { energy: -25, money: 60, happiness: 10 } }]);
    case 'clinic': return activity(state, id, 'อนามัย', 'เงียบสงบ มีเตียงว่าง', [
      { label: 'ฉีดวิตามินและพัก', reply: 'สดชื่นขึ้นมาก', effects: { money: -80, energy: 50 } }]);
    case 'fruit_mango':
      if (plants.mango !== 'tree_mango') return info('ต้นมะม่วง', 'ยังไม่มีผลสุกให้เก็บ รอถึงฤดูร้อน');
      return activity(state, id, 'ต้นมะม่วง', 'ผลสุกเหลืองเต็มต้น', [
        { label: 'สอยมะม่วงไปขาย', reply: 'ได้มาเต็มเข่ง', effects: { energy: -15, money: 90 } }]);
    case 'fruit_banana':
      if (plants.banana !== 'tree_banana_ripe') return info('กอกล้วย', 'กล้วยยังไม่สุก รอช่วงปลายฝน');
      return activity(state, id, 'กอกล้วย', 'เครือกล้วยสุกเหลืองอร่าม', [
        { label: 'ตัดกล้วยไปขาย', reply: 'แม่ค้ารับซื้อหมดเครือ', effects: { energy: -15, money: 75 } }]);
    case 'harvest':
      if (plants.paddy !== 'paddy_ripe') {
        const now = ['นาไถรอฝน', 'ข้าวเพิ่งดำ', 'ข้าวกำลังแตกกอเขียว', 'เก็บเกี่ยวเสร็จแล้ว เหลือแต่ตอข้าว'];
        return info('ทุ่งนา', `${now[seasonOf(state.day)]} ข้าวจะสุกช่วงต้นฤดูหนาว`);
      }
      return activity(state, id, 'ทุ่งนา', 'ข้าวสุกทองเต็มทุ่ง ชาวบ้านลงแขกกันคึกคัก', [
        { label: 'ลงแขกเกี่ยวข้าว', reply: 'หลังแทบหัก แต่ข้าวเต็มยุ้ง',
          effects: { energy: -60, money: 450, happiness: 10 }, memory: 'harvest' }]);
    case 'barn': return info('ยุ้งข้าว', 'กลิ่นข้าวเปลือกแห้ง ๆ มีรถไถเดินตามจอดอยู่');
    case 'police': return info('ป้อมตำรวจ', 'ป้ายเขียนด้วยลายมือว่า "พักเที่ยง" ตอนนี้บ่ายสาม');
    case 'sao': return info('ที่ทำการ อบต.', 'เส้นทางอาชีพข้าราชการและการเมืองจะเปิดในขั้นต่อไป');
    case 'district': return info('ที่ว่าการอำเภอ', 'คิวที่ 47 ตอนนี้เรียกถึงคิวที่ 3');
    case 'pao': return info('อบจ.', 'ตึกใหม่เอี่ยม ถนนหน้าตึกก็ยังใหม่กว่าในหมู่บ้าน');
    default: return info('ที่นี่', 'ยังไม่มีอะไรให้ทำ');
  }
}

const CATCHES = [
  { text: 'ปลาไม่กินเบ็ด ได้แต่ความสงบกลับมา', money: 0, happiness: 6 },
  { text: 'ได้ปลานิลตัวเล็ก ขายได้ 40 บาท', money: 40, happiness: 8 },
  { text: 'ได้ปลาช่อนตัวงาม ขายได้ 110 บาท', money: 110, happiness: 12 },
];

/** ผลการตกปลา roll อยู่ในช่วง 0-1 */
export function fishingResult(roll: number) {
  return CATCHES[roll < 0.35 ? 0 : roll < 0.8 ? 1 : 2];
}
