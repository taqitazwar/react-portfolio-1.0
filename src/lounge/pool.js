// Metres in the same X/Z plane as the room. Solo practice: sink all 15 in any order.
export const R = 0.039;
export const X = 0.74;
export const Z = 1.48;
export const pockets = [-X, X].flatMap(x => [-Z, 0, Z].map(z => ({ x, z })));
export const stepSize = 1 / 240;

export function rack() {
  const ball = (id, x, z) => ({ id, x, z, vx: 0, vz: 0, sunk: false });
  const balls = [ball(0, 0, 0.78)];
  const order = [1, 10, 3, 6, 8, 14, 12, 5, 9, 2, 4, 13, 7, 11, 15];
  for (let row = 0; row < 5; row++) {
    for (let i = 0; i <= row; i++) {
      balls.push(ball(order.shift(), (2 * i - row) * R * 1.005, -0.55 - row * R * 1.741));
    }
  }
  return balls;
}

export function shoot(balls, angle, power) {
  const speed = 0.55 + power * 0.066;
  balls[0].vx = Math.sin(angle) * speed;
  balls[0].vz = -Math.cos(angle) * speed;
}

function pair(a, b) {
  let dx = b.x - a.x, dz = b.z - a.z;
  if (Math.abs(dx) >= R * 2 || Math.abs(dz) >= R * 2) return 0;
  const d = Math.hypot(dx, dz);
  if (d >= R * 2 || !d) return 0;
  dx /= d;
  dz /= d;
  const overlap = R - d / 2;
  a.x -= dx * overlap;
  a.z -= dz * overlap;
  b.x += dx * overlap;
  b.z += dz * overlap;
  const impulse = Math.max(0, (a.vx - b.vx) * dx + (a.vz - b.vz) * dz) * 0.985;
  a.vx -= impulse * dx;
  a.vz -= impulse * dz;
  b.vx += impulse * dx;
  b.vz += impulse * dz;
  return impulse;
}

function respot(cue, balls) {
  for (let i = 0; i < 16; i++) {
    const z = 0.78 - i * (2 * R + 0.002);
    if (!balls.some(b => !b.sunk && Math.hypot(b.x, b.z - z) <= 2 * R)) {
      Object.assign(cue, { x: 0, z, sunk: false });
      return;
    }
  }
}

export function step(balls) {
  let hit = 0, pocket = false, firstHit = null, rail = false;
  for (const b of balls) {
    if (b.sunk) continue;
    b.x += b.vx * stepSize;
    b.z += b.vz * stepSize;
    const speed = Math.hypot(b.vx, b.vz);
    const drag = speed ? Math.max(0, 1 - (0.38 / speed + 0.23) * stepSize) : 0;
    b.vx *= drag;
    b.vz *= drag;
    if (pockets.some(p => Math.hypot(p.x - b.x, p.z - b.z) < 0.094)) {
      b.sunk = pocket = true;
      b.vx = b.vz = 0;
      continue;
    }
    if (Math.abs(b.x) > X - R) {
      if (b === balls[0]) rail = true;
      b.x = Math.sign(b.x) * (X - R);
      b.vx = -Math.sign(b.x) * Math.abs(b.vx) * 0.81;
    }
    if (Math.abs(b.z) > Z - R) {
      if (b === balls[0]) rail = true;
      b.z = Math.sign(b.z) * (Z - R);
      b.vz = -Math.sign(b.z) * Math.abs(b.vz) * 0.81;
    }
  }
  for (let i = 0; i < balls.length; i++) {
    if (balls[i].sunk) continue;
    for (let j = i + 1; j < balls.length; j++) {
      if (balls[j].sunk) continue;
      const impulse = pair(balls[i], balls[j]);
      if (i === 0 && impulse && !firstHit) firstHit = balls[j];
      hit = Math.max(hit, impulse);
    }
  }
  const moving = balls.some(b => b.vx || b.vz);
  const scratch = !moving && balls[0].sunk;
  if (scratch) respot(balls[0], balls);
  return { hit, pocket, moving, scratch, firstHit, rail };
}

// Rehearse on a copy so aim, spin-free rebounds and stopping distance use the
// same fixed steps as the shot. Show only a short continuation past contact.
export function previewShot(balls, angle, power) {
  const copy = balls.map(b => ({ ...b }));
  const cue = copy[0];
  const cuePath = [], targetPath = [];
  let contact = null, target = null, targetOrigin;
  let limit = 3 / stepSize;
  shoot(copy, angle, power);
  function sample(path, ball, origin) {
    const previous = path[path.length - 1] || origin;
    if (Math.hypot(ball.x - previous.x, ball.z - previous.z) >= 0.052) {
      path.push({ x: ball.x, z: ball.z });
    }
  }
  for (let i = 0; i < limit; i++) {
    const { firstHit, rail, moving, scratch } = step(copy);
    if (scratch || cue.sunk) break;
    if (!contact && (firstHit || rail)) {
      contact = { x: cue.x, z: cue.z };
      target = firstHit;
      if (target) targetOrigin = balls[copy.indexOf(target)];
      limit = Math.min(limit, i + 0.36 / stepSize);
    }
    sample(cuePath, cue, balls[0]);
    if (target && !target.sunk) sample(targetPath, target, targetOrigin);
    if (!moving || targetPath.length >= 7) break;
    if (contact && Math.hypot(cue.x - contact.x, cue.z - contact.z) >= 0.38) break;
  }
  return { cuePath, targetPath, contact };
}
