export class Spawner {
  constructor(trafficPool, stage) {
    this.pool = trafficPool;
    this.stage = stage;
    this.timer = 0.6;
    this.lastLane = -1;
  }

  reset() {
    this.timer = 0.5;
    this.lastLane = -1;
  }

  update(dt, playerZ, playerSpeed, runtimeDiff, laneX) {
    this.timer -= dt;
    if (this.timer > 0) return;

    const active = this.pool.getActive();
    const maxConc = runtimeDiff?.maxConcurrent ?? 10;
    if (active.length < maxConc) {
      const lanes = this.stage.lanes || 4;
      let lane = Math.floor(Math.random() * lanes);
      if (lane === this.lastLane && lanes > 1) {
        lane = (lane + 1 + Math.floor(Math.random() * (lanes - 1))) % lanes;
      }
      this.lastLane = lane;

      const x = laneX(lane);
      const spawnZ = playerZ - 210 - Math.random() * 50;

      // Avoid spawning directly on top of another vehicle in the same lane
      const blocked = active.some((v) => v.lane === lane && Math.abs(v.z - spawnZ) < 26);
      if (!blocked) {
        const vehicle = this.pool.acquire();
        if (vehicle) {
          const speedMul = runtimeDiff?.trafficSpeedMul ?? 1;
          const baseTrafficSpeed = (16 + Math.random() * 14) * speedMul;
          const trafficSpeed = Math.min(playerSpeed * 0.85, baseTrafficSpeed);
          vehicle.activate(lane, x, spawnZ, Math.max(10, trafficSpeed));
        }
      }
    }

    const rate = runtimeDiff?.spawnRate ?? 1;
    this.timer = Math.max(0.28, (0.95 - Math.random() * 0.35) / Math.max(0.5, rate));
  }
}
