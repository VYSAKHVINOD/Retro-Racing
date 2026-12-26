// Central steering + speed helper; keeps PlayerCar update deterministic & clean.

export function updatePhysics(player, dt, input, laneBounds, actions) {
  const boostTriggered = input.boost && player.boostCharge >= 100 && !player.boostActive;
  player.update(dt, input, laneBounds, boostTriggered);
  if (boostTriggered) actions.onBoostActivate?.();
  return boostTriggered;
}

export function roadBounds(lanes, laneWidth) {
  // half-width to center of outer lanes, slightly inset so car doesn't clip guardrail
  const halfRoad = (lanes * laneWidth) / 2;
  return halfRoad - 1.05;
}