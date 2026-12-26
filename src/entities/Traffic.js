import { buildCarMesh } from './CarModels.js';

const TRAFFIC_COLORS = [0x4cc9f0, 0xf72585, 0xf8961e, 0x90be6d, 0xe2e8f0, 0x7209b7, 0xffd166, 0x38bdf8];

const TRAFFIC_VARIANTS = [
  { style: 'sedan', width: 1.85, length: 4.2, weight: 32 },
  { style: 'wedge', width: 1.9, length: 4.3, weight: 16 },
  { style: 'bike', width: 0.9, length: 2.3, weight: 18 },
  { style: 'van', width: 1.98, length: 4.8, weight: 14 },
  { style: 'bus', width: 2.22, length: 7.2, weight: 10 },
  { style: 'rig', width: 2.18, length: 6.6, weight: 10 }
];

function pickTrafficVariant(index) {
  const total = TRAFFIC_VARIANTS.reduce((s, v) => s + v.weight, 0);
  let r = ((index * 37 + Math.floor(Math.random() * 100)) % total);
  for (const v of TRAFFIC_VARIANTS) {
    if (r < v.weight) return v;
    r -= v.weight;
  }
  return TRAFFIC_VARIANTS[0];
}

export class TrafficVehicle {
  constructor(scene, index = 0) {
    this.scene = scene;
    this.active = false;
    this.nearMissed = false;
    this.wrecked = false;
    this.x = 0;
    this.z = -300;
    this.lane = 0;
    this.speed = 20;
    this.wreckVelX = 0;
    this.wreckVelY = 0;
    this.y = 0;

    const variant = pickTrafficVariant(index);
    this.style = variant.style;
    this.width = variant.width;
    this.length = variant.length;

    const color = TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)];
    this.root = buildCarMesh({
      color,
      width: this.width,
      length: this.length,
      style: this.style,
      isTruck: this.style === 'rig'
    });
    this.root.visible = false;
    this.scene.add(this.root);
  }

  activate(lane, x, z, speed) {
    this.active = true;
    this.nearMissed = false;
    this.wrecked = false;
    this.lane = lane;
    this.x = x;
    this.y = 0;
    this.z = z;
    this.speed = speed;
    this.wreckVelX = 0;
    this.wreckVelY = 0;
    this.root.rotation.set(0, 0, 0);
    this.root.position.set(this.x, 0, this.z);
    this.root.visible = true;
  }

  deactivate() {
    this.active = false;
    this.wrecked = false;
    this.root.visible = false;
  }

  wreck(dir = 1) {
    this.wrecked = true;
    this.wreckVelX = dir * (14 + Math.random() * 8);
    this.wreckVelY = 9 + Math.random() * 5;
  }

  update(dt) {
    if (this.wrecked) {
      this.x += this.wreckVelX * dt;
      this.wreckVelY -= 26 * dt;
      this.y = Math.max(0, this.y + this.wreckVelY * dt);
      this.root.rotation.y += 8 * dt;
      this.root.rotation.z += 5 * dt;
      if (this.z > 35 || Math.abs(this.x) > 30) {
        this.deactivate();
      }
    }
  }

  advance(dt, playerSpeed) {
    const relSpeed = this.wrecked ? playerSpeed * 0.6 : (playerSpeed - this.speed);
    this.z += relSpeed * dt;
    this.root.position.set(this.x, this.y, this.z);
  }
}

export class TrafficPool {
  constructor(scene, size = 18) {
    this.vehicles = [];
    for (let i = 0; i < size; i++) {
      this.vehicles.push(new TrafficVehicle(scene, i));
    }
  }

  acquire() {
    return this.vehicles.find((v) => !v.active) || null;
  }

  getActive() {
    return this.vehicles.filter((v) => v.active);
  }
}
