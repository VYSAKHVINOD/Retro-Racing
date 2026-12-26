import { CAR_MODELS, CAR_ORDER, PAINT_COLORS, getVehiclePreviewSVG } from '../entities/CarModels.js';
import { STAGES, STAGE_ORDER } from '../world/Stages.js';
import { DIFFICULTIES, DIFFICULTY_ORDER } from '../systems/Difficulty.js';

export class Menus {
  constructor(game, rootEl) {
    this.game = game;
    this.rootEl = rootEl;
    this.overlay = document.createElement('div');
    this.overlay.className = 'menus-root';
    this.rootEl.appendChild(this.overlay);
  }

  hideAll() {
    this.overlay.innerHTML = '';
  }

  showCoverPage() {
    this.overlay.innerHTML = `
      <div class="cover-screen">
        <div class="cover-center">
          <div class="cover-badge">OUTRUN ARCADE EDITION</div>
          <div class="cover-title">RETRO RACING</div>
          <div class="cover-sub">Dynamic Day-to-Night Highways • Extreme Climates • Overdrive Turbo</div>
          <button class="btn primary cover-cta" id="btn-enter">START</button>
          <div class="cover-hint">Click START or press Enter / Space</div>
        </div>
      </div>
    `;
    const enter = () => {
      window.removeEventListener('keydown', onKey);
      this.game.enterMainMenu();
    };
    const onKey = (e) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        enter();
      }
    };
    window.addEventListener('keydown', onKey);
    this.overlay.querySelector('#btn-enter').onclick = enter;
  }

  showMainMenu() {
    const d = this.game.save.data;
    const car = CAR_MODELS[d.selectedCar] || CAR_MODELS.civic;
    const stage = STAGES[d.selectedStage] || STAGES.coastal;

    this.overlay.innerHTML = `
      <div class="menu-screen">
        <div class="menu-header">
          <div class="brand-title">RETRO RACING</div>
          <div class="profile-pills">
            <div class="pill">LVL <strong>${d.level}</strong></div>
            <div class="pill">BEST <strong>${d.bestKm.toFixed(2)} KM</strong></div>
            <div class="pill">CREDITS <strong>$${d.credits.toLocaleString()}</strong></div>
          </div>
        </div>

        <div class="menu-footer">
          <div class="pill">${car.name} • ${stage.name} (${stage.climate}) • ${DIFFICULTIES[d.selectedDifficulty]?.name || 'Arcade'}</div>
          <div class="menu-actions">
            <button class="btn primary" id="btn-play">START GAME</button>
            <button class="btn" id="btn-stages">MAPS</button>
            <button class="btn" id="btn-garage">GARAGE</button>
            <button class="btn" id="btn-settings">OPTIONS</button>
          </div>
          <div class="controls-hint">A/D or Arrows: Steer • W/Up: Gas • S/Down: Brake • Space/Shift: Overdrive • M: Radio • P/Esc: Pause</div>
        </div>
      </div>
    `;

    this.overlay.querySelector('#btn-play').onclick = () => this.game.startRun();
    this.overlay.querySelector('#btn-garage').onclick = () => { this.game.audio.playClick(); this.showGarage(); };
    this.overlay.querySelector('#btn-stages').onclick = () => { this.game.audio.playClick(); this.showStages(); };
    this.overlay.querySelector('#btn-settings').onclick = () => { this.game.audio.playClick(); this.showSettings(); };
  }

  showGarage() {
    const d = this.game.save.data;
    const paintHex = (PAINT_COLORS[d.paint % PAINT_COLORS.length] || PAINT_COLORS[0]).hex;
    const carCards = CAR_ORDER.map((id) => {
      const c = CAR_MODELS[id];
      const unlocked = d.unlockedCars.includes(id);
      const selected = d.selectedCar === id;
      const up = this.game.save.data.upgrades[id] || { speed: 0, handling: 0, boost: 0 };
      const topKmh = Math.round((c.maxSpeed + up.speed * 3.5) * 3.6 * 2.2);
      const accelVal = c.accel + up.speed * 2;
      const handVal = c.handling + up.handling * 2.5;
      const boostVal = (c.boostDuration + up.boost * 0.4).toFixed(1);

      return `
        <div class="card ${selected ? 'selected' : ''}">
          <div class="card-top">
            <span class="type-badge">${c.type}</span>
            <h3>${c.name}</h3>
          </div>
          <div class="car-thumb">${getVehiclePreviewSVG(c.style, paintHex)}</div>
          <p>${c.desc}</p>
          <div class="stat-row"><span>Top Speed</span><span>${topKmh} KM/H</span></div>
          <div class="stat-bar"><i style="width:${Math.min(100, topKmh / 650 * 100)}%"></i></div>
          <div class="stat-row"><span>Acceleration</span><span>${accelVal}</span></div>
          <div class="stat-bar"><i style="width:${Math.min(100, accelVal / 46 * 100)}%"></i></div>
          <div class="stat-row"><span>Handling</span><span>${Math.round(handVal)}</span></div>
          <div class="stat-bar"><i style="width:${Math.min(100, handVal / 46 * 100)}%"></i></div>
          <div class="stat-row"><span>Overdrive</span><span>${boostVal}s</span></div>
          ${unlocked
            ? `<button class="btn ${selected ? 'accent' : ''}" data-select-car="${id}">${selected ? 'SELECTED' : 'SELECT'}</button>`
            : `<button class="btn primary" data-buy-car="${id}" ${d.credits < c.cost ? 'disabled' : ''}>UNLOCK $${c.cost}</button>`
          }
        </div>
      `;
    }).join('');

    const curCar = d.selectedCar;
    const curUp = d.upgrades[curCar] || { speed: 0, handling: 0, boost: 0 };
    const upCost = (lv) => 150 + lv * 150;

    const swatches = PAINT_COLORS.map((p, idx) => `
      <button class="swatch ${d.paint === idx ? 'active' : ''}" data-paint="${idx}" style="background:#${p.hex.toString(16).padStart(6, '0')}" title="${p.name}"></button>
    `).join('');

    this.overlay.innerHTML = `
      <div class="modal-backdrop">
        <div class="panel">
          <div class="panel-head">
            <h2>Garage — $${d.credits.toLocaleString()}</h2>
            <button class="btn small" id="btn-close">CLOSE</button>
          </div>
          <div class="grid">${carCards}</div>
          <div class="card">
            <h3>Paint & Upgrades (${CAR_MODELS[curCar]?.name})</h3>
            <div class="swatches">${swatches}</div>
            <div class="grid">
              <button class="btn small" data-up="speed" ${curUp.speed >= 5 || d.credits < upCost(curUp.speed) ? 'disabled' : ''}>
                Engine Lv.${curUp.speed}/5 (${curUp.speed >= 5 ? 'MAX' : '$' + upCost(curUp.speed)})
              </button>
              <button class="btn small" data-up="handling" ${curUp.handling >= 5 || d.credits < upCost(curUp.handling) ? 'disabled' : ''}>
                Tires Lv.${curUp.handling}/5 (${curUp.handling >= 5 ? 'MAX' : '$' + upCost(curUp.handling)})
              </button>
              <button class="btn small" data-up="boost" ${curUp.boost >= 5 || d.credits < upCost(curUp.boost) ? 'disabled' : ''}>
                Nitro Lv.${curUp.boost}/5 (${curUp.boost >= 5 ? 'MAX' : '$' + upCost(curUp.boost)})
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.overlay.querySelector('#btn-close').onclick = () => this.showMainMenu();

    this.overlay.querySelectorAll('[data-select-car]').forEach((b) => {
      b.onclick = () => {
        this.game.save.setSelectedCar(b.dataset.selectCar);
        this.game.rebuildPlayer();
        this.showGarage();
      };
    });

    this.overlay.querySelectorAll('[data-buy-car]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.buyCar;
        const cost = CAR_MODELS[id].cost;
        if (this.game.save.data.credits >= cost) {
          this.game.save.addCredits(-cost);
          this.game.save.unlockCar(id);
          this.game.save.setSelectedCar(id);
          this.game.rebuildPlayer();
          this.showGarage();
        }
      };
    });

    this.overlay.querySelectorAll('[data-paint]').forEach((b) => {
      b.onclick = () => {
        this.game.save.setPaint(Number(b.dataset.paint));
        this.game.rebuildPlayer();
        this.showGarage();
      };
    });

    this.overlay.querySelectorAll('[data-up]').forEach((b) => {
      b.onclick = () => {
        const type = b.dataset.up;
        const lv = this.game.save.getUpgrade(curCar, type);
        const cost = upCost(lv);
        if (lv < 5 && this.game.save.data.credits >= cost) {
          this.game.save.addCredits(-cost);
          this.game.save.setUpgrade(curCar, type, lv + 1);
          this.game.rebuildPlayer();
          this.showGarage();
        }
      };
    });
  }

  showStages() {
    const d = this.game.save.data;
    const stageCards = STAGE_ORDER.map((id) => {
      const s = STAGES[id];
      const unlocked = d.unlockedStages.includes(id);
      const selected = d.selectedStage === id;
      return `
        <div class="card ${selected ? 'selected' : ''}">
          <h3>${s.name}</h3>
          <p>${s.desc}</p>
          <p style="color:var(--accent2);font-weight:700;">Climate: ${s.climate} • ${s.lanes} Lanes</p>
          ${unlocked
            ? `<button class="btn ${selected ? 'accent' : ''}" data-select-stage="${id}">${selected ? 'SELECTED' : 'SELECT'}</button>`
            : `<button class="btn primary" data-buy-stage="${id}" ${d.credits < s.unlockCost ? 'disabled' : ''}>UNLOCK $${s.unlockCost}</button>`
          }
        </div>
      `;
    }).join('');

    const diffBtns = DIFFICULTY_ORDER.map((id) => {
      const df = DIFFICULTIES[id];
      const active = d.selectedDifficulty === id;
      return `<button class="btn small ${active ? 'accent' : ''}" data-diff="${id}">${df.name} (${df.scoreMul}x)</button>`;
    }).join('');

    this.overlay.innerHTML = `
      <div class="modal-backdrop">
        <div class="panel">
          <div class="panel-head">
            <h2>Select Map — $${d.credits.toLocaleString()}</h2>
            <button class="btn small" id="btn-close">CLOSE</button>
          </div>
          <div class="grid">${stageCards}</div>
          <div class="card">
            <h3>Difficulty</h3>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">${diffBtns}</div>
          </div>
        </div>
      </div>
    `;

    this.overlay.querySelector('#btn-close').onclick = () => this.showMainMenu();
    this.overlay.querySelectorAll('[data-select-stage]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.selectStage;
        this.game.save.setSelectedStage(id);
        this.game._configureStage(STAGES[id]);
        this.showStages();
      };
    });
    this.overlay.querySelectorAll('[data-buy-stage]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.buyStage;
        const cost = STAGES[id].unlockCost;
        if (this.game.save.data.credits >= cost) {
          this.game.save.addCredits(-cost);
          this.game.save.unlockStage(id);
          this.game.save.setSelectedStage(id);
          this.game._configureStage(STAGES[id]);
          this.showStages();
        }
      };
    });
    this.overlay.querySelectorAll('[data-diff]').forEach((b) => {
      b.onclick = () => {
        this.game.save.setDifficulty(b.dataset.diff);
        this.showStages();
      };
    });
  }

  showSettings() {
    const s = this.game.save.data.settings;
    this.overlay.innerHTML = `
      <div class="modal-backdrop">
        <div class="panel narrow">
          <div class="panel-head">
            <h2>Settings</h2>
            <button class="btn small" id="btn-close">CLOSE</button>
          </div>
          <div class="row-setting">
            <span>Master Volume</span>
            <input type="range" id="set-vol" min="0" max="1" step="0.05" value="${s.masterVolume}">
          </div>
          <div class="row-setting">
            <span>Engine SFX</span>
            <button class="btn small ${s.engineSfx ? 'accent' : ''}" id="set-engine">${s.engineSfx ? 'ON' : 'OFF'}</button>
          </div>
          <div class="row-setting">
            <span>Synth Radio</span>
            <button class="btn small ${s.radioOn ? 'accent' : ''}" id="set-radio">${s.radioOn ? 'ON' : 'OFF'}</button>
          </div>
          <div class="row-setting">
            <span>Graphics</span>
            <select id="set-gfx" class="btn small">
              <option value="low" ${s.graphics === 'low' ? 'selected' : ''}>Low</option>
              <option value="balanced" ${s.graphics === 'balanced' ? 'selected' : ''}>Balanced</option>
              <option value="high" ${s.graphics === 'high' ? 'selected' : ''}>High</option>
            </select>
          </div>
          <button class="btn" id="btn-reset-save" style="margin-top:8px;color:#ff4d6d;">Reset Save Data</button>
        </div>
      </div>
    `;

    this.overlay.querySelector('#btn-close').onclick = () => this.showMainMenu();
    this.overlay.querySelector('#set-vol').oninput = (e) => {
      const v = Number(e.target.value);
      this.game.save.setSetting('masterVolume', v);
      this.game.audio.setVolume(v);
    };
    this.overlay.querySelector('#set-engine').onclick = () => {
      this.game.save.setSetting('engineSfx', !s.engineSfx);
      this.showSettings();
    };
    this.overlay.querySelector('#set-radio').onclick = () => {
      this.game.audio.toggleRadio();
      this.showSettings();
    };
    this.overlay.querySelector('#set-gfx').onchange = (e) => {
      this.game.save.setSetting('graphics', e.target.value);
      this.game._onResize();
    };
    this.overlay.querySelector('#btn-reset-save').onclick = () => {
      this.game.save.reset();
      this.game.rebuildPlayer();
      this.showMainMenu();
    };
  }

  showPauseMenu() {
    this.overlay.innerHTML = `
      <div class="modal-backdrop">
        <div class="panel narrow">
          <div class="panel-head"><h2>Paused</h2></div>
          <button class="btn primary" id="btn-resume">RESUME</button>
          <button class="btn" id="btn-restart">RESTART</button>
          <button class="btn" id="btn-menu">MAIN MENU</button>
        </div>
      </div>
    `;
    this.overlay.querySelector('#btn-resume').onclick = () => this.game.resume();
    this.overlay.querySelector('#btn-restart').onclick = () => this.game.startRun();
    this.overlay.querySelector('#btn-menu').onclick = () => this.game.returnToMenu();
  }

  showGameOver(summary) {
    this.overlay.innerHTML = `
      <div class="modal-backdrop">
        <div class="panel narrow">
          <div class="panel-head">
            <h2>Run Complete</h2>
            ${summary.isRecord ? '<span class="pill" style="color:#ffd166;">NEW RECORD!</span>' : ''}
          </div>
          <div class="stat-row"><span>Distance</span><strong>${summary.km.toFixed(2)} KM</strong></div>
          <div class="stat-row"><span>Score</span><strong>${summary.score.toLocaleString()}</strong></div>
          <div class="stat-row"><span>Credits Earned</span><strong style="color:#ffd166;">+$${summary.credits.toLocaleString()}</strong></div>
          <div class="stat-row"><span>Near Misses</span><strong>${summary.nearMisses}</strong></div>
          <div class="stat-row"><span>Wrecked</span><strong>${summary.wrecked}</strong></div>
          ${summary.leveledUp ? `<div class="pill" style="text-align:center;color:#00f5d4;">LEVEL UP! Level ${summary.level}</div>` : ''}
          <button class="btn primary" id="btn-again">RACE AGAIN</button>
          <button class="btn" id="btn-menu">MAIN MENU</button>
        </div>
      </div>
    `;
    this.overlay.querySelector('#btn-again').onclick = () => this.game.startRun();
    this.overlay.querySelector('#btn-menu').onclick = () => this.game.returnToMenu();
  }
}
