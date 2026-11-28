import * as Phaser from 'phaser';
import meta from './art-meta.json' with { type: 'json' };
import { fishingResult, personScene, placeScene } from './content.ts';
import {
  HOUSES, LAST_DAY, ageOf, apply, blocker, morningEvent, newState, parseSave, sleep, stages,
  upgradeHouse, type Scene, type State,
} from './logic.ts';
import * as ui from './ui.ts';
import {
  BUILDINGS, FIELDS, FLAG_POLES, FRUIT_TREES, HEIGHT, NPCS, PIER, POLE_LINES, POND, PROPS, ROADS, START, TREES, WIDTH, behind,
  buildingDepth, depthOf, nearestSpot, pathsFor, toGround, toScreen, walk, type Point, type Rect,
} from './world.ts';

const SPEED = 105;
/** ระยะบนจอต่อหนึ่งก้าว ใช้คุมจังหวะขาให้ตรงกับระยะที่เดินจริง */
const STEP_LENGTH = 44;
// สร้างโดย tools/process_art.py: เฟรมเดินหนึ่งรอบ (สองก้าว) ตามด้วยเฟรมยืน
const WALK_FRAMES = meta.walkFrames;
const IDLE_FRAME = meta.walkFrames;
const SAVE_KEY = 'life-sim-v2';
const FONT = 'Leelawadee UI, Tahoma, sans-serif';
const ZOOM_KEY = 'life-sim-zoom';
const ZOOM_MIN = 0.45;
const ZOOM_MAX = 1.8;
const ART = 1 / meta.res;
/** พื้นถูกแบ่งเป็นแผ่น เพราะภาพเดียวจะใหญ่เกินที่การ์ดจอรับได้ */
const TILE = 1024;
const WORLD = { x: -HEIGHT - 100, y: -250, w: WIDTH + HEIGHT + 200, h: (WIDTH + HEIGHT) / 2 + 400 };
/** จำนวนพิกเซลจริงต่อหนึ่งพิกเซลบนหน้าเว็บ */
export const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 2);

const PADDY_KEYS = ['paddy_plowed', 'paddy', 'paddy_green', 'paddy_ripe', 'paddy_stubble'];
const TREE_KEYS = ['tree_mango', 'tree_mango_bare', 'tree_mango_flower', 'tree_mango_green',
  'tree_banana', 'tree_banana_young', 'tree_banana_ripe'];
const NAMES: Record<string, string> = {
  auntie: 'ป้าน้อย', mother: 'แม่', father: 'พ่อ', friend: 'ต้อม', love_f: 'มะปราง', love_m: 'พี่ภูมิ',
  monk: 'หลวงตา', farmer: 'ลุงมั่น', teacher: 'ครูแววดาว', officer: 'ปลัดวิชัย', headman: 'กำนันเฮง',
  tycoon: 'เสี่ยกิต', nurse: 'พยาบาลฝน', police: 'ดาบสมศรี', reporter: 'มะลิ',
};

const INTRO: ui.Slide[] = [
  { image: 'city_office', text: 'ตีสองแล้ว แฟ้มบนโต๊ะยังสูงเท่าเดิม' },
  { image: 'city_traffic', text: 'สองชั่วโมงบนรถเมล์ ขยับได้สามป้าย' },
  { image: 'leaving', text: 'เช้าวันหนึ่ง คุณยื่นใบลา แล้วไม่หันกลับไปอีก' },
  { image: 'title', text: 'บ้านดอน ชีวิตใหม่เริ่มตรงนี้ จะเป็นชาวนา พ่อค้า หรือใหญ่โตแค่ไหน คุณเลือกเอง' },
];

const stored = () => {
  try {
    return parseSave(localStorage.getItem(SAVE_KEY));
  } catch {
    return null;
  }
};

function loadZoom() {
  try {
    const value = Number(localStorage.getItem(ZOOM_KEY));
    return value >= ZOOM_MIN && value <= ZOOM_MAX ? value : 1;
  } catch {
    return 1;
  }
}

