// หน้าต่างข้อความและแถบสถานะ ใช้ HTML เพื่อให้ภาษาไทยคมและรองรับมือถือ
import { LABELS, blocker, type Choice, type Effects, type Scene, type State } from './logic.ts';

const byId = (id: string) => document.getElementById(id)!;

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

const effectText = (effects: Effects = {}) =>
  Object.entries(effects)
    .map(([key, value]) => `${LABELS[key as keyof Effects]} ${value > 0 ? '+' : ''}${value}`)
    .join('  ');

export function showStats(state: State) {
  const items = [
    `วันที่ ${state.day}`, `💵 ${state.money}`, `⚡ ${state.energy}`,
    `😊 ${state.happiness}`, `ป้าน้อย ❤ ${state.auntie}`,
    ...(state.debt ? [`หนี้ ${state.debt}`] : []),
  ];
  byId('stats').replaceChildren(...items.map((text) => element('span', 'chip', text)));
}

export const dialogOpen = () => !byId('dialog').hidden;

export function closeDialog() {
  byId('dialog').hidden = true;
}

export function openDialog(state: State, scene: Scene, onPick: (choice: Choice) => void) {
  const portrait = byId('portrait') as HTMLImageElement;
  portrait.hidden = !scene.portrait;
  if (scene.portrait) portrait.src = scene.portrait;
  byId('speaker').textContent = scene.speaker;
  byId('line').textContent = scene.text;
  byId('choices').replaceChildren(...scene.choices.map((choice, index) => {
    const button = element('button', 'choice');
    const reason = blocker(state, choice);
    button.type = 'button';
    button.append(
      element('span', '', `${index + 1}. ${choice.label}`),
      element('small', '', reason ?? effectText(choice.effects)),
    );
    button.disabled = reason !== null;
    button.onclick = () => onPick(choice);
    return button;
  }));
  byId('dialog').hidden = false;
}

/** แสดงคำตอบของคู่สนทนา แล้วรอให้กดปิด */
export function showReply(reply: string) {
  byId('line').textContent = reply;
  const button = element('button', 'choice', '1. ต่อไป');
  button.type = 'button';
  button.onclick = closeDialog;
  byId('choices').replaceChildren(button);
}

export function pickByNumber(number: number) {
  byId('choices').querySelectorAll('button')[number - 1]?.click();
}

let toastTimer = 0;
export function toast(text: string) {
  const node = byId('toast');
  node.textContent = text;
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (node.hidden = true), 3500);
}

export function showPrompt(label: string | null) {
  const button = byId('action');
  button.hidden = label === null;
  const text = label === null ? '' : `${label} (E)`;
  if (button.textContent !== text) button.textContent = text;
}
