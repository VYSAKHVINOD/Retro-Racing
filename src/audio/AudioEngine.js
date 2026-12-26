const TRACKS = [
  {
    name: 'FM 88.5 — Neon Horizon',
    tempoMs: 170,
    bass: [73.42, 73.42, 87.31, 87.31, 98.0, 98.0, 65.41, 82.41],
    lead: [293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 392.0, 493.88]
  },
  {
    name: 'FM 94.2 — Midnight Turbo',
    tempoMs: 155,
    bass: [65.41, 65.41, 77.78, 77.78, 87.31, 87.31, 58.27, 73.42],
    lead: [261.63, 311.13, 392.0, 466.16, 392.0, 311.13, 349.23, 440.0]
  },
  {
    name: 'FM 101.9 — Coastal Drive',
    tempoMs: 185,
    bass: [82.41, 82.41, 98.0, 98.0, 110.0, 110.0, 73.42, 92.5],
    lead: [329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 440.0, 554.37]
  }
];

export class AudioEngine {
  constructor(save) {
    this.save = save;
    this.ctx = null;
    this.master = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.radioTimer = null;
    this.radioStep = 0;
    this.trackIndex = 0;
  }

  _ensureCtx() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.save.data.settings.masterVolume ?? 0.7;
    this.master.connect(this.ctx.destination);
    return true;
  }

  unlock() {
    if (!this._ensureCtx()) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.master.gain.value = this.save.data.settings.masterVolume ?? 0.7;
  }

  setVolume(v) {
    if (this.master) this.master.gain.value = v;
  }

  _tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playClick() {
    this._tone(620, 0.06, 'triangle', 0.12, 440);
  }

  playNearMiss(combo = 1) {
    const base = 520 + Math.min(8, combo) * 65;
    this._tone(base, 0.12, 'sine', 0.18, base * 1.35);
  }

  playBoostRoar() {
    this._tone(110, 0.45, 'sawtooth', 0.22, 340);
  }

  playRam() {
    this._tone(140, 0.22, 'square', 0.26, 55);
  }

  playCrash() {
    this._tone(120, 0.55, 'sawtooth', 0.35, 35);
    this._tone(85, 0.65, 'square', 0.25, 28);
  }

  updateEngine(speedNorm = 0, boostActive = false) {
    if (!this.ctx || this.ctx.state !== 'running' || !this.save.data.settings.engineSfx) {
      if (this.engineGain && this.ctx) {
        this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      return;
    }

    if (!this.engineOsc) {
      this.engineOsc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 55;
      this.engineOsc.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.master);
      this.engineOsc.start();
    }

    const now = this.ctx.currentTime;
    const freq = 52 + speedNorm * 95 + (boostActive ? 40 : 0);
    this.engineOsc.frequency.setTargetAtTime(freq, now, 0.06);
    this.engineGain.gain.setTargetAtTime(boostActive ? 0.085 : 0.05, now, 0.08);
  }

  get currentTrackName() {
    return TRACKS[this.trackIndex % TRACKS.length].name;
  }

  startRadio() {
    if (this.radioTimer || !this.save.data.settings.radioOn) return;
    this.unlock();
    const track = TRACKS[this.trackIndex % TRACKS.length];
    this.radioTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || !this.save.data.settings.radioOn) return;
      const step = this.radioStep % track.lead.length;
      const leadFreq = track.lead[step];
      const bassFreq = track.bass[step];

      // Synthwave lead arpeggio
      this._tone(leadFreq, 0.14, 'triangle', 0.085);
      // Driving octave bass
      this._tone(bassFreq, 0.15, 'sawtooth', 0.065);
      // Kick drum pulse on downbeats
      if (step % 2 === 0) {
        this._tone(110, 0.12, 'sine', 0.14, 38);
      }
      this.radioStep++;
    }, track.tempoMs);
  }

  stopRadio() {
    if (this.radioTimer) {
      clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
  }

  toggleRadio() {
    this.unlock();
    const wasOn = this.save.data.settings.radioOn;
    if (!wasOn) {
      this.save.setSetting('radioOn', true);
      this.startRadio();
      return true;
    }
    // If already on, cycle to next track; if wrapped past last track, turn off
    this.stopRadio();
    if (this.trackIndex < TRACKS.length - 1) {
      this.trackIndex++;
      this.startRadio();
      return true;
    }
    this.trackIndex = 0;
    this.save.setSetting('radioOn', false);
    return false;
  }
}