interface Occluder { at: Point; image: Phaser.GameObjects.Image; building: boolean }

/** ธงหนึ่งผืน: มุมซ้ายบนติดเสา ขนาดเป็นพิกเซลในโลกเกม */
interface Flag { x: number; y: number; w: number; h: number; phase: number; graphics: Phaser.GameObjects.Graphics }

/** แถบสีธงชาติไทยจากบนลงล่าง: สี และสัดส่วนความสูง (รวม 6 ส่วน) */
const THAI_FLAG: [number, number][] = [[0xa51931, 1], [0xf4f5f8, 1], [0x2d2a4a, 2], [0xf4f5f8, 1], [0xa51931, 1]];

export class Village extends Phaser.Scene {
  private state: State = stored() ?? newState();
  private at: Point = { ...START };
  private player!: Phaser.GameObjects.Sprite;
  private angler!: Phaser.GameObjects.Image;
  private shadow!: Phaser.GameObjects.Ellipse;
  private home!: Phaser.GameObjects.Image;
  private markers = new Map<string, Phaser.GameObjects.Container>();
  private plants: { kind: 'mango' | 'banana'; image: Phaser.GameObjects.Image }[] = [];
  private tiles: { x: number; y: number; texture: Phaser.Textures.CanvasTexture }[] = [];
  private painted = '';
  private occluders: Occluder[] = [];
  private flags: Flag[] = [];
  private signs: Phaser.GameObjects.Text[] = [];
  private zoom = loadZoom();
  private pinch = 0;
  private held = new Set<string>();
  private touching = false;
  private busy = false;
  private stride = 0;
  private before: Point = { ...START };

  preload() {
    const images = [
      ...Object.keys(meta.buildings), ...TREE_KEYS, ...new Set(PROPS.map((p) => p.key)),
      ...NPCS.map((n) => `npc_${n.id === 'auntie' ? 'auntie_stand' : n.id}`),
      ...['grass', 'dirt', 'asphalt', 'water', ...PADDY_KEYS].map((t) => `tex_${t}`),
      'fish_front', 'fish_back',
    ];
    for (const key of images) this.load.image(key, `art/${key}.png`);
    for (const key of ['player_front', 'player_back']) this.load.spritesheet(key, `art/${key}.png`, meta.player);
    this.load.on('loaderror', (file: Phaser.Loader.File) => ui.toast(`โหลดภาพไม่สำเร็จ: ${file.key}`));
    const loading = document.getElementById('loading')!;
    this.load.on('progress', (value: number) => (loading.textContent = `กำลังโหลดบ้านดอน... ${Math.round(value * 100)}%`));
    this.load.once('complete', () => (loading.hidden = true));
  }

  create() {
    this.createGround();
    this.createBuildings();
    this.createPlants();
    this.createProps();
    this.createWires();
    this.createFlags();
    this.createPeople();
    this.shadow = this.add.ellipse(0, 0, 40, 16, 0x000000, 0.28);
    this.player = this.add.sprite(0, 0, 'player_front', IDLE_FRAME).setOrigin(0.5, 0.97).setScale(ART);
    this.angler = this.add.image(0, 0, 'fish_back').setScale(ART).setVisible(false);
    this.addButterflies();
    this.refreshWorld();
    this.place();
    this.cameras.main.setBounds(WORLD.x, WORLD.y, WORLD.w, WORLD.h);
    this.cameras.main.startFollow(this.player, false, 0.12, 0.12, 0, 40);
    this.fitCamera();
    this.scale.on('resize', this.fitCamera, this);
    this.bindInput();
    this.openTitle();
  }

