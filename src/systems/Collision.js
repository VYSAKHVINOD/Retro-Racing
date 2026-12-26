export class CollisionSystem {
  check(player, activeTraffic, _runtimeDiff, callbacks = {}) {
    if (player.crashed) return;

    const px = player.x;
    const pz = 0;
    const pHalfW = (player.width || 1.8) * 0.45;
    const pHalfL = (player.length || 4.1) * 0.46;

    for (const v of activeTraffic) {
      if (!v.active || v.wrecked) continue;

      const vHalfW = (v.width || 1.85) * 0.45;
      const vHalfL = (v.length || 4.2) * 0.46;

      const dx = Math.abs(px - v.x);
      const dz = Math.abs(pz - v.z);

      const hitW = pHalfW + vHalfW;
      const hitL = pHalfL + vHalfL;

      if (dx < hitW && dz < hitL) {
        if (player.boostActive) {
          const dir = v.x >= px ? 1 : -1;
          v.wreck(dir);
          callbacks.onRam?.(v);
          continue;
        }

        if (player.invincibleTimer > 0) continue;

        // Edge graze if barely overlapping laterally
        if (dx > hitW - 0.38) {
          player.invincibleTimer = 0.55;
          const push = px >= v.x ? 1 : -1;
          player.velX = push * 14;
          player.x += push * 0.45;
          callbacks.onGraze?.(v, px);
          continue;
        }

        // Full crash
        player.crashed = true;
        callbacks.onCrash?.(v);
        return;
      }

      // Near miss check as we pass beside the traffic car
      if (!v.nearMissed && v.z > -1.2 && v.z < 4.5) {
        const gapX = dx - hitW;
        if (gapX >= 0 && gapX < 1.35) {
          v.nearMissed = true;
          const quality = Math.max(0.3, Math.min(1.5, 1.4 - gapX * 0.7));
          callbacks.onNearMiss?.(v, quality);
        }
      }
    }
  }
}
