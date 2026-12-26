export class Progression {
  constructor(save) {
    this.save = save;
  }

  commitRun({ km = 0, credits = 0, xp = 0 }) {
    const isRecord = this.save.recordRun(km);
    if (credits > 0) this.save.addCredits(credits);
    const leveledUp = xp > 0 ? this.save.addXP(xp) : false;
    const diamondsEarned = leveledUp ? 1 : 0;
    if (diamondsEarned > 0) this.save.addDiamonds(diamondsEarned);

    return {
      isRecord,
      leveledUp,
      level: this.save.data.level,
      diamondsEarned
    };
  }
}