  update(_time: number, delta: number) {
    const seconds = Math.min(delta, 50) / 1000;
    const busy = this.isBusy();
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
    this.waveFlags();
    const bob = Math.sin(this.time.now / 260) * 4;
    for (const [id, marker] of this.markers) {
      const npc = NPCS.find((n) => n.id === id)!;
      marker.y = toScreen(npc.at).y - 134 + bob;
      marker.setVisible(!this.state.today.includes(id === 'auntie' ? 'auntie' : `npc:${id}`));
    }
    const spot = busy ? null : nearestSpot(this.at);
    ui.showPrompt(spot ? this.labelFor(spot) : null);
  }

  private isBusy() {
    return this.busy || ui.dialogOpen() || ui.storyOpen();
  }

  private labelFor(spot: { id: string; label: string }) {
    return spot.id.startsWith('npc_') ? `คุยกับ${NAMES[spot.id.slice(4)]}` : spot.label;
  }

  // ---------- การโต้ตอบ ----------
  interact() {
    if (this.isBusy()) return;
    const spot = nearestSpot(this.at);
    if (!spot) return;
    this.held.clear();
    this.touching = false;
    if (spot.id.startsWith('npc_')) this.converse(personScene(this.state, spot.id.slice(4)));
    else if (spot.id === 'home') this.homeMenu();
    else if (spot.id === 'fishing') this.fish();
    else if (spot.id === 'bus') this.busMenu();
    else this.converse(placeScene(this.state, spot.id));
  }

  private converse(scene: Scene) {
    ui.openDialog(this.state, scene, (choice) => {
      this.state = apply(this.state, choice);
      this.save();
      ui.showStats(this.state);
      if (choice.memory === 'harvest') {
        ui.closeDialog();
        ui.showStory([{ image: 'harvest', text: choice.reply }], 'กลับบ้าน');
      } else {
        ui.showReply(choice.reply);
      }
    });
  }

  private homeMenu() {
    const next = HOUSES[this.state.house + 1];
    const sleepChoice = { label: 'นอนถึงเช้า', reply: '' };
    const upgrade = next && { label: `ปรับปรุงเป็น${next.name} (${next.cost.toLocaleString()} บาท)`, reply: '',
      effects: { money: -next.cost } };
    const scene: Scene = {
      speaker: HOUSES[this.state.house].name, text: 'จะทำอะไรดี',
      choices: [sleepChoice, ...(upgrade ? [upgrade] : []), { label: 'ยังก่อน', reply: '' }],
    };
    ui.openDialog(this.state, scene, (choice) => {
      ui.closeDialog();
      if (choice === sleepChoice) this.bedtime();
      if (choice === upgrade && !blocker(this.state, upgrade)) {
        this.state = upgradeHouse(this.state);
        this.save();
        this.refreshWorld();
        ui.showStats(this.state);
        ui.toast(`บ้านใหม่เสร็จแล้ว: ${HOUSES[this.state.house].name}`);
      }
    });
  }

  private bedtime() {
    this.busy = true;
    const camera = this.cameras.main;
    camera.once('camerafadeoutcomplete', () => {
      const last = this.state.day === LAST_DAY;
      this.state = sleep(this.state);
      this.save();
      this.refreshWorld();
      ui.showStats(this.state);
      this.busy = false;
      camera.fadeIn(500);
      const event = morningEvent(this.state.day);
      if (last) this.ending('ending', 'ครบสามปีที่บ้านดอน');
      else if (event) ui.showStory([{ image: event.image, text: `${event.title}: ${event.text}` }], 'ต่อไป');
      else ui.toast(`เช้าวันที่ ${this.state.day} บันทึกเกมแล้ว`);
    });
    camera.fadeOut(350);
  }

