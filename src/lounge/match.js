import { pockets, R, X, Z } from './pool';

export const goal = 3;

export function newMatch(duel = true) {
  return { duel, turn: 'you', you: 0, taqi: 0, winner: null };
}

// One shot each, one point per coloured ball. A scratch only respots the cue.
export function finishTurn(match, potted) {
  if (match.winner) return match;
  const { turn, duel } = match;
  const points = match[turn] + potted;
  const winner = points >= (duel ? goal : 15) ? turn : null;
  const next = duel && turn === 'you' ? 'taqi' : 'you';
  return { ...match, [turn]: points, winner, turn: winner || next };
}

function blocked(from, to, others) {
  const dx = to.x - from.x, dz = to.z - from.z;
  const length2 = dx * dx + dz * dz;
  return others.some(b => {
    const t = Math.max(0, Math.min(1, ((b.x - from.x) * dx + (b.z - from.z) * dz) / length2));
    return Math.hypot(from.x + dx * t - b.x, from.z + dz * t - b.z) < 2 * R;
  });
}

// Aim for the cue-ball centre at impact, two radii behind the target.
// If every pot is blocked, play the nearest ball to open up the rack.
export function lineUp(balls) {
  const [cue, ...rest] = balls;
  const live = rest.filter(b => !b.sunk);
  let nearest = Infinity, best = Infinity, aim = 0;
  for (const target of live) {
    const distance = Math.hypot(target.x - cue.x, target.z - cue.z);
    if (best === Infinity && distance < nearest) {
      nearest = distance;
      aim = Math.atan2(target.x - cue.x, cue.z - target.z);
    }
    const others = live.filter(b => b !== target);
    for (const pocket of pockets) {
      const d = Math.hypot(target.x - pocket.x, target.z - pocket.z);
      const ux = (pocket.x - target.x) / d, uz = (pocket.z - target.z) / d;
      const ghost = { x: target.x - 2 * R * ux, z: target.z - 2 * R * uz };
      if (Math.abs(ghost.x) > X - R || Math.abs(ghost.z) > Z - R) continue;
      const dx = ghost.x - cue.x, dz = ghost.z - cue.z;
      const cut = (dx * ux + dz * uz) / Math.hypot(dx, dz);
      if (!(cut > 0.45)) continue;
      const cost = distance + d + (1 - cut) * 3;
      if (cost >= best || blocked(cue, ghost, others) || blocked(target, pocket, others)) continue;
      best = cost;
      aim = Math.atan2(dx, -dz);
    }
  }
  return aim;
}

export function taqiShot(balls, random = Math.random) {
  // Taqi is a part-time bartender, not a perfect pool solver.
  return { angle: lineUp(balls) + (random() - 0.5) * 0.076, power: 38 + random() * 24 };
}
