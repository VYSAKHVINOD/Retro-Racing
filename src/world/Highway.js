import * as THREE from 'three';

function makeAsphaltTexture(baseHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const col = new THREE.Color(baseHex);
  ctx.fillStyle = `#${col.getHexString()}`;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle asphalt grain
  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${0.04 + Math.random() * 0.05})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 48);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class Highway {
  constructor(scene, stage, graphics = 'high') {
    this.scene = scene;
    this.stage = stage;
    this.laneWidth = 3.6;
    this.lanes = stage.lanes || 4;
    this.roadWidth = this.lanes * this.laneWidth;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.dashRows = [];
    this.lamps = [];
    this.lampBulbs = [];
    this.dashSpacing = 14;
    this.numDashRows = 36;
    this.lampSpacing = 36;
    this.numLamps = 14;
    this.scrollOffset = 0;
    this.lampOffset = 0;

    this._geometries = [];
    this._materials = [];
    this._textures = [];

    this._build(graphics);
  }

  _trackGeo(g) { this._geometries.push(g); return g; }
  _trackMat(m) { this._materials.push(m); return m; }
  _trackTex(t) { this._textures.push(t); return t; }

  _build(graphics) {
    const length = 620;
    const centerZ = -220;

    // Ground plane
    const groundGeo = this._trackGeo(new THREE.PlaneGeometry(540, length));
    const groundMat = this._trackMat(new THREE.MeshStandardMaterial({
      color: this.stage.groundColor,
      roughness: 0.95,
      metalness: 0.0
    }));
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.05, centerZ);
    ground.receiveShadow = graphics !== 'low';
    this.group.add(ground);

    // Shoulders
    const shoulderW = this.roadWidth + 4.8;
    const shGeo = this._trackGeo(new THREE.PlaneGeometry(shoulderW, length));
    const shMat = this._trackMat(new THREE.MeshStandardMaterial({
      color: this.stage.shoulderColor,
      roughness: 0.85,
      metalness: 0.05
    }));
    const shoulder = new THREE.Mesh(shGeo, shMat);
    shoulder.rotation.x = -Math.PI / 2;
    shoulder.position.set(0, -0.02, centerZ);
    shoulder.receiveShadow = graphics !== 'low';
    this.group.add(shoulder);

    // Asphalt road with procedural grain & climate roughness (wet vs dry)
    this.roadTex = this._trackTex(makeAsphaltTexture(this.stage.roadColor));
    const roadGeo = this._trackGeo(new THREE.PlaneGeometry(this.roadWidth, length));
    const roadMat = this._trackMat(new THREE.MeshStandardMaterial({
      map: this.roadTex,
      roughness: this.stage.roadRoughness ?? 0.75,
      metalness: this.stage.weather === 'rain' ? 0.35 : 0.08
    }));
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, centerZ);
    road.receiveShadow = graphics !== 'low';
    this.group.add(road);

    // Outer edge lines
    const edgeGeo = this._trackGeo(new THREE.PlaneGeometry(0.24, length));
    const edgeMat = this._trackMat(new THREE.MeshBasicMaterial({ color: this.stage.stripeColor }));
    for (const side of [-1, 1]) {
      const edge = new THREE.Mesh(edgeGeo, edgeMat);
      edge.rotation.x = -Math.PI / 2;
      edge.position.set(side * (this.roadWidth / 2 - 0.16), 0.01, centerZ);
      this.group.add(edge);
    }

    // Guardrails + posts
    const railGeo = this._trackGeo(new THREE.BoxGeometry(0.32, 0.42, length));
    const railMat = this._trackMat(new THREE.MeshStandardMaterial({ color: 0xc2ccd9, metalness: 0.55, roughness: 0.4 }));
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(side * (this.roadWidth / 2 + 1.25), 0.52, centerZ);
      this.group.add(rail);
    }

    // Dashed lane dividers
    const dashGeo = this._trackGeo(new THREE.PlaneGeometry(0.2, 5.4));
    const dashMat = this._trackMat(new THREE.MeshBasicMaterial({ color: this.stage.stripeColor }));
    for (let r = 0; r < this.numDashRows; r++) {
      const rowGroup = new THREE.Group();
      for (let l = 1; l < this.lanes; l++) {
        const x = -this.roadWidth / 2 + l * this.laneWidth;
        const dash = new THREE.Mesh(dashGeo, dashMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(x, 0.015, 0);
        rowGroup.add(dash);
      }
      rowGroup.position.z = 30 - r * this.dashSpacing;
      this.group.add(rowGroup);
      this.dashRows.push(rowGroup);
    }

    // Highway streetlamps (glow at night!)
    const poleGeo = this._trackGeo(new THREE.CylinderGeometry(0.09, 0.13, 6.8, 6));
    const armGeo = this._trackGeo(new THREE.BoxGeometry(1.8, 0.12, 0.14));
    const poleMat = this._trackMat(new THREE.MeshStandardMaterial({ color: 0x3b4252, metalness: 0.6, roughness: 0.4 }));
    const bulbGeo = this._trackGeo(new THREE.BoxGeometry(0.65, 0.14, 0.35));
    this.lampMat = this._trackMat(new THREE.MeshStandardMaterial({
      color: 0xfff0c2,
      emissive: 0xffd27d,
      emissiveIntensity: 0.1
    }));

    for (let i = 0; i < this.numLamps; i++) {
      const pair = new THREE.Group();
      for (const side of [-1, 1]) {
        const lamp = new THREE.Group();
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.y = 3.4;
        const arm = new THREE.Mesh(armGeo, poleMat);
        arm.position.set(-side * 0.85, 6.75, 0);
        const bulb = new THREE.Mesh(bulbGeo, this.lampMat);
        bulb.position.set(-side * 1.5, 6.66, 0);
        lamp.add(pole, arm, bulb);
        lamp.position.x = side * (this.roadWidth / 2 + 2.2);
        pair.add(lamp);
      }
      pair.position.z = 25 - i * this.lampSpacing;
      this.group.add(pair);
      this.lamps.push(pair);
    }
  }

  setNightFactor(nightFactor) {
    if (this.lampMat) {
      this.lampMat.emissiveIntensity = 0.08 + nightFactor * 2.2;
    }
  }

  laneX(laneIndex) {
    const clamped = Math.max(0, Math.min(this.lanes - 1, laneIndex));
    return -this.roadWidth / 2 + this.laneWidth * (clamped + 0.5);
  }

  recycle(_playerZ, opts = {}) {
    const dt = opts.delta ?? 0.016;
    const speed = opts.speed ?? 25;
    const advance = speed * dt * 1.4;
    this.scrollOffset = (this.scrollOffset + advance) % this.dashSpacing;
    this.lampOffset = (this.lampOffset + advance) % this.lampSpacing;

    if (this.roadTex) {
      this.roadTex.offset.y -= advance * 0.078;
    }

    for (let i = 0; i < this.dashRows.length; i++) {
      const baseZ = 30 - i * this.dashSpacing;
      this.dashRows[i].position.z = baseZ + this.scrollOffset;
    }

    for (let i = 0; i < this.lamps.length; i++) {
      const baseZ = 25 - i * this.lampSpacing;
      this.lamps[i].position.z = baseZ + this.lampOffset;
    }
  }

  dispose() {
    this.scene.remove(this.group);
    for (const g of this._geometries) g.dispose();
    for (const m of this._materials) m.dispose();
    for (const t of this._textures) t.dispose();
    this._geometries.length = 0;
    this._materials.length = 0;
    this._textures.length = 0;
  }
}