  private fish() {
    if (this.state.today.includes('fishing')) {
      ui.toast('วันนี้ตกปลาแล้ว พรุ่งนี้ค่อยมาใหม่');
      return;
    }
    const cost = { label: 'ตกปลา', reply: '', effects: { energy: -15 }, daily: 'fishing' };
    if (blocker(this.state, cost)) {
      ui.toast('เหนื่อยเกินไป กลับไปนอนก่อน');
      return;
    }
    this.busy = true;
    // ยืนบนฝั่ง เหวี่ยงเบ็ดไปทางบ่อ
    const { x, y } = toScreen(this.at);
    this.angler.setPosition(x, y).setOrigin(meta.fishing.fish_back.originX, 0.97)
      .setDepth(depthOf(this.at)).setVisible(true);
    this.player.setVisible(false);
    ui.toast('รอปลากินเบ็ด...');
    this.time.delayedCall(2600, () => {
      const result = fishingResult(Math.random());
      this.state = apply(apply(this.state, cost),
        { label: '', reply: '', effects: { money: result.money, happiness: result.happiness } });
      this.save();
      ui.showStats(this.state);
      this.angler.setVisible(false);
      this.player.setVisible(true);
      this.busy = false;
      ui.toast(result.text);
    });
  }

  private busMenu() {
    const leave = { label: 'ขึ้นรถกลับเข้าเมือง (จบชีวิตนี้)', reply: '' };
    ui.openDialog(this.state, {
      speaker: 'ท่ารถ', text: 'รถเข้ากรุงเทพฯ ออกวันละเที่ยว', choices: [{ label: 'ยังอยากอยู่ต่อ', reply: '' }, leave],
    }, (choice) => {
      ui.closeDialog();
      if (choice === leave) this.ending('return_city', 'คุณกลับเข้าเมือง');
    });
  }

  private ending(image: string, title: string) {
    const { day, money, happiness, bonds, house } = this.state;
    const closest = Object.entries(bonds).sort((a, b) => b[1] - a[1])[0];
    const summary = `${title} อายุ ${ageOf(Math.min(day, LAST_DAY))} ปี | เงิน ${money.toLocaleString()} บาท | ความสุข ${happiness}`
      + ` | ${HOUSES[house].name}${closest ? ` | สนิทที่สุด: ${NAMES[closest[0]]} (${closest[1]})` : ''}`;
    ui.showStory([{ image, text: summary }], image === 'ending' ? 'ใช้ชีวิตต่อ' : 'เปลี่ยนใจ อยู่ต่อ');
  }

  private openTitle() {
    const begin = () => {
      this.state = newState();
      this.at = { ...START };
      this.save();
      this.refreshWorld();
      this.cameras.main.centerOn(...(Object.values(toScreen(this.at)) as [number, number]));
      ui.showStats(this.state);
      ui.showStory(INTRO, 'เริ่มชีวิตใหม่', () => ui.toast('เดินด้วย WASD ลูกศร หรือแตะค้างบนพื้น ลองกลับบ้านดูก่อน'));
    };
    ui.showStats(this.state);
    const saved = stored();
    ui.showTitle(saved ? [
      { label: `เล่นต่อ (วันที่ ${saved.day})`, action: () => {} },
      { label: 'เริ่มชีวิตใหม่', action: begin },
    ] : [{ label: 'เริ่มชีวิตใหม่', action: begin }]);
  }

  private save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch {
      ui.toast('เบราว์เซอร์นี้บันทึกเกมไม่ได้');
    }
  }

  // ---------- สร้างฉาก ----------
  private createBuildings() {
    for (const b of BUILDINGS) {
      const { x, y } = toScreen(b);
      const image = this.add.image(x, y, b.art).setOrigin(b.originX, b.originY).setScale(ART)
        .setDepth(buildingDepth(b));
      if (b.id === 'home') this.home = image;
      this.occluders.push({ at: b, image, building: true });
      this.sign(x, y + 14, b.label);
    }
    const pier = meta.buildings.fishing_pier;
    const { x, y } = toScreen(PIER);
    this.add.image(x, y, 'fishing_pier').setOrigin(pier.originX, pier.originY).setScale(ART).setDepth(-5);
  }

  private standing(at: Point, key: string, scale = 1, shadow = 0) {
    const { x, y } = toScreen(at);
    if (shadow) this.add.ellipse(x, y, shadow * scale, shadow * scale * 0.34, 0x000000, 0.22).setDepth(-4);
    return this.add.image(x, y, key).setOrigin(0.5, 0.96).setScale(scale * ART).setDepth(depthOf(at));
  }

  private createPlants() {
    for (const tree of [...TREES, ...FRUIT_TREES.map((t) => ({ ...t, scale: 1 }))]) {
      const image = this.standing(tree, tree.kind === 'mango' ? 'tree_mango' : 'tree_banana', tree.scale, 90)
        .setFlipX((tree.u + tree.v) % 2 > 0.9);
      this.plants.push({ kind: tree.kind, image });
      this.occluders.push({ at: tree, image, building: false });
    }
  }

  private createProps() {
    for (const prop of PROPS) {
      const flat = prop.key === 'lotus';
      const image = this.standing(prop, prop.key, 1, flat ? 0 : Math.max(prop.radius * 2, 30));
      if (flat) image.setDepth(-4);
      else this.occluders.push({ at: prop, image, building: false });
      // สัตว์ขยับเบา ๆ ให้ดูมีชีวิต
      if (['dog', 'cat', 'rooster', 'hen', 'buffalo', 'ducks'].includes(prop.key)) {
        this.tweens.add({ targets: image, scaleY: ART * 1.04, duration: 700 + (prop.u % 500), yoyo: true, repeat: -1,
          ease: 'Sine.easeInOut' });
      }
    }
  }

  /** สายไฟสามเส้นหย่อนระหว่างหัวเสาที่ติดกัน */
  private createWires() {
    for (const line of POLE_LINES) {
      line.slice(1).forEach((to, index) => {
        const from = line[index];
        const a = toScreen(from);
        const b = toScreen(to);
        const g = this.add.graphics().setDepth(depthOf({ u: (from.u + to.u) / 2, v: from.v }) + 0.5);
        g.lineStyle(1.3, 0x1b1b22, 0.9);
        // จุดยึดบนคานเสา: ปลายซ้ายล่าง กลาง ปลายขวาบน
        for (const [dx, dy] of [[-19, -188], [0, -204], [19, -206]]) {
          const curve = new Phaser.Curves.QuadraticBezier(
            new Phaser.Math.Vector2(a.x + dx, a.y + dy),
            new Phaser.Math.Vector2((a.x + b.x) / 2 + dx, (a.y + b.y) / 2 + dy + 34),
            new Phaser.Math.Vector2(b.x + dx, b.y + dy));
          curve.draw(g, 24);
        }
      });
    }
  }

  private createFlags() {
    const add = (x: number, y: number, w: number, h: number, depth: number) =>
      this.flags.push({ x, y, w, h, phase: this.flags.length * 1.7, graphics: this.add.graphics().setDepth(depth) });
    // อาคารที่ภาพมีเสาธงอยู่แล้ว ใช้ตำแหน่งจากภาพ
    for (const b of BUILDINGS) {
      const flag = (meta.buildings[b.art as keyof typeof meta.buildings] as { flag?: Flag }).flag;
      if (!flag) continue;
      const { x, y } = toScreen(b);
      add(x + flag.x, y + flag.y, flag.w, flag.h, buildingDepth(b) + 0.2);
    }
    for (const pole of FLAG_POLES) {
      const { x, y } = toScreen(pole);
      const depth = depthOf(pole);
      this.add.ellipse(x, y, 22, 8, 0x000000, 0.25).setDepth(-4);
      const g = this.add.graphics().setDepth(depth);
      g.fillStyle(0x9aa0a8).fillRect(x - 2, y - 170, 4, 170).fillStyle(0xd9b44a).fillCircle(x, y - 172, 4);
      add(x + 2, y - 168, 46, 31, depth + 0.001);
    }
  }

  /** วาดธงเป็นริ้วแนวตั้งเล็ก ๆ ให้พลิ้วตามคลื่น ปลายธงแกว่งมากกว่าโคนเสา */
  private waveFlags() {
    const time = this.time.now / 170;
    const strips = 18;
    for (const flag of this.flags) {
      const g = flag.graphics.clear();
      const width = flag.w / strips;
      for (let i = 0; i < strips; i++) {
        const along = i / (strips - 1);
        const wave = Math.sin(time - along * 6 + flag.phase);
        const lift = wave * flag.h * 0.12 * along;
        let y = flag.y + lift;
        for (const [color, parts] of THAI_FLAG) {
          // เงาตามลอนคลื่น
          const shade = 1 - 0.18 * along * Math.max(0, -Math.cos(time - along * 6 + flag.phase));
          const base = Phaser.Display.Color.IntegerToRGB(color);
          g.fillStyle(Phaser.Display.Color.GetColor(base.r * shade, base.g * shade, base.b * shade));
          // เผื่อความสูงเล็กน้อยเพื่อบังธงนิ่งที่อยู่ในภาพ
          const height = (flag.h * 1.08 * parts) / 6;
          g.fillRect(flag.x + i * width, y, width + 0.6, height + 0.4);
          y += height;
        }
      }
    }
  }

  private createPeople() {
    for (const npc of NPCS) {
      this.standing(npc.at, npc.id === 'auntie' ? 'npc_auntie_stand' : `npc_${npc.id}`, 1, 44);
      const { x, y } = toScreen(npc.at);
      // เครื่องหมายบอกว่าวันนี้ยังคุยได้
      const ring = this.add.circle(0, 0, 13, 0xffd34d).setStrokeStyle(3, 0x1d2238);
      const mark = this.add.text(0, 0, '!', { fontFamily: FONT, fontSize: '20px', fontStyle: 'bold', color: '#1d2238' })
        .setOrigin(0.5).setResolution(3);
      this.markers.set(npc.id, this.add.container(x, y - 134, [ring, mark]).setDepth(100002));
      this.sign(x, y + 12, NAMES[npc.id]);
    }
  }

  private sign(x: number, y: number, text: string) {
    const label = this.add.text(x, y, text, {
      fontFamily: FONT, fontSize: '15px', color: '#fff6df',
      backgroundColor: '#1d2238cc', padding: { x: 7, y: 3 },
    }).setOrigin(0.5, 0).setDepth(100001).setResolution(3);
    this.signs.push(label);
  }

  /** อัปเดตสิ่งที่เปลี่ยนตามฤดูและระดับบ้าน */
  private refreshWorld() {
    const now = stages(this.state.day);
    for (const plant of this.plants) plant.image.setTexture(now[plant.kind]);
    const house = HOUSES[this.state.house].art as keyof typeof meta.buildings;
    const art = meta.buildings[house];
    this.home.setTexture(house).setOrigin(art.originX, art.originY);
    // พื้นต้องวาดใหม่เมื่อฤดูหรือทางเข้าบ้านเปลี่ยน
    if (`${now.paddy} ${house}` !== this.painted) {
      this.painted = `${now.paddy} ${house}`;
      this.paintGround(now.paddy, pathsFor(house));
    }
  }

  private createGround() {
    for (let x = 0; x < WORLD.w; x += TILE) {
      for (let y = 0; y < WORLD.h; y += TILE) {
        const key = `ground_${x}_${y}`;
        const texture = this.textures.createCanvas(key, TILE, TILE)!;
        this.tiles.push({ x: WORLD.x + x, y: WORLD.y + y, texture });
        this.add.image(WORLD.x + x, WORLD.y + y, key).setOrigin(0).setDepth(-10);
      }
    }
  }

  /** วาดหญ้า นา บ่อน้ำ ถนน และทางเดินลงทุกแผ่นพื้น */
  private paintGround(paddy: string, paths: Rect[]) {
    for (const tile of this.tiles) {
      const g = tile.texture.getContext();
      g.save();
      g.translate(-tile.x, -tile.y);
      const pattern = (key: string, scale = ART) => {
        const fill = g.createPattern(this.textures.get(`tex_${key}`).getSourceImage() as HTMLImageElement, 'repeat')!;
        fill.setTransform(new DOMMatrix().scale(scale));
        return fill;
      };
      g.save();
      // จากนี้วาดด้วยพิกัดพื้น (u, v)
      g.transform(1, 0.5, -1, 0.5, 0, 0);
      const grass = pattern('grass');
      g.fillStyle = grass;
      g.fillRect(-2500, -2500, WIDTH + 5000, HEIGHT + 5000);
      g.fillStyle = 'rgba(0, 30, 0, 0.35)';
      g.fillRect(-2500, -2500, WIDTH + 5000, HEIGHT + 5000);
      g.fillStyle = grass;
      g.fillRect(0, 0, WIDTH, HEIGHT);
      for (const field of FIELDS) {
        g.fillStyle = '#8a6a43';
        g.fillRect(field.u - 12, field.v - 12, field.w + 24, field.h + 24);
        g.fillStyle = pattern(paddy, 0.32);
        g.fillRect(field.u, field.v, field.w, field.h);
      }
      g.fillStyle = '#7d6a45';
      g.fillRect(POND.u - 16, POND.v - 16, POND.w + 32, POND.h + 32);
      g.fillStyle = pattern('water');
      g.fillRect(POND.u, POND.v, POND.w, POND.h);
      for (const road of ROADS) {
        g.fillStyle = 'rgba(60, 40, 20, 0.4)';
        g.fillRect(road.u - 5, road.v - 5, road.w + 10, road.h + 10);
      }
      for (const road of ROADS) {
        g.fillStyle = pattern(road.surface);
        g.fillRect(road.u, road.v, road.w, road.h);
      }
      // ทางเดินคอนกรีตเทเรียบ มีขอบและร่องแบ่งแผ่น ปลายบานออกเล็กน้อยตรงถนน
      for (const path of paths) {
        const alongU = path.w > path.h && path.h <= 80;
        g.fillStyle = '#7f776a';
        g.fillRect(path.u - 5, path.v - 3, path.w + 10, path.h + 6);
        g.fillStyle = '#bcb4a4';
        g.fillRect(path.u, path.v, path.w, path.h);
        g.fillStyle = '#a39b8c';
        for (let at = 34; at < (alongU ? path.w : path.h); at += 34) {
          if (alongU) g.fillRect(path.u + at, path.v, 2, path.h);
          else g.fillRect(path.u, path.v + at, path.w, 2);
        }
        if (!alongU) {
          g.fillStyle = '#bcb4a4';
          g.beginPath();
          g.moveTo(path.u, path.v + path.h - 22);
          g.lineTo(path.u + path.w, path.v + path.h - 22);
          g.lineTo(path.u + path.w + 16, path.v + path.h);
          g.lineTo(path.u - 16, path.v + path.h);
          g.fill();
        }
      }
      g.restore();
      this.scatterDetails(g, paths);
      g.restore();
      tile.texture.refresh();
    }
  }

  /** กอหญ้าและดอกไม้ สุ่มแบบคงที่ทุกครั้ง */
  private scatterDetails(g: CanvasRenderingContext2D, paths: Rect[]) {
    const random = new Phaser.Math.RandomDataGenerator(['ban-don']);
    const areas = [...ROADS, ...paths, ...FIELDS, POND];
    const dot = (x: number, y: number, rx: number, ry: number, color: string) => {
      g.fillStyle = color;
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
    };
    for (let i = 0; i < 4200; i++) {
      const point = { u: random.between(0, WIDTH), v: random.between(0, HEIGHT) };
      if (areas.some((a) => point.u > a.u - 16 && point.u < a.u + a.w + 16
        && point.v > a.v - 16 && point.v < a.v + a.h + 16)) continue;
      const { x, y } = toScreen(point);
      if (i % 6 === 0) {
        const petal = random.pick(['#ffffff', '#ffd84d', '#ff8fb1', '#c9a2ff']);
        for (const [dx, dy] of [[-3, 0], [3, 0], [0, -2], [0, 2]]) dot(x + dx, y + dy, 2.2, 1.6, petal);
        dot(x, y, 1.6, 1.2, '#e8890c');
      } else {
        g.strokeStyle = random.pick(['#3f7f35', '#5c9c3f', '#8cbf55']);
        g.lineWidth = 1.4;
        g.beginPath();
        for (const lean of [-5, -1, 4]) {
          g.moveTo(x, y);
          g.quadraticCurveTo(x + lean * 0.4, y - 5, x + lean, y - random.between(6, 11));
        }
        g.stroke();
      }
    }
  }

  private addButterflies() {
    const colors = [0xffd84d, 0xffffff, 0xff9a3c, 0x9fd8ff];
    for (let i = 0; i < 18; i++) {
      const home = toScreen({ u: 150 + ((i * 571) % (WIDTH - 300)), v: 360 + ((i * 397) % (HEIGHT - 600)) });
      const wing = (x: number) => this.add.ellipse(x, 0, 7, 9, colors[i % colors.length]);
      const butterfly = this.add.container(home.x, home.y - 40, [wing(-3.5), wing(3.5)]).setDepth(100000);
      const loop = (props: object, duration: number) => this.tweens.add({
        targets: butterfly, duration, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', ...props,
      });
      loop({ scaleX: 0.2 }, 90 + i * 6);
      loop({ x: home.x + 70 - (i % 3) * 60 }, 3200 + i * 200);
      loop({ y: home.y - 80 }, 1500 + i * 120);
    }
  }

  // ---------- ภาพและกล้อง ----------
  private place() {
    const { x, y } = toScreen(this.at);
    const depth = depthOf(this.at);
    this.player.setPosition(x, y).setDepth(depth);
    this.player.setFrame(this.stride ? Math.floor((this.stride * WALK_FRAMES) / 2) % WALK_FRAMES : IDLE_FRAME);
    this.shadow.setPosition(x, y).setDepth(depth - 0.001);
    // สิ่งที่บังตัวละคร (อาคารหรือต้นไม้) จะจางลงอย่างนุ่มนวล
    for (const item of this.occluders) {
      const inFront = item.building ? behind(this.at, item.at) : item.image.depth > depth;
      const hidden = inFront && Math.abs(item.image.x - x) < 700 && item.image.getBounds().contains(x, y - 50);
      item.image.setAlpha(Phaser.Math.Linear(item.image.alpha, hidden ? 0.35 : 1, 0.25));
    }
  }

  /** ป้ายชื่อที่ทับตัวละครจะจางจนเกือบมองไม่เห็น */
  private fadeSigns() {
    const body = new Phaser.Geom.Rectangle(this.player.x - 22, this.player.y - 100, 44, 104);
    for (const label of this.signs) {
      const covering = Math.abs(label.x - this.player.x) < 200
        && Phaser.Geom.Intersects.RectangleToRectangle(label.getBounds(), body);
      label.setAlpha(Phaser.Math.Linear(label.alpha, covering ? 0.12 : 1, 0.25));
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

  // ---------- อินพุต ----------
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
      const number = /^(?:Digit|Numpad)([1-9])$/.exec(event.code)?.[1];
      if (ui.storyOpen()) {
        if (!event.repeat && (number || ['Enter', 'Space', 'KeyE'].includes(event.code))) {
          event.preventDefault();
          ui.storyPick(Number(number ?? 1));
        }
        return;
      }
      if (ui.dialogOpen()) {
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
    document.getElementById('menu')!.addEventListener('click', (event) => {
      (event.currentTarget as HTMLButtonElement).blur();
      if (this.isBusy()) return;
      this.held.clear();
      this.openTitle();
    });
  }
}
