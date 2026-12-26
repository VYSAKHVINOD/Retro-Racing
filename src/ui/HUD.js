export class HUD {
  constructor(parent) {
    this.el = document.createElement('div');
    this.el.className = 'hud hidden';
    this.el.innerHTML = `
      <div class="hud-tl">
        <div class="score" id="hud-score">0</div>
        <div class="dist" id="hud-dist">0.0 KM</div>
        <div class="combo hidden" id="hud-combo">x1</div>
        <div class="combo-bar hidden" id="hud-combo-bar"><i style="width:100%"></i></div>
      </div>
      <div class="hud-tr">
        <div class="stat credits"><span class="label">$</span><span class="value" id="hud-credits">0</span></div>
        <button class="btn small" id="hud-radio">RADIO</button>
        <button class="btn small" id="hud-pause">II</button>
      </div>
      <div class="hud-bottom">
        <div class="speedo"><span id="hud-speed">0</span> <small>KM/H</small></div>
        <div class="boost-track" id="hud-boost"><i></i></div>
        <div class="boost-label">Boost Charge</div>
      </div>
      <div class="callout-layer" id="hud-callouts"></div>
    `;
    parent.appendChild(this.el);

    this.score = this.el.querySelector('#hud-score');
    this.dist = this.el.querySelector('#hud-dist');
    this.combo = this.el.querySelector('#hud-combo');
    this.comboBar = this.el.querySelector('#hud-combo-bar');
    this.credits = this.el.querySelector('#hud-credits');
    this.speed = this.el.querySelector('#hud-speed');
    this.boost = this.el.querySelector('#hud-boost');
    this.boostInner = this.boost.querySelector('i');
    this.callouts = this.el.querySelector('#hud-callouts');
  }

  show() { this.el.classList.remove('hidden'); }
  hide() { this.el.classList.add('hidden'); }

  update(run, player) {
    this.score.textContent = Math.floor(run.score).toLocaleString();
    this.dist.textContent = run.km.toFixed(2) + ' KM';
    this.credits.textContent = '$' + Math.floor(run.credits).toLocaleString();

    const kmh = Math.round(player.speed * 3.6 * 2.2);
    this.speed.textContent = kmh;

    const charge = player.boostCharge;
    this.boostInner.style.width = charge + '%';
    this.boost.classList.toggle('full', charge >= 100);

    if (run.combo > 1) {
      this.combo.classList.remove('hidden');
      this.comboBar.classList.remove('hidden');
      this.combo.textContent = 'x' + run.combo + ' COMBO';
      const pct = Math.max(0, Math.min(100, (run.comboTimer / 2.4) * 100));
      this.comboBar.querySelector('i').style.width = pct + '%';
    } else {
      this.combo.classList.add('hidden');
      this.comboBar.classList.add('hidden');
    }
  }

  callout(text, type = 'near') {
    const el = document.createElement('div');
    el.className = 'callout ' + type;
    el.textContent = text;
    el.style.left = (30 + Math.random() * 40) + '%';
    el.style.top = (32 + Math.random() * 20) + '%';
    this.callouts.appendChild(el);
    setTimeout(() => el.remove(), 1050);
  }
}