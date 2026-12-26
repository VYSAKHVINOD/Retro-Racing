export class Input {
  constructor() {
    this.keys = new Set();
    this.steer = 0;
    this.throttle = false;
    this.brake = false;
    this.boost = false;

    this.touchSteer = 0;
    this.touchBoost = false;
    this.touchBrake = false;

    this.onPause = null;
    this.onRadio = null;
    this.onRestart = null;

    this._prevPadPause = false;
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', () => {
      this.keys.clear();
      this._recompute();
    });
  }

  _onKeyDown(e) {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    if (!this.keys.has(code)) {
      if (code === 'Escape' || code === 'KeyP') this.onPause?.();
      if (code === 'KeyM') this.onRadio?.();
      if (code === 'KeyR') this.onRestart?.();
    }
    this.keys.add(code);
    this._recompute();
  }

  _onKeyUp(e) {
    this.keys.delete(e.code);
    this._recompute();
  }

  _recompute() {
    const left = this.keys.has('ArrowLeft') || this.keys.has('KeyA');
    const right = this.keys.has('ArrowRight') || this.keys.has('KeyD');
    let steer = 0;
    if (left) steer -= 1;
    if (right) steer += 1;
    if (this.touchSteer !== 0) steer = this.touchSteer;
    this.steer = steer;

    this.throttle = this.keys.has('ArrowUp') || this.keys.has('KeyW');
    this.brake = this.keys.has('ArrowDown') || this.keys.has('KeyS') || this.touchBrake;
    this.boost = this.keys.has('Space') || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.touchBoost;
  }

  pollGamepad() {
    this._recompute();
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (!pad) return;

    const axisX = Math.abs(pad.axes[0] || 0) > 0.15 ? pad.axes[0] : 0;
    if (axisX !== 0) this.steer = Math.max(-1, Math.min(1, axisX));

    if (pad.buttons[7]?.pressed || pad.buttons[0]?.pressed) this.throttle = true;
    if (pad.buttons[6]?.pressed || pad.buttons[1]?.pressed) this.brake = true;
    if (pad.buttons[2]?.pressed || pad.buttons[5]?.pressed) this.boost = true;

    const pauseNow = Boolean(pad.buttons[9]?.pressed);
    if (pauseNow && !this._prevPadPause) this.onPause?.();
    this._prevPadPause = pauseNow;
  }
}
