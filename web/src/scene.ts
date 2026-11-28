import * as Phaser from 'phaser';
import meta from './art-meta.json' with { type: 'json' };
import { apply, auntieScene, newState, parseSave, sleep, templeScene, type Scene, type State } from './logic.ts';
import * as ui from './ui.ts';
import {
  AUNTIE, BUILDINGS, PATHS, ROAD, SIZE, START, TREES, behind, buildingDepth, depthOf, nearestSpot, toGround, toScreen, walk,
  type Point,
} from './world.ts';

const SPEED = 130;
/** ระยะบนจอต่อหนึ่งก้าว ใช้คุมจังหวะขาให้ตรงกับระยะที่เดินจริง */
const STEP_LENGTH = 42;
// สร้างโดย tools/walk_rig.py: เฟรม 0-7 คือหนึ่งรอบ (สองก้าว) เฟรม 8 คือยืน
const WALK_FRAMES = 8;
const IDLE_FRAME = 8;
const SAVE_KEY = 'life-sim-prototype';
const FONT = 'Leelawadee UI, Tahoma, sans-serif';
const ZOOM_KEY = 'life-sim-zoom';
const ZOOM_MIN = 0.55;
const ZOOM_MAX = 1.8;
const ART = 1 / meta.res;
/** ความละเอียดของภาพพื้น ต้องไม่ทำให้ด้านยาวเกิน 4096 พิกเซล */
const GROUND_RES = 1.45;
/** จำนวนพิกเซลจริงต่อหนึ่งพิกเซลบนหน้าเว็บ */
export const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);

function loadZoom() {
  try {
    const value = Number(localStorage.getItem(ZOOM_KEY));
    return value >= ZOOM_MIN && value <= ZOOM_MAX ? value : 1;
  } catch {
    return 1;
  }
}

function loadState(): State {
  try {
    return parseSave(localStorage.getItem(SAVE_KEY)) ?? newState();
  } catch {
    return newState();
  }
}

export class Village extends Phaser.Scene {
  private state = loadState();
  private at: Point = { ...START };
  private player!: Phaser.GameObjects.Sprite;
  private shadow!: Phaser.GameObjects.Ellipse;
  private marker!: Phaser.GameObjects.Container;
  private occluders: { at: Point; image: Phaser.GameObjects.Image; building: boolean }[] = [];
  private signs: Phaser.GameObjects.Text[] = [];
  private zoom = loadZoom();
  private pinch = 0;
  private held = new Set<string>();
  private touching = false;
  private sleeping = false;
  private stride = 0;
  private before: Point = { ...START };

  preload() {
    for (const { id } of BUILDINGS) this.load.image(id, `art/${id}.png`);
    for (const key of ['grass', 'dirt', 'auntie_stand', 'tree_mango', 'tree_banana']) this.load.image(key, `art/${key}.png`);
    for (const key of ['player_front', 'player_back']) this.load.spritesheet(key, `art/${key}.png`, meta.player);
    this.load.on('loaderror', (file: Phaser.Loader.File) => ui.toast(`โหลดภาพไม่สำเร็จ: ${file.key}`));
  }

  create() {
    this.paintGround();
    for (const b of BUILDINGS) {
      const { x, y } = toScreen(b);
      const image = this.add.image(x, y, b.id).setOrigin(b.originX, b.originY).setScale(ART).setDepth(buildingDepth(b.id));
      this.occluders.push({ at: b, image, building: true });
      this.sign(x, y + 14, b.label);
    }
    for (const tree of TREES) {
      const { x, y } = toScreen(tree);
      const image = this.add.image(x, y, tree.kind).setOrigin(0.5, 0.96).setScale(tree.scale * ART).setFlipX((tree.u + tree.v) % 2 > 0.9)
        .setDepth(depthOf(tree));
      this.occluders.push({ at: tree, image, building: false });
      this.add.ellipse(x, y, 90 * tree.scale, 30 * tree.scale, 0x000000, 0.22).setDepth(1);
    }
    this.addAuntie();
    this.shadow = this.add.ellipse(0, 0, 40, 16, 0x000000, 0.28);
    this.player = this.add.sprite(0, 0, 'player_front', IDLE_FRAME).setOrigin(0.5, 0.97).setScale(ART);
    this.addButterflies();
    this.place();
    this.cameras.main.setBounds(-SIZE, -150, SIZE * 2, SIZE + 300);
    this.cameras.main.startFollow(this.player, false, 0.12, 0.12, 0, 40);
    this.fitCamera();
    this.scale.on('resize', this.fitCamera, this);
    this.bindInput();
    ui.showStats(this.state);
    ui.toast('เดินด้วย WASD ลูกศร หรือแตะค้างบนพื้น');
  }

