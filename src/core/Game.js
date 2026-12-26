import * as THREE from 'three';
import { Loop } from './Loop.js';
import { Input } from './Input.js';
import { SaveManager } from '../save/SaveManager.js';
import { Highway } from '../world/Highway.js';
import { Scenery } from '../world/Scenery.js';
import { STAGE_ORDER, getStage } from '../world/Stages.js';
import { PlayerCar } from '../entities/PlayerCar.js';
import { TrafficPool } from '../entities/Traffic.js';
import { ParticleSystem } from '../systems/Particles.js';
import { Spawner } from '../systems/Spawner.js';
import { CollisionSystem } from '../systems/Collision.js';
import { updatePhysics, roadBounds } from '../systems/Physics.js';
import { getDifficulty, computeRuntimeDifficulty } from '../systems/Difficulty.js';
import { Progression } from '../systems/Progression.js';
import { AudioEngine } from '../audio/AudioEngine.js';
import { UIManager } from '../ui/UIManager.js';

export class Game {
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.clock = null;
    this.loop = null;
    this.input = null;
    this.save = null;
    this.audio = null;
    this.ui = null;
    this.progression = null;

    this.highway = null;
    this.scenery = null;
    this.player = null;
    this.trafficPool = null;
    this.spawner = null;
    this.collision = null;
    this.particles = null;

    this.state = 'cover'; // cover | menu | playing | paused | gameover
    this.stage = null;
    this.difficulty = null;
    this.runtimeDiff = null;
    this.timeOfDay = 0.15; // 0..1 cycle: 0=morning, 0.25=noon, 0.55=sunset, 0.8=night

    // run state
    this.run = {
      score: 0, km: 0, credits: 0, xp: 0,
      nearMisses: 0, wrecked: 0, combo: 1, comboTimer: 0,
      speed: 0, elapsed: 0, distance: 0, stageId: 'coastal'
    };

    this.menuOrbit = 0;
    this.cameraShake = 0;
    this.hitStop = 0;

