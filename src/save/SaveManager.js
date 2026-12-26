const KEY = 'retro-racing-save-v1';

const DEFAULT_SAVE = {
  credits: 0,
  xp: 0,
  level: 1,
  bestKm: 0,
  diamonds: 0,
  selectedCar: 'civic',
  selectedStage: 'coastal',
  selectedDifficulty: 'normal',
  paint: 0,
  unlockedCars: ['civic'],
  unlockedStages: ['coastal'],
  upgrades: { civic: { speed:0, handling:0, boost:0 } },
  settings: {
    masterVolume: 0.7,
    engineSfx: true,
    radioOn: true,
    graphics: 'high',
    controlStyle: 'auto'
  }
};

export class SaveManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return structuredClone(DEFAULT_SAVE);
      const parsed = JSON.parse(raw);
      return { ...structuredClone(DEFAULT_SAVE), ...parsed,
        settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) },
        upgrades: { ...structuredClone(DEFAULT_SAVE.upgrades), ...(parsed.upgrades || {}) } };
    } catch (e) {
      console.warn('Save load failed, using defaults', e);
      return structuredClone(DEFAULT_SAVE);
    }
  }

  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); }
    catch (e) { console.warn('Save failed', e); }
  }

  reset() {
    this.data = structuredClone(DEFAULT_SAVE);
    this.save();
  }

  addCredits(n) { this.data.credits += n; this.save(); }
  addXP(n) {
    this.data.xp += n;
    let leveledUp = false;
    const xpForLevel = (lvl) => Math.floor(80 + lvl * 55);
    while (this.data.xp >= xpForLevel(this.data.level)) {
      this.data.xp -= xpForLevel(this.data.level);
      this.data.level += 1;
      leveledUp = true;
    }
    this.save();
    return leveledUp;
  }
  addDiamonds(n) { this.data.diamonds += n; this.save(); }
  recordRun(km) {
    let isRecord = false;
    if (km > this.data.bestKm) { this.data.bestKm = km; isRecord = true; }
    this.save();
    return isRecord;
  }
  unlockCar(id) {
    if (!this.data.unlockedCars.includes(id)) this.data.unlockedCars.push(id);
    if (!this.data.upgrades[id]) this.data.upgrades[id] = { speed:0, handling:0, boost:0 };
    this.save();
  }
  unlockStage(id) {
    if (!this.data.unlockedStages.includes(id)) this.data.unlockedStages.push(id);
    this.save();
  }
  setSelectedCar(id) { this.data.selectedCar = id; this.save(); }
  setSelectedStage(id) { this.data.selectedStage = id; this.save(); }
  setDifficulty(d) { this.data.selectedDifficulty = d; this.save(); }
  setPaint(i) { this.data.paint = i; this.save(); }
  setSetting(k, v) { this.data.settings[k] = v; this.save(); }
  getUpgrade(carId, type) { return this.data.upgrades[carId]?.[type] ?? 0; }
  setUpgrade(carId, type, val) {
    if (!this.data.upgrades[carId]) this.data.upgrades[carId] = { speed:0, handling:0, boost:0 };
    this.data.upgrades[carId][type] = val;
    this.save();
  }
}