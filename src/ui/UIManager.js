import { HUD } from './HUD.js';
import { Menus } from './Menus.js';

export class UIManager {
  constructor(game, rootEl) {
    this.game = game;
    this.rootEl = rootEl;
    this.hud = new HUD(rootEl);
    this.menus = new Menus(game, rootEl);

    const pauseBtn = this.hud.el.querySelector('#hud-pause');
    this.radioBtn = this.hud.el.querySelector('#hud-radio');
    if (pauseBtn) pauseBtn.onclick = () => this.game.pause();
    if (this.radioBtn) this.radioBtn.onclick = () => this.game._handleRadioKey();
  }

  showCoverPage() {
    this.hud.hide();
    this.menus.showCoverPage();
  }

  showMainMenu() {
    this.hud.hide();
    this.menus.showMainMenu();
  }

  hideAllPanels() {
    this.menus.hideAll();
  }

  showHUD() {
    this.hud.show();
    this.syncRadioButton();
  }

  syncRadioButton() {
    if (!this.radioBtn) return;
    const on = this.game.save.data.settings.radioOn;
    this.radioBtn.textContent = on ? 'RADIO: ON' : 'RADIO: OFF';
    this.radioBtn.classList.toggle('accent', on);
  }

  updateHUD(run, player) {
    this.hud.update(run, player);
  }

  showPauseMenu() {
    this.menus.showPauseMenu();
  }

  showGameOver(summary) {
    this.hud.hide();
    this.menus.showGameOver(summary);
  }

  callout(text, type = 'near') {
    this.hud.callout(text, type);
  }

  toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    this.rootEl.appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }
}