  update(_time: number, delta: number) {
    const seconds = Math.min(delta, 50) / 1000;
    const busy = ui.dialogOpen() || this.sleeping;
    let x = 0;
    let y = 0;
    if (!busy) {
      const down = (...codes: string[]) => Number(codes.some((code) => this.held.has(code)));
      x = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft');
      y = down('KeyS', 'ArrowDown') - down('KeyW', 'ArrowUp');
      const pointer = this.input.activePointer;
      if (!x && !y && this.touching && pointer.isDown) {
        const target = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const dx = target.x - this.player.x;
        const dy = target.y - this.player.y;
        if (Math.hypot(dx, dy) > 12) [x, y] = [dx, dy];
      }
    }
    const length = Math.hypot(x, y);
    let moved = false;
    if (length) {
      // บีบแกนตั้งของจอเล็กน้อยให้ความเร็วดูสมกับมุมเอียง
      const step = toGround((x / length) * SPEED * seconds, (y / length) * SPEED * 0.7 * seconds);
      this.before = this.at;
      this.at = walk(this.at, step.u, step.v);
      moved = this.before.u !== this.at.u || this.before.v !== this.at.v;
      if (Math.abs(y / length) > 0.2) this.player.setTexture(y < 0 ? 'player_back' : 'player_front');
      if (Math.abs(x / length) > 0.2) this.player.setFlipX(x < 0);
    }
    if (moved) {
      const from = toScreen(this.before);
      const to = toScreen(this.at);
      this.stride += Math.hypot(to.x - from.x, to.y - from.y) / STEP_LENGTH;
    } else {
      this.stride = 0;
    }
    this.place();
    this.fadeSigns();
    this.marker.y = toScreen(AUNTIE).y - 134 + Math.sin(this.time.now / 260) * 4;
    ui.showPrompt(busy ? null : nearestSpot(this.at)?.label ?? null);
  }

  interact() {
    if (ui.dialogOpen() || this.sleeping) return;
    const spot = nearestSpot(this.at);
    if (!spot) return;
    this.held.clear();
    this.touching = false;
    if (spot.id === 'auntie') this.converse(auntieScene(this.state));
    else if (spot.id === 'temple') this.converse(templeScene(this.state));
    else this.bedtime();
  }

  private converse(scene: Scene) {
    ui.openDialog(this.state, scene, (choice) => {
      this.state = apply(this.state, choice);
      this.save();
      ui.showStats(this.state);
      ui.showReply(choice.reply);
    });
  }

  private bedtime() {
    const go = { label: 'นอนถึงเช้า', reply: '' };
    const scene: Scene = {
      speaker: 'บ้านของคุณ', text: 'จะเข้านอนเลยไหม',
      choices: [go, { label: 'ยังก่อน', reply: '' }],
    };
    ui.openDialog(this.state, scene, (choice) => {
      ui.closeDialog();
      if (choice !== go) return;
      this.sleeping = true;
      const camera = this.cameras.main;
      camera.once('camerafadeoutcomplete', () => {
        this.state = sleep(this.state);
        this.save();
        ui.showStats(this.state);
        ui.toast(`เช้าวันที่ ${this.state.day} บันทึกเกมแล้ว`);
        this.sleeping = false;
        camera.fadeIn(500);
      });
      camera.fadeOut(350);
    });
  }

