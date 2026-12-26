import * as THREE from 'three';

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.sparkGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    this.smokeGeo = new THREE.SphereGeometry(0.35, 6, 6);
    this.sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    this.smokeMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.55 });

    // Weather system
    this.weatherType = 'clear';
    this.weatherCount = 650;
    this.weatherGeo = new THREE.BufferGeometry();
    this.weatherPos = new Float32Array(this.weatherCount * 3);
    for (let i = 0; i < this.weatherCount; i++) {
      this.weatherPos[i * 3] = (Math.random() - 0.5) * 60;
      this.weatherPos[i * 3 + 1] = Math.random() * 24;
      this.weatherPos[i * 3 + 2] = -70 + Math.random() * 85;
    }
    this.weatherGeo.setAttribute('position', new THREE.BufferAttribute(this.weatherPos, 3));
    this.weatherMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.28,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    this.weatherPoints = new THREE.Points(this.weatherGeo, this.weatherMat);
    this.weatherPoints.visible = false;
    this.scene.add(this.weatherPoints);
  }

  setWeather(type = 'clear') {
    this.weatherType = type;
    if (type === 'clear') {
      this.weatherPoints.visible = false;
      return;
    }
    this.weatherPoints.visible = true;
    if (type === 'rain') {
      this.weatherMat.color.setHex(0xa8d8ff);
      this.weatherMat.size = 0.22;
      this.weatherMat.opacity = 0.65;
    } else if (type === 'snow') {
      this.weatherMat.color.setHex(0xffffff);
      this.weatherMat.size = 0.42;
      this.weatherMat.opacity = 0.85;
    } else if (type === 'dust') {
      this.weatherMat.color.setHex(0xf4b982);
      this.weatherMat.size = 0.36;
      this.weatherMat.opacity = 0.42;
    }
  }

  spawnSparks(x, y, z, count = 10, spread = 1.5, speed = 8) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.sparkGeo, this.sparkMat);
      mesh.position.set(
        x + (Math.random() - 0.5) * spread,
        y + Math.random() * 0.4,
        z + (Math.random() - 0.5) * spread
      );
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * speed * 1.4,
        vy: 2 + Math.random() * speed * 0.7,
        vz: (Math.random() - 0.5) * speed,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        gravity: 22
      });
    }
  }

  spawnSmoke(x, y, z, count = 6) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.smokeGeo, this.smokeMat);
      mesh.position.set(x + (Math.random() - 0.5) * 1.2, y, z + (Math.random() - 0.5) * 1.2);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vx: (Math.random() - 0.5) * 3,
        vy: 2.5 + Math.random() * 2.5,
        vz: 4,
        life: 0.6 + Math.random() * 0.4,
        maxLife: 1.0,
        gravity: -1.5,
        grow: 1.8
      });
    }
  }

  update(dt, playerSpeed = 0) {
    // Sparks & smoke
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y = Math.max(0.05, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += (p.vz + playerSpeed * 0.25) * dt;
      const s = p.grow ? (1 + (1 - p.life / p.maxLife) * p.grow) : (p.life / p.maxLife);
      p.mesh.scale.setScalar(Math.max(0.1, s));
    }

    // Weather particles
    if (this.weatherPoints.visible) {
      const pos = this.weatherPos;
      const fallY = this.weatherType === 'rain' ? 32 : this.weatherType === 'snow' ? 6.5 : 1.5;
      const driftX = this.weatherType === 'dust' ? 10 : this.weatherType === 'snow' ? 2.2 : 0.8;
      const forwardZ = Math.max(18, playerSpeed * 1.15);

      for (let i = 0; i < this.weatherCount; i++) {
        const idx = i * 3;
        pos[idx] += driftX * dt;
        pos[idx + 1] -= fallY * dt;
        pos[idx + 2] += forwardZ * dt;

        if (pos[idx + 1] < 0) pos[idx + 1] = 22 + Math.random() * 4;
        if (pos[idx + 2] > 16) pos[idx + 2] = -70 - Math.random() * 15;
        if (pos[idx] > 30) pos[idx] = -30;
      }
      this.weatherGeo.attributes.position.needsUpdate = true;
    }
  }
}
