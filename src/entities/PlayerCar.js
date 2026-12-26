import { getCarSpec, PAINT_COLORS, buildCarMesh } from './CarModels.js';

export class PlayerCar {
  constructor(scene, carId = 'civic', paintIdx = 0, upgrades = {}) {
    this.scene = scene;
    this.spec = getCarSpec(carId);
    const paint = PAINT_COLORS[paintIdx % PAINT_COLORS.length] || PAINT_COLORS[0];

    const speedLv = upgrades.speed || 0;
    const handlingLv = upgrades.handling || 0;
    const boostLv = upgrades.boost || 0;

    this.maxSpeed = this.spec.maxSpeed + speedLv * 3.5;
    this.accel = this.spec.accel + speedLv * 2.0;
    this.handling = this.spec.handling + handlingLv * 2.5;
    this.boostDuration = this.spec.boostDuration + boostLv * 0.4;

    this.width = this.spec.width;
    this.length = this.spec.length;

    this.x = 0;
    this.velX = 0;
    this.speed = this.maxSpeed * 0.55;
    this.boostCharge = 0;
    this.boostActive = false;
    this.boostTimer = 0;
    this.invincibleTimer = 0;
    this.crashed = false;

    this.root = buildCarMesh({
      color: paint.hex,
      width: this.width,
      length: this.length,
      style: this.spec.style,
      isPlayer: true
    });
    this.scene.add(this.root);
  }

  get speedNorm() {
    return Math.max(0, Math.min(1, this.speed / this.maxSpeed));
  }

  setNightFactor(nightFactor) {
    if (this.root.userData.beamMat) {
      this.root.userData.beamMat.opacity = nightFactor * 0.14;
    }
    if (this.root.userData.headMat) {
      this.root.userData.headMat.emissiveIntensity = 0.6 + nightFactor * 2.2;
    }
  }

  addBoost(amount) {
    if (this.boostActive) return;
    this.boostCharge = Math.min(100, this.boostCharge + amount);
  }

  update(dt, input, laneBounds, boostTriggered) {
    if (this.crashed) {
      this.speed = Math.max(0, this.speed - 45 * dt);
      this.root.rotation.y += 6.5 * dt;
      this.root.rotation.z = Math.sin(this.root.rotation.y) * 0.25;
      return;
    }

    if (this.invincibleTimer > 0) this.invincibleTimer = Math.max(0, this.invincibleTimer - dt);

    if (boostTriggered && !this.boostActive) {
      this.boostActive = true;
      this.boostTimer = this.boostDuration;
      this.boostCharge = 0;
    }

    if (this.boostActive) {
      this.boostTimer -= dt;
      if (this.boostTimer <= 0) {
        this.boostActive = false;
        this.boostTimer = 0;
      }
    }

    const targetTop = this.boostActive ? this.maxSpeed * 1.32 : this.maxSpeed;
    const minCruise = this.maxSpeed * 0.35;

    if (this.boostActive) {
      this.speed += (targetTop - this.speed) * Math.min(1, dt * 5.5);
    } else if (input.brake) {
      this.speed = Math.max(minCruise, this.speed - 42 * dt);
    } else if (input.throttle) {
      this.speed = Math.min(targetTop, this.speed + this.accel * dt);
    } else {
      const cruiseTarget = this.maxSpeed * 0.72;
      if (this.speed < cruiseTarget) {
        this.speed = Math.min(cruiseTarget, this.speed + this.accel * 0.55 * dt);
      } else {
        this.speed = Math.max(cruiseTarget, this.speed - 10 * dt);
      }
    }

    if (!this.boostActive && this.speed > this.maxSpeed * 0.75) {
      this.addBoost(dt * 3.5);
    }

    const steerInput = input.steer || 0;
    const targetVelX = steerInput * this.handling * 0.55;
    this.velX += (targetVelX - this.velX) * Math.min(1, dt * 14);
    this.x += this.velX * dt;

    if (this.x < -laneBounds) {
      this.x = -laneBounds;
      this.velX = Math.max(0, this.velX);
    } else if (this.x > laneBounds) {
      this.x = laneBounds;
      this.velX = Math.min(0, this.velX);
    }

    this.root.position.set(this.x, 0, 0);
    this.root.rotation.y = -this.velX * 0.018;
    this.root.rotation.z = -this.velX * 0.012;
  }

  dispose() {
    this.scene.remove(this.root);
    this.root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }
}