  private save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch {
      ui.toast('เบราว์เซอร์นี้บันทึกเกมไม่ได้');
    }
  }

  private place() {
    const { x, y } = toScreen(this.at);
    const depth = depthOf(this.at);
    this.player.setPosition(x, y).setDepth(depth);
    this.player.setFrame(this.stride ? Math.floor((this.stride * WALK_FRAMES) / 2) % WALK_FRAMES : IDLE_FRAME);
    this.shadow.setPosition(x, y).setDepth(depth - 0.001);
    // สิ่งที่บังตัวละคร (อาคารหรือต้นไม้) จะจางลงอย่างนุ่มนวล
    for (const item of this.occluders) {
      const inFront = item.building ? behind(this.at, item.at) : item.image.depth > depth;
      const hidden = inFront && item.image.getBounds().contains(x, y - 50);
      item.image.setAlpha(Phaser.Math.Linear(item.image.alpha, hidden ? 0.35 : 1, 0.25));
    }
  }

  private addAuntie() {
    const { x, y } = toScreen(AUNTIE);
    const depth = depthOf(AUNTIE);
    this.add.ellipse(x, y, 44, 16, 0x000000, 0.28).setDepth(depth - 0.001);
    this.add.image(x, y, 'auntie_stand').setOrigin(0.5, 0.96).setScale(ART).setDepth(depth);
    // เครื่องหมายบอกว่าคุยด้วยได้
    const ring = this.add.circle(0, 0, 14, 0xffd34d).setStrokeStyle(3, 0x1d2238);
    const mark = this.add.text(0, 0, '!', { fontFamily: FONT, fontSize: '22px', fontStyle: 'bold', color: '#1d2238' })
      .setOrigin(0.5).setResolution(3);
    this.marker = this.add.container(x, y - 134, [ring, mark]).setDepth(900);
    this.sign(x, y + 14, 'ป้าน้อย');
  }

  private sign(x: number, y: number, text: string) {
    const label = this.add.text(x, y, text, {
      fontFamily: FONT, fontSize: '16px', color: '#fff6df',
      backgroundColor: '#1d2238cc', padding: { x: 8, y: 4 },
    }).setOrigin(0.5, 0).setDepth(900).setResolution(3);
    this.signs.push(label);
  }

  /** ป้ายชื่อที่ทับตัวละครจะจางจนเกือบมองไม่เห็น */
  private fadeSigns() {
    const body = new Phaser.Geom.Rectangle(this.player.x - 22, this.player.y - 100, 44, 104);
    for (const label of this.signs) {
      const covering = Phaser.Geom.Intersects.RectangleToRectangle(label.getBounds(), body);
      label.setAlpha(Phaser.Math.Linear(label.alpha, covering ? 0.12 : 1, 0.25));
    }
  }

  /** วาดพื้น ถนน และต้นไม้ลงภาพเดียว */
  private paintGround() {
    const width = SIZE * 2;
    const height = SIZE + 300;
    const canvas = this.textures.createCanvas('ground', width * GROUND_RES, height * GROUND_RES)!;
    const g = canvas.getContext();
    g.scale(GROUND_RES, GROUND_RES);
    const pattern = (key: string) => {
      const fill = g.createPattern(this.textures.get(key).getSourceImage() as HTMLImageElement, 'repeat')!;
      fill.setTransform(new DOMMatrix().scale(ART));
      return fill;
    };
    const grass = pattern('grass');
    g.save();
    g.translate(SIZE, 150);
    g.transform(1, 0.5, -1, 0.5, 0, 0);
    g.fillStyle = grass;
    g.fillRect(-SIZE, -SIZE, SIZE * 3, SIZE * 3);
    g.fillStyle = 'rgba(0, 30, 0, 0.35)';
    g.fillRect(-SIZE, -SIZE, SIZE * 3, SIZE * 3);
    g.fillStyle = grass;
    g.fillRect(0, 0, SIZE, SIZE);
    // นาข้าวฝั่งตรงข้ามถนน
    for (let u = 90; u < SIZE - 300; u += 340) {
      const v = ROAD.v + ROAD.width + 150;
      g.fillStyle = '#8a6a43';
      g.fillRect(u - 10, v - 10, 300, 320);
      g.fillStyle = '#6fa8a0';
      g.fillRect(u, v, 280, 300);
      g.fillStyle = '#8fcf4a';
      for (let row = 14; row < 300; row += 24) {
        for (let col = 12; col < 280; col += 18) g.fillRect(u + col, v + row, 7, 7);
      }
    }
    // ถนนใหญ่และทางเดินเข้าอาคาร
    g.fillStyle = pattern('dirt');
    g.fillRect(-SIZE, ROAD.v, SIZE * 3, ROAD.width);
    for (const path of PATHS) g.fillRect(path.u, path.v, path.w, path.h);
    g.fillStyle = 'rgba(70, 45, 20, 0.35)';
    g.fillRect(-SIZE, ROAD.v, SIZE * 3, 5);
    g.fillRect(-SIZE, ROAD.v + ROAD.width - 5, SIZE * 3, 5);
    g.restore();
    this.scatterDetails(g);
    canvas.refresh();
    this.add.image(-SIZE, -150, 'ground').setOrigin(0).setScale(1 / GROUND_RES).setDepth(0);
  }

  /** กอหญ้า ดอกไม้ และก้อนกรวด สุ่มแบบคงที่ทุกครั้งที่เปิดเกม */
  private scatterDetails(g: CanvasRenderingContext2D) {
    const random = new Phaser.Math.RandomDataGenerator(['ban-don']);
    const onRoad = (v: number) => v > ROAD.v - 8 && v < ROAD.v + ROAD.width + 8;
    const dot = (x: number, y: number, rx: number, ry: number, color: string) => {
      g.fillStyle = color;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
    };
    for (let i = 0; i < 1600; i++) {
      const point = { u: random.between(0, SIZE), v: random.between(0, ROAD.v + ROAD.width + 130) };
      const { x, y } = toScreen(point);
      const px = x + SIZE;
      const py = y + 150;
      if (onRoad(point.v)) {
        dot(px, py, random.between(1, 3), 1.5, random.pick(['#8d7355', '#c9ac85', '#6f5a42']));
      } else if (i % 5 === 0) {
        const petal = random.pick(['#ffffff', '#ffd84d', '#ff8fb1', '#c9a2ff']);
        for (const [dx, dy] of [[-3, 0], [3, 0], [0, -2], [0, 2]]) dot(px + dx, py + dy, 2.2, 1.6, petal);
        dot(px, py, 1.6, 1.2, '#e8890c');
      } else {
        g.strokeStyle = random.pick(['#3f7f35', '#5c9c3f', '#8cbf55']);
        g.lineWidth = 1.4;
        g.beginPath();
        for (const lean of [-5, -1, 4]) {
          g.moveTo(px, py);
          g.quadraticCurveTo(px + lean * 0.4, py - 5, px + lean, py - random.between(6, 11));
        }
        g.stroke();
      }
    }
  }

  private addButterflies() {
    const colors = [0xffd84d, 0xffffff, 0xff9a3c, 0x9fd8ff];
    for (let i = 0; i < 10; i++) {
      const home = toScreen({ u: 150 + ((i * 271) % 1100), v: 380 + ((i * 97) % 240) });
      const wing = (x: number) => this.add.ellipse(x, 0, 7, 9, colors[i % colors.length]);
      const butterfly = this.add.container(home.x, home.y - 40, [wing(-3.5), wing(3.5)]).setDepth(800);
      const loop = (props: object, duration: number) => this.tweens.add({
        targets: butterfly, duration, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', ...props,
      });
      loop({ scaleX: 0.2 }, 90 + i * 6);
      loop({ x: home.x + 70 - (i % 3) * 60 }, 3200 + i * 300);
      loop({ y: home.y - 80 }, 1500 + i * 170);
    }
  }

  private fitCamera() {
    const { width, height } = this.scale;
    const ratio = pixelRatio();
    const fit = Math.max(0.55, Math.min(width / ratio / 900, height / ratio / 620, 1.2));
    this.cameras.main.setZoom(fit * this.zoom * ratio);
  }

  private setZoom(value: number) {
    this.zoom = Phaser.Math.Clamp(value, ZOOM_MIN, ZOOM_MAX);
    this.fitCamera();
    try {
      localStorage.setItem(ZOOM_KEY, String(this.zoom));
    } catch {
      // จำระดับซูมไม่ได้ก็ยังเล่นได้
    }
  }

  private bindZoom() {
    this.input.addPointer(1);
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) =>
      this.setZoom(this.zoom * (dy > 0 ? 0.9 : 1.1)));
    // สองนิ้วถ่างหรือหุบบนจอสัมผัส
    this.input.on('pointermove', () => {
      const { pointer1: a, pointer2: b } = this.input;
      if (!a.isDown || !b.isDown) {
        this.pinch = 0;
        return;
      }
      const distance = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
      if (this.pinch) this.setZoom(this.zoom * (distance / this.pinch));
      this.pinch = distance;
      this.touching = false;
    });
    for (const [id, factor] of [['zoom-in', 1.2], ['zoom-out', 1 / 1.2]] as const) {
      document.getElementById(id)!.addEventListener('click', (event) => {
        (event.currentTarget as HTMLButtonElement).blur();
        this.setZoom(this.zoom * factor);
      });
    }
  }

  private bindInput() {
    this.bindZoom();
    window.addEventListener('keydown', (event) => {
      if (ui.dialogOpen()) {
        const number = /^(?:Digit|Numpad)([1-9])$/.exec(event.code)?.[1];
        if (number && !event.repeat) ui.pickByNumber(Number(number));
        if (event.code === 'Escape') ui.closeDialog();
        return;
      }
      // ใช้ event.code (ตำแหน่งปุ่ม) จึงเดินได้แม้แป้นพิมพ์อยู่ภาษาไทย
      this.held.add(event.code);
      if (event.code === 'Equal' || event.code === 'NumpadAdd') this.setZoom(this.zoom * 1.2);
      if (event.code === 'Minus' || event.code === 'NumpadSubtract') this.setZoom(this.zoom / 1.2);
      if (event.code === 'KeyE' && !event.repeat) this.interact();
    });
    window.addEventListener('keyup', (event) => this.held.delete(event.code));
    window.addEventListener('blur', () => this.held.clear());
    this.input.on('pointerdown', () => (this.touching = true));
    this.input.on('pointerup', () => (this.touching = false));
    document.getElementById('action')!.addEventListener('click', (event) => {
      (event.currentTarget as HTMLButtonElement).blur();
      this.interact();
    });
    document.getElementById('reset')!.addEventListener('click', () => {
      if (!window.confirm('ลบเซฟและเริ่มใหม่?')) return;
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch {
        // ไม่มีที่เก็บก็ไม่มีอะไรต้องลบ
      }
      window.location.reload();
    });
  }
}
