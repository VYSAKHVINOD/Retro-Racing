export class Loop {
  constructor(onTick) {
    this.onTick = onTick;
    this.running = false;
    this._raf = 0;
    this._last = 0;
    this._tick = this._tick.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._last = performance.now();
    this._raf = requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = 0;
  }

  _tick(now) {
    if (!this.running) return;
    const rawDt = (now - this._last) / 1000;
    this._last = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    this.onTick(dt);
    this._raf = requestAnimationFrame(this._tick);
  }
}
