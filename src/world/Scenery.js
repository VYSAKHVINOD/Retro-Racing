import * as THREE from 'three';

export class Scenery {
  constructor(scene, stage, graphics = 'high') {
    this.scene = scene;
    this.stage = stage;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.props = [];
    this.spacing = 24;
    this.numPairs = graphics === 'low' ? 12 : 22;
    this.scrollOffset = 0;
    this._lastTime = performance.now();

    this._geometries = [];
    this._materials = [];
    this._build();
  }

  _trackGeo(g) { this._geometries.push(g); return g; }
  _trackMat(m) { this._materials.push(m); return m; }

  _build() {
    const halfRoad = (this.stage.lanes * 3.6) / 2;
    const type = this.stage.sceneryType || 'palms';

    const trunkGeo = this._trackGeo(new THREE.CylinderGeometry(0.2, 0.34, 6.0, 7));
    const trunkMat = this._trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.9 }));
    const palmLeafGeo = this._trackGeo(new THREE.ConeGeometry(2.4, 1.5, 7));
    const palmLeafMat = this._trackMat(new THREE.MeshStandardMaterial({ color: 0x268c48, roughness: 0.75 }));

    const pineGeo = this._trackGeo(new THREE.ConeGeometry(2.2, 5.2, 7));
    const pineMat = this._trackMat(new THREE.MeshStandardMaterial({ color: 0x1d4d2c, roughness: 0.85 }));
    const snowCapGeo = this._trackGeo(new THREE.ConeGeometry(1.4, 2.4, 7));
    const snowCapMat = this._trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f7fc, roughness: 0.6 }));

    const cactusGeo = this._trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 4.0, 7));
    const cactusMat = this._trackMat(new THREE.MeshStandardMaterial({ color: 0x3b8c52, roughness: 0.85 }));
    const rockGeo = this._trackGeo(new THREE.DodecahedronGeometry(2.4, 0));
    const rockMat = this._trackMat(new THREE.MeshStandardMaterial({ color: 0x8d5239, roughness: 0.95 }));

    const towerGeo = this._trackGeo(new THREE.BoxGeometry(6.0, 24, 6.0));
    const towerMat = this._trackMat(new THREE.MeshStandardMaterial({ color: 0x151c33, roughness: 0.35, metalness: 0.4 }));
    const neonBandGeo = this._trackGeo(new THREE.BoxGeometry(6.2, 0.55, 6.2));
    const neonBandMat = this._trackMat(new THREE.MeshBasicMaterial({ color: 0x00f5d4 }));
    const neonBandMat2 = this._trackMat(new THREE.MeshBasicMaterial({ color: 0xff4d6d }));

    for (let i = 0; i < this.numPairs; i++) {
      for (const side of [-1, 1]) {
        const prop = new THREE.Group();
        const distOut = halfRoad + 6.5 + (i % 3) * 3.8;

        if (type === 'palms') {
          const trunk = new THREE.Mesh(trunkGeo, trunkMat);
          trunk.position.y = 3.0;
          trunk.rotation.z = side * -0.06;
          const crown = new THREE.Mesh(palmLeafGeo, palmLeafMat);
          crown.position.set(side * 0.2, 6.1, 0);
          prop.add(trunk, crown);
        } else if (type === 'pines') {
          const trunk = new THREE.Mesh(trunkGeo, trunkMat);
          trunk.scale.y = 0.45;
          trunk.position.y = 1.2;
          const cone = new THREE.Mesh(pineGeo, pineMat);
          cone.position.y = 4.4;
          const cap = new THREE.Mesh(snowCapGeo, snowCapMat);
          cap.position.y = 5.9;
          prop.add(trunk, cone, cap);
        } else if (type === 'cacti') {
          if (i % 3 === 0) {
            const rock = new THREE.Mesh(rockGeo, rockMat);
            rock.scale.set(1.3, 1.8, 1.1);
            rock.position.y = 1.8;
            prop.add(rock);
          } else {
            const body = new THREE.Mesh(cactusGeo, cactusMat);
            body.position.y = 2.0;
            prop.add(body);
          }
        } else {
          const tower = new THREE.Mesh(towerGeo, towerMat);
          const hScale = 0.75 + ((i * 37) % 10) * 0.1;
          tower.scale.y = hScale;
          tower.position.y = 12 * hScale;
          const band = new THREE.Mesh(neonBandGeo, i % 2 === 0 ? neonBandMat : neonBandMat2);
          band.position.y = 19 * hScale;
          prop.add(tower, band);
        }

        const z = 30 - i * this.spacing;
        prop.position.set(side * distOut, 0, z);
        prop.userData.baseZ = z;
        this.group.add(prop);
        this.props.push(prop);
      }
    }
  }

  update(_playerZ, dtOverride, speedOverride) {
    const now = performance.now();
    const dt = dtOverride ?? Math.min(0.05, Math.max(0.001, (now - this._lastTime) / 1000));
    this._lastTime = now;
    const speed = speedOverride ?? 26;

    const totalLen = this.numPairs * this.spacing;
    this.scrollOffset = (this.scrollOffset + speed * dt * 1.4) % totalLen;

    for (const p of this.props) {
      let z = p.userData.baseZ + this.scrollOffset;
      if (z > 36) z -= totalLen;
      p.position.z = z;
    }
  }

  dispose() {
    this.scene.remove(this.group);
    for (const g of this._geometries) g.dispose();
    for (const m of this._materials) m.dispose();
    this._geometries.length = 0;
    this._materials.length = 0;
  }
}