    this._onResize = this._onResize.bind(this);
  }

  async init(progress) {
    this.save = new SaveManager();
    this.progression = new Progression(this.save);
    this.input = new Input();

    // ---- renderer ----
    progress?.(45, 'Creating renderer…');
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this._maxDPR()));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.rootEl.appendChild(this.renderer.domElement);

    // ---- scene ----
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 900);
    this.camera.position.set(0, 4.2, 9.5);
    this.camera.lookAt(0, 1.2, -12);

    // ---- lighting rig (reconfigured per stage) ----
    this.hemi = new THREE.HemisphereLight(0xbfd8ff, 0x334422, 0.7);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.4);
    this.sun.position.set(28, 42, 18);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 160;
    this.sun.shadow.camera.left = -40;
    this.sun.shadow.camera.right = 40;
    this.sun.shadow.camera.top = 40;
    this.sun.shadow.camera.bottom = -40;
    this.scene.add(this.sun);

    this.skyGeo = new THREE.SphereGeometry(600, 24, 16);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { topColor: { value: new THREE.Color(0x3a8ee6) }, bottomColor: { value: new THREE.Color(0xcfe9ff) }, offset: { value: 40 }, exponent: { value: 0.7 } },
      vertexShader: `varying vec3 vWorldPos; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vWorldPos = wp.xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform vec3 topColor; uniform vec3 bottomColor; uniform float offset; uniform float exponent; varying vec3 vWorldPos; void main(){ float h = normalize(vWorldPos + vec3(0.0, offset, 0.0)).y; gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h,0.0), exponent), 0.0)), 1.0); }`
    });
    this.sky = new THREE.Mesh(this.skyGeo, this.skyMat);
    this.scene.add(this.sky);

    this.fog = new THREE.Fog(0x9fd3ff, 120, 420);
    this.scene.fog = this.fog;

    // ---- sun disc & stars for day/noon/night cycle ----
    const sunGeo = new THREE.SphereGeometry(18, 16, 16);
    this.sunDiscMat = new THREE.MeshBasicMaterial({ color: 0xfff2b2, fog: false });
    this.sunDisc = new THREE.Mesh(sunGeo, this.sunDiscMat);
    this.sunDisc.position.set(40, 120, -450);
    this.scene.add(this.sunDisc);

    const starCount = 350;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 520;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 20;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, transparent: true, opacity: 0, fog: false });
    this.stars = new THREE.Points(starGeo, this.starMat);
    this.scene.add(this.stars);

    // ---- systems that don't change per stage ----
    progress?.(65, 'Warming particles…');
    this.particles = new ParticleSystem(this.scene);
    this.collision = new CollisionSystem();
    this.trafficPool = new TrafficPool(this.scene, 16);

    // ---- audio ----
    this.audio = new AudioEngine(this.save);
    this.input.onPause = () => this._handlePauseKey();
    this.input.onRadio = () => this._handleRadioKey();
    this.input.onRestart = () => { if (this.state === 'playing' || this.state === 'gameover') this.startRun(); };

    // ---- UI ----
    progress?.(80, 'Building menus…');
    this.ui = new UIManager(this, document.getElementById('ui-root'));

    // ---- menu background stage ----
    this._configureStage(getStage(this.save.data.selectedStage || 'coastal'));

    // ---- listeners ----
    window.addEventListener('resize', this._onResize);
    this.renderer.domElement.addEventListener('pointerdown', () => {
      this.audio.unlock();
      if (this.save.data.settings.radioOn) this.audio.startRadio();
    }, { once: true });

    progress?.(95, 'Ready');
    this.loop = new Loop((dt) => this._update(dt));
  }

  _maxDPR() {
    const g = this.save.data.settings.graphics;
    if (g === 'low') return 1;
    if (g === 'balanced') return 1.5;
    return 2;
  }

  _configureStage(stage) {
    this.stage = stage;
    this.difficulty = getDifficulty(this.save.data.selectedDifficulty);
    this.runtimeDiff = computeRuntimeDifficulty(this.difficulty, 0, stage.difficulty);

    // colors
    this.fog.color.setHex(stage.fogColor);
    this.fog.near = stage.fogNear;
    this.fog.far = stage.fogFar;
    this.skyMat.uniforms.topColor.value.setHex(stage.skyTop);
    this.skyMat.uniforms.bottomColor.value.setHex(stage.skyBottom);
    this.scene.background = new THREE.Color(stage.skyTop);
    this.hemi.color.setHex(stage.ambientColor);
    this.hemi.intensity = stage.ambientIntensity;
    this.sun.color.setHex(stage.sunColor);
    this.sun.intensity = stage.sunIntensity;

    // rebuild highway + scenery for this stage
    if (this.highway) this.highway.dispose();
    if (this.scenery) this.scenery.dispose();
    this.highway = new Highway(this.scene, stage, this.save.data.settings.graphics);
    this.scenery = new Scenery(this.scene, stage, this.save.data.settings.graphics);
    this.spawner = new Spawner(this.trafficPool, stage);
    this.particles?.setWeather(stage.weather || 'clear');

    // reset traffic
    for (const v of this.trafficPool.vehicles) v.deactivate();

    // ensure background player car for menu
    if (!this.player) {
      const carId = this.save.data.selectedCar || 'civic';
      const up = this.save.data.upgrades[carId] || { speed:0, handling:0, boost:0 };
      this.player = new PlayerCar(this.scene, carId, this.save.data.paint || 0, up);
    }
  }

  rebuildPlayer() {
    if (this.player) this.player.dispose();
    const carId = this.save.data.selectedCar || 'civic';
    const up = this.save.data.upgrades[carId] || { speed:0, handling:0, boost:0 };
    this.player = new PlayerCar(this.scene, carId, this.save.data.paint || 0, up);
    this.player.root.visible = true;
  }

  // ============ STATE TRANSITIONS ============
  start() {
    this.loop.start();
    this.state = 'cover';
    this.ui.showCoverPage();
  }

  enterMainMenu() {
    this.audio.unlock();
    this.audio.playClick();
    this.state = 'menu';
    this.ui.showMainMenu();
  }

  startRun() {
    this.audio.unlock();
    this.audio.playClick();
    this._configureStage(getStage(this.save.data.selectedStage || 'coastal'));
    this.rebuildPlayer();

    // reset run stats
    this.run = {
      score: 0, km: 0, credits: 0, xp: 0,
      nearMisses: 0, wrecked: 0, combo: 1, comboTimer: 0,
      speed: this.player.maxSpeed * 0.55, elapsed: 0, distance: 0,
      stageId: this.stage.id
    };
    this.player.x = 0;
    this.player.velX = 0;
    this.player.speed = this.player.maxSpeed * 0.55;
    this.player.boostCharge = 0;
    this.player.boostActive = false;
    this.player.invincibleTimer = 0;
    this.player.crashed = false;
    this.player.root.rotation.set(0, 0, 0);
    this.player.root.visible = true;
    this.player.root.position.set(0, 0, 0);

    this.spawner.reset();
    for (const v of this.trafficPool.vehicles) { v.deactivate(); v.nearMissed = false; }

    this.timeOfDay = 0.12;
    this._updateDayNightCycle(0);

    this.state = 'playing';
    this.ui.hideAllPanels();
    this.ui.showHUD();

    if (this.save.data.settings.radioOn) this.audio.startRadio();
  }

  pause() {
    if (this.state !== 'playing') return;
    this.state = 'paused';
    this.ui.showPauseMenu();
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = 'playing';
    this.ui.hideAllPanels();
    this.ui.showHUD();
  }

  endRun() {
    this.state = 'gameover';
    this.audio.stopRadio();
    const km = this.run.km;
    const summary = this.progression.commitRun({
      km,
      credits: Math.round(this.run.credits),
      xp: Math.round(this.run.xp),
      nearMisses: this.run.nearMisses,
      wrecked: this.run.wrecked,
      stageId: this.run.stageId,
      difficulty: this.difficulty.id
    });
    this.ui.showGameOver({
      km,
      score: Math.round(this.run.score),
      credits: Math.round(this.run.credits),
      xp: Math.round(this.run.xp),
      nearMisses: this.run.nearMisses,
      wrecked: this.run.wrecked,
      ...summary
    });
  }

  returnToMenu() {
    this.state = 'menu';
    this.audio.stopRadio();
    this.ui.hideAllPanels();
    this.ui.showMainMenu();
    this._configureStage(getStage(this.save.data.selectedStage || 'coastal'));
  }

  _handlePauseKey() {
    if (this.state === 'playing') this.pause();
    else if (this.state === 'paused') this.resume();
  }

  _handleRadioKey() {
    const on = this.audio.toggleRadio();
    this.ui.syncRadioButton();
    this.ui.toast(on ? `Radio: ${this.audio.currentTrackName}` : 'Radio OFF');
  }

  // ============ UPDATE LOOP ============
  _update(dt) {
    // hit-stop pauses gameplay time briefly for crash feel
    if (this.hitStop > 0) {
      this.hitStop -= dt;
      dt *= 0.15;
    }

    this.input.pollGamepad();

    if (this.state === 'playing') {
      this._updatePlaying(dt);
    } else if (this.state === 'cover' || this.state === 'menu' || this.state === 'gameover') {
      this._updateMenu(dt);
    } else if (this.state === 'paused') {
      // frozen
    }

    // camera shake decay
    if (this.cameraShake > 0) this.cameraShake = Math.max(0, this.cameraShake - dt * 4);

    // particles always animate (even paused visuals ok? keep only during playing/menu)
    if (this.state !== 'paused') {
      this.particles.update(dt, this.player ? this.player.speed : 0);
    }

    this.renderer.render(this.scene, this.camera);
  }

  _updateMenu(dt) {
    // gentle orbit camera showing the cruising highway + car
    this.menuOrbit += dt * 0.25;
    const radius = 12;
    const targetX = Math.sin(this.menuOrbit) * 4;
    const targetZ = 11 + Math.cos(this.menuOrbit) * 2;
    this.camera.position.lerp(new THREE.Vector3(targetX, 4.4, targetZ), Math.min(1, dt * 2));
    this.camera.lookAt(0, 1.3, -14);
    this.camera.fov += (62 - this.camera.fov) * Math.min(1, dt * 3);
    this.camera.updateProjectionMatrix();

    // scroll world slowly
    const menuSpeed = 26;
    this.highway.recycle(0, { delta: dt, speed: menuSpeed });
    this.scenery.update(0, dt, menuSpeed);

    // traffic cruises behind
    const laneX = (l) => this.highway.laneX(l);
    this.spawner.update(dt, 0, menuSpeed, this.runtimeDiff, laneX);
    for (const v of this.trafficPool.vehicles) {
      if (v.active) {
        v.advance(dt, menuSpeed);
        if (v.z > 40) { v.deactivate(); v.nearMissed = false; }
      }
    }

    // player idle bob
    if (this.player) {
      this.player.root.position.set(Math.sin(this.menuOrbit * 1.3) * 1.8, 0, 0);
      this.player.root.rotation.y = Math.sin(this.menuOrbit) * 0.15;
    }
    this.audio.updateEngine(0.15, false);
  }

  _updatePlaying(dt) {
    if (this.hitStop > 0) {
      // handled above
    }
    const player = this.player;
    if (!player) return;

    const lanes = this.stage.lanes;
    const laneX = (l) => this.highway.laneX(l);
    const bounds = roadBounds(lanes, this.highway.laneWidth);

    // difficulty ramps with distance
    this.runtimeDiff = computeRuntimeDifficulty(this.difficulty, this.run.km, this.stage.difficulty);

    const prevBoost = player.boostActive;
    const boostTriggered = this.input.boost && player.boostCharge >= 100 && !player.boostActive;
    updatePhysics(player, dt, this.input, bounds, {
      onBoostActivate: () => {
        this.audio.playBoostRoar();
        this.ui.callout('OVERDRIVE!', 'boost');
        this.cameraShake = 0.35;
        this._fovPunch();
      }
    });

    // distance + speed bookkeeping
    this.run.elapsed += dt;
    const speed = player.speed;
    this.run.distance += speed * dt;
    this.run.km = this.run.distance / 1000 * 0.1; // scale to pleasing "km"
    this.run.speed = speed;

    // score
    const speedScore = speed * dt * 1.3 * (player.boostActive ? 2 : 1) * this.runtimeDiff.scoreMul;
    this.run.score += speedScore;
    this.run.credits += dt * (speed * 0.07) * (player.boostActive ? 1.5 : 1);

    // combo decay
    if (this.run.comboTimer > 0) {
      this.run.comboTimer -= dt;
      if (this.run.comboTimer <= 0) {
        this.run.combo = 1;
        this.run.comboTimer = 0;
      }
    }

    // highway + scenery scroll
    this.highway.recycle(player.root.position.z, { delta: dt, speed });
    this.scenery.update(player.root.position.z, dt, speed);

    // traffic
    this.spawner.update(dt, player.root.position.z, speed, this.runtimeDiff, laneX);
    for (const v of this.trafficPool.vehicles) {
      if (!v.active) continue;
      v.update(dt, player.root.position.z, lanes, laneX, this.runtimeDiff);
      v.advance(dt, speed);
      if (v.z > player.root.position.z + 28 && !v.wrecked) { v.deactivate(); v.nearMissed = false; }
    }

    // collisions & near miss
    const activeTraffic = this.trafficPool.getActive();
    this.collision.check(player, activeTraffic, this.runtimeDiff, {
      onNearMiss: (v, quality) => {
        this.run.nearMisses++;
        this.run.combo = Math.min(9, this.run.combo + 1);
        this.run.comboTimer = 2.4;
        const charge = 14 + quality * 16;
        player.addBoost(charge);
        const bonus = Math.round(18 * quality * this.run.combo);
        this.run.credits += bonus * 0.5;
        this.run.xp += Math.round(6 + quality * 8);
        this.run.score += bonus * 2;
        this.audio.playNearMiss(this.run.combo);
        this.cameraShake = Math.max(this.cameraShake, 0.12);
        this.ui.callout('NEAR MISS!', 'near');
        if (this.run.combo > 1) this.ui.callout(`x${this.run.combo} COMBO!`, 'combo');
        this.particles.spawnSparks(player.x, 0.5, -1, 5, 1, 5);
      },
      onRam: (v) => {
        this.run.wrecked++;
        const bonus = 65 * this.run.combo;
        this.run.credits += bonus;
        this.run.xp += 14;
        this.run.score += bonus * 2;
        this.audio.playRam();
        this.cameraShake = 0.5;
        this.hitStop = 0.045;
        this.ui.callout(`SMASH +$${bonus}!`, 'ram');
        this.particles.spawnSparks(v.x, 1.0, v.z, 16, 2, 12);
        this.particles.spawnSmoke(v.x, 1.2, v.z, 6);
      },
      onGraze: (v, px) => {
        this.audio.playClick();
        this.cameraShake = 0.25;
        this.particles.spawnSparks(px + (v.x - px) * 0.5, 0.6, 0, 10, 0, 8);
        this.ui.callout('GRAZE!', 'near');
        player.boostCharge = Math.max(0, player.boostCharge - 10);
      },
      onCrash: (v) => {
        this.audio.playCrash();
        this.cameraShake = 1.0;
        this.hitStop = 0.06;
        this.particles.spawnSparks(player.x, 0.8, 0, 26, 2, 14);
        this.particles.spawnSmoke(player.x, 1.0, 0, 10);
        // dramatic slow-mo handled by crash state
        setTimeout(() => { if (this.state === 'playing') this.endRun(); }, 1400);
        this.ui.callout('CRASH!', 'ram');
      }
    });

    // engine sound + camera + day/noon/night cycle
    this._updateDayNightCycle(dt);
    this.audio.updateEngine(player.speedNorm, player.boostActive);
    this._updateChaseCamera(dt, player);
    this.ui.updateHUD(this.run, player);
  }

  _updateDayNightCycle(dt) {
    if (!this.stage) return;
    // Full day -> noon -> sunset -> night cycle every ~75 seconds
    this.timeOfDay = (this.timeOfDay + dt / 75) % 1;
    const t = this.timeOfDay;

    // sunHeight: +1 at noon (t=0.25), 0 at sunrise/sunset (t=0, 0.5), -1 at midnight (t=0.75)
    const angle = t * Math.PI * 2;
    const sunHeight = Math.sin(angle);
    const dayFactor = Math.max(0, sunHeight);
    const sunsetFactor = Math.max(0, 1 - Math.abs(sunHeight) * 3.2);
    const nightFactor = Math.max(0, -sunHeight);

    const baseTop = new THREE.Color(this.stage.skyTop);
    const baseBot = new THREE.Color(this.stage.skyBottom);
    const baseFog = new THREE.Color(this.stage.fogColor);

    const noonTop = baseTop.clone().lerp(new THREE.Color(0x3a9cff), 0.35);
    const noonBot = baseBot.clone().lerp(new THREE.Color(0xeef8ff), 0.35);
    const sunsetTop = new THREE.Color(0x33144a);
    const sunsetBot = new THREE.Color(0xff6b4a);
    const nightTop = new THREE.Color(0x040712);
    const nightBot = new THREE.Color(0x111a33);

    const skyTop = baseTop.clone().lerp(noonTop, dayFactor * 0.8);
    const skyBot = baseBot.clone().lerp(noonBot, dayFactor * 0.8);
    skyTop.lerp(sunsetTop, sunsetFactor * 0.85);
    skyBot.lerp(sunsetBot, sunsetFactor * 0.85);
    skyTop.lerp(nightTop, Math.min(1, nightFactor * 1.15));
    skyBot.lerp(nightBot, Math.min(1, nightFactor * 1.15));

    this.skyMat.uniforms.topColor.value.copy(skyTop);
    this.skyMat.uniforms.bottomColor.value.copy(skyBot);
    this.scene.background.copy(skyTop);

    const fogCol = baseFog.clone().lerp(new THREE.Color(0xff7d54), sunsetFactor * 0.7).lerp(new THREE.Color(0x090d1a), nightFactor * 0.9);
    this.fog.color.copy(fogCol);

    this.hemi.intensity = 0.25 + dayFactor * 0.65 + sunsetFactor * 0.2;
    this.sun.intensity = 0.2 + dayFactor * 1.45 + sunsetFactor * 0.5;
    this.sun.position.set(Math.cos(angle) * 60, Math.max(8, sunHeight * 75 + 20), 20);
    this.sun.color.setHex(0xffffff).lerp(new THREE.Color(0xff8c42), sunsetFactor).lerp(new THREE.Color(0x6c8cff), nightFactor);

    if (this.sunDisc) {
      this.sunDisc.position.set(Math.cos(angle) * 140, sunHeight * 190 + 35, -450);
      this.sunDisc.visible = sunHeight > -0.15;
      this.sunDiscMat.color.setHex(0xfff4c2).lerp(new THREE.Color(0xff5e3a), sunsetFactor);
    }
    if (this.starMat) {
      this.starMat.opacity = Math.max(0, nightFactor * 0.95);
    }

    this.highway?.setNightFactor(nightFactor);
    this.player?.setNightFactor(nightFactor);
  }

  _updateChaseCamera(dt, player) {
    const speedNorm = player.speedNorm;
    const fovTarget = 62 + speedNorm * 14 + (player.boostActive ? 12 : 0);
    this.camera.fov += (fovTarget - this.camera.fov) * Math.min(1, dt * 4);
    this.camera.updateProjectionMatrix();

    // lateral follow with lag
    const camX = player.x * 0.55;
    const shake = this.cameraShake;
    const sx = (Math.random() - 0.5) * shake * 0.8;
    const sy = (Math.random() - 0.5) * shake * 0.8;
    this.camera.position.x += (camX + sx - this.camera.position.x) * Math.min(1, dt * 5);
    this.camera.position.y += ((4.2 + sy) - this.camera.position.y) * Math.min(1, dt * 5);
    this.camera.position.z = 9.5;
    this.camera.lookAt(player.x * 0.35, 1.3, -14);
  }

  _fovPunch() {
    this.camera.fov += 6;
    this.camera.updateProjectionMatrix();
  }

  _onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this._maxDPR()));
  }
}