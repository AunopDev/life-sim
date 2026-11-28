import * as Phaser from 'phaser';
import { Village, pixelRatio } from './scene.ts';
import './style.css';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#2c5030',
  // วาดที่ความละเอียดจริงของจอ แล้วย่อกลับด้วย CSS ภาพจึงคม
  scale: {
    mode: Phaser.Scale.NONE,
    width: window.innerWidth * pixelRatio(),
    height: window.innerHeight * pixelRatio(),
    zoom: 1 / pixelRatio(),
  },
  scene: Village,
});

window.addEventListener('resize', () => {
  game.scale.setZoom(1 / pixelRatio());
  game.scale.resize(window.innerWidth * pixelRatio(), window.innerHeight * pixelRatio());
});

// ใช้ตรวจสอบตอนพัฒนาเท่านั้น
if (import.meta.env.DEV) Object.assign(window, { game });
