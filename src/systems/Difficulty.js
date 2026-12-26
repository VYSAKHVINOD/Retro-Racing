export const DIFFICULTIES = {
  chill: {
    id: 'chill',
    name: 'Cruise',
    spawnMul: 0.75,
    speedMul: 0.9,
    scoreMul: 0.85
  },
  normal: {
    id: 'normal',
    name: 'Arcade',
    spawnMul: 1.0,
    speedMul: 1.0,
    scoreMul: 1.0
  },
  hardcore: {
    id: 'hardcore',
    name: 'Outrun',
    spawnMul: 1.35,
    speedMul: 1.15,
    scoreMul: 1.35
  }
};

export const DIFFICULTY_ORDER = ['chill', 'normal', 'hardcore'];

export function getDifficulty(id) {
  return DIFFICULTIES[id] || DIFFICULTIES.normal;
}

export function computeRuntimeDifficulty(baseDiff, km, stageDiff = 1) {
  const ramp = Math.min(1.8, 1 + km * 0.08);
  return {
    id: baseDiff.id,
    spawnRate: baseDiff.spawnMul * stageDiff * ramp,
    trafficSpeedMul: baseDiff.speedMul * (0.92 + stageDiff * 0.08),
    scoreMul: baseDiff.scoreMul * stageDiff,
    maxConcurrent: Math.min(14, Math.floor(6 + km * 0.9 + stageDiff * 2))
  };
}
