// กติกาของเกม ไม่ผูกกับการวาดภาพ

export interface State {
  day: number;
  money: number;
  energy: number;
  happiness: number;
  /** ความสัมพันธ์กับป้าน้อย 0-100 */
  auntie: number;
  /** ยอดที่ติดป้าน้อยไว้ */
  debt: number;
  /** ความสัมพันธ์กับตัวละครอื่น 0-100 */
  bonds: Record<string, number>;
  /** ระดับบ้านของผู้เล่น 0-2 */
  house: number;
  /** สิ่งที่ทำแล้ววันนี้ */
  today: string[];
  /** ความทรงจำข้ามวัน เรียงจากเก่าไปใหม่ */
  memories: string[];
}

export type Effects = Partial<Record<'money' | 'energy' | 'happiness' | 'auntie' | 'debt', number>>;

export interface Choice {
  label: string;
  reply: string;
  effects?: Effects;
  /** ความสัมพันธ์ที่เปลี่ยน */
  bond?: { id: string; amount: number };
  /** ทำแล้วจะถูกจดว่าใช้สิทธิ์ของวันนี้ */
  daily?: string;
  memory?: string;
}

export interface Scene {
  speaker: string;
  portrait?: string;
  text: string;
  choices: Choice[];
}

export const LABELS: Record<keyof Effects, string> = {
  money: 'เงิน', energy: 'พลังงาน', happiness: 'ความสุข', auntie: 'ป้าน้อย', debt: 'หนี้',
};

export function newState(): State {
  return {
    day: 1, money: 200, energy: 100, happiness: 50, auntie: 20, debt: 0,
    bonds: {}, house: 0, today: [], memories: [],
  };
}

const clamp = (value: number) => Math.max(0, Math.min(100, value));

// ---------- ปฏิทิน: ปีละ 4 ฤดู ฤดูละ 7 วัน ----------
export const SEASONS = ['ฤดูร้อน', 'ต้นฝน', 'ปลายฝน', 'ฤดูหนาว'];
export const LAST_DAY = 84;
export const seasonOf = (day: number) => Math.floor((day - 1) / 7) % 4;
export const yearOf = (day: number) => Math.floor((day - 1) / 28) + 1;
export const ageOf = (day: number) => 21 + yearOf(day);

/** ภาพของพืชในวันนั้น */
export function stages(day: number) {
  const season = seasonOf(day);
  const dayOfSeason = ((day - 1) % 7) + 1;
  return {
    mango: ['tree_mango', 'tree_mango_bare', 'tree_mango_flower', 'tree_mango_green'][season],
    banana: ['tree_banana_young', 'tree_banana', 'tree_banana_ripe', 'tree_banana_young'][season],
    paddy: season < 3 ? ['paddy_plowed', 'paddy', 'paddy_green'][season]
      : dayOfSeason <= 4 ? 'paddy_ripe' : 'paddy_stubble',
  };
}

/** คืนเหตุผลที่เลือกไม่ได้ หรือ null */
export function blocker(state: State, choice: Choice): string | null {
  if (state.money + (choice.effects?.money ?? 0) < 0) return 'เงินไม่พอ';
  if (state.energy + (choice.effects?.energy ?? 0) < 0) return 'เหนื่อยเกินไป';
  return null;
}

export function apply(state: State, choice: Choice): State {
  if (blocker(state, choice)) return state;
  const effects = choice.effects ?? {};
  const { memory, bond } = choice;
  return {
    ...state,
    money: state.money + (effects.money ?? 0),
    debt: Math.max(0, state.debt + (effects.debt ?? 0)),
    energy: clamp(state.energy + (effects.energy ?? 0)),
    happiness: clamp(state.happiness + (effects.happiness ?? 0)),
    auntie: clamp(state.auntie + (effects.auntie ?? 0)),
    bonds: bond ? { ...state.bonds, [bond.id]: clamp((state.bonds[bond.id] ?? 0) + bond.amount) } : state.bonds,
    today: choice.daily ? [...state.today, choice.daily] : state.today,
    // ความทรงจำที่เกิดซ้ำจะย้ายไปเป็นเรื่องล่าสุด
    memories: memory ? [...state.memories.filter((m) => m !== memory), memory] : state.memories,
  };
}

// ---------- บ้าน ----------
export const HOUSES = [
  { art: 'house_lv0', name: 'บ้านสังกะสี', cost: 0 },
  { art: 'house_modern', name: 'บ้านสองชั้น', cost: 1500 },
  { art: 'house_lv3', name: 'บ้านในฝัน', cost: 5000 },
];

export function upgradeHouse(state: State): State {
  const next = HOUSES[state.house + 1];
  if (!next || state.money < next.cost) return state;
  return { ...state, money: state.money - next.cost, house: state.house + 1,
    happiness: clamp(state.happiness + 20) };
}

// ---------- ป้าน้อย ----------
const greetings: Record<string, string> = {
  merit: 'เห็นไปทำบุญที่วัดมาด้วย เด็กดีแบบนี้หายากนะ',
  helped: 'มาแล้วเหรอคนขยัน วันนี้ลังน้ำมาส่งอีกแล้วล่ะ',
  credit: 'คราวก่อนเซ็นไว้ คราวนี้ป้าขอเงินสดนะ',
  paid: 'จ่ายครบแล้วก็แล้วกันไป ป้าชอบคนรักษาคำพูด',
  met: 'สวัสดีจ้ะ วันนี้ว่างไหม',
};

export function auntieScene(state: State): Scene {
  const speaker = 'ป้าน้อย';
  const portrait = 'art/npc_auntie_stand_portrait.png';
  if (state.debt > 0) {
    // ติดหนี้อยู่: ป้าทวงก่อนคุยเรื่องอื่น
    const asked = state.today.includes('dunned');
    return {
      speaker, portrait,
      text: `ป้ายังจำได้นะ ที่ติดไว้ ${state.debt} บาทน่ะ สมุดป้าไม่เคยลืม`,
      choices: [
        { label: `จ่ายคืน ${state.debt} บาท`, reply: 'ดีมาก คนตรงแบบนี้ป้าชอบ',
          effects: { money: -state.debt, debt: -state.debt, auntie: 8 }, memory: 'paid' },
        asked
          ? { label: 'ไว้ก่อนนะป้า', reply: 'จ้ะ อย่านานนักล่ะ' }
          : { label: 'ขอผัดไปก่อน', reply: 'ผัดอีกแล้ว... ป้าเริ่มจะเล่าให้คนทั้งซอยฟังละนะ',
            effects: { auntie: -6, happiness: -3 }, daily: 'dunned' },
        // ไม่มีเงินก็ยังมีทางใช้หนี้
        ...(state.today.includes('auntie') ? [] : [{
          label: 'ยกลังน้ำใช้หนี้', reply: 'ได้ ๆ ป้าหักให้จากบัญชี',
          effects: { energy: -35, debt: -Math.min(state.debt, 120), auntie: 5 },
          daily: 'auntie', memory: 'helped',
        }]),
      ],
    };
  }
  if (state.today.includes('auntie')) {
    return {
      speaker, portrait, text: 'วันนี้คุยกันไปแล้ว ไปพักบ้างเถอะ',
      choices: [{ label: 'ครับป้า', reply: 'จ้า แวะมาใหม่นะ' }],
    };
  }
  const latest = state.memories.at(-1);
  return {
    speaker, portrait,
    text: (latest && greetings[latest]) || 'อ้าว หน้าใหม่นี่ หนีกรุงเทพฯ มาล่ะสิ ร้านป้ากำลังยุ่งเลย',
    choices: [
      { label: 'ช่วยยกลังน้ำ', reply: 'ขอบใจมากลูก เอาค่าแรงไป',
        effects: { energy: -35, money: 120, auntie: 10 }, daily: 'auntie', memory: 'helped' },
      { label: 'ซื้อน้ำอัดลมเย็น ๆ', reply: 'ยี่สิบบาทจ้ะ ชื่นใจเลยใช่ไหม',
        effects: { money: -20, energy: 10, happiness: 6, auntie: 3 }, daily: 'auntie', memory: 'met' },
      { label: 'หยิบขนมแล้วขอ "เซ็นไว้ก่อน"', reply: 'เอ้า... เซ็นก็เซ็น ป้าจดไว้แล้วนะ',
        effects: { happiness: 8, auntie: -5, debt: 60 }, daily: 'auntie', memory: 'credit' },
      { label: 'ไว้ก่อนนะป้า', reply: 'จ้า แวะมาใหม่นะ' },
    ],
  };
}

export function templeScene(state: State): Scene {
  const speaker = 'วัดบ้านดอน';
  if (state.today.includes('temple')) {
    return { speaker, text: 'วันนี้ทำบุญแล้ว ใจสงบดี', choices: [{ label: 'กลับ', reply: 'สาธุ' }] };
  }
  return {
    speaker, text: 'เสียงตามสายกำลังประกาศบุญกฐิน',
    choices: [
      { label: 'หยอดตู้บริจาค', reply: 'อิ่มใจอย่างบอกไม่ถูก',
        effects: { money: -50, happiness: 12 }, daily: 'temple', memory: 'merit' },
      { label: 'กวาดลานวัด', reply: 'เหงื่อออก แต่หลวงตายิ้มให้',
        effects: { energy: -20, happiness: 8 }, daily: 'temple', memory: 'merit' },
      { label: 'ยังก่อน', reply: 'ไว้วันหลัง' },
    ],
  };
}

/** เหตุการณ์ที่เกิดตอนเช้าของบางวัน พร้อมผลต่อค่าสถานะ */
export function morningEvent(day: number) {
  const inYear = ((day - 1) % 28) + 1;
  if (inYear === 11) {
    return { image: 'flood', title: 'น้ำท่วมซอย', effects: { energy: -25, happiness: -4 } as Effects,
      text: 'ฝนตกทั้งคืน คุณออกไปช่วยชาวบ้านแบกกระสอบทรายแต่เช้า' };
  }
  if (inYear === 24) {
    return { image: 'festival', title: 'งานวัดประจำปี', effects: { happiness: 20 } as Effects,
      text: 'ไฟประดับสว่างทั้งวัด คุณเดินกินจนพุงกางแบบที่ในเมืองหาไม่ได้' };
  }
  return null;
}

export function sleep(state: State): State {
  const next = { ...state, day: state.day + 1, energy: 100,
    happiness: clamp(state.happiness - 3 + state.house * 2), today: [] };
  const event = morningEvent(next.day);
  return event ? apply(next, { label: '', reply: '', effects: event.effects }) : next;
}

/** อ่านเซฟ คืน null ถ้าข้อมูลเสียหรือไม่ครบ */
export function parseSave(raw: string | null): State | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    const valid = Object.entries(newState()).every(([key, value]) =>
      Array.isArray(value) ? Array.isArray(data?.[key])
        : typeof data?.[key] === typeof value && data[key] !== null);
    return valid ? (data as State) : null;
  } catch {
    return null;
  }
}
