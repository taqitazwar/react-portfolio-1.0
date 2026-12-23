import { previewShot, pockets, rack, R, shoot, step, X, Z } from './pool';
import { shotComment } from './bartender';
import { finishTurn, newMatch, taqiShot } from './match';

function settle(balls) {
  for (let i = 0; i < 3000; i++) {
    const result = step(balls);
    if (!result.moving) return result;
  }
  throw new Error('Shot never came to rest');
}

test('the dotted guide previews a real break without disturbing the rack', () => {
  const balls = rack();
  expect(new Set(balls.map(b => b.id)).size).toBe(16);
  const { contact, cuePath } = previewShot(balls, 0, 82);
  expect(balls).toEqual(rack());
  expect(cuePath.length).toBeGreaterThan(10);
  shoot(balls, 0, 82);
  let result;
  for (let i = 0; i < 120 && !result?.firstHit; i++) result = step(balls);
  expect(result.firstHit.id).toBe(1);
  expect(contact).toEqual({ x: balls[0].x, z: balls[0].z });
});

test('a soft shot stops short, a harder shot shows the struck ball’s path', () => {
  const balls = rack().slice(0, 2);
  const soft = previewShot(balls, 0, 1);
  expect(soft.contact).toBeNull();
  expect(soft.targetPath).toEqual([]);
  const hard = previewShot(balls, 0, 70);
  expect(hard.targetPath).toHaveLength(7);
  expect(hard.targetPath.every(p => p.z < balls[1].z && p.x === 0)).toBe(true);
});

test('the guide bounces off a cushion but stops at a pocket without showing a respot', () => {
  const balls = rack().slice(0, 1);
  const bank = previewShot(balls, Math.PI / 2, 60);
  expect(bank.contact.x).toBeCloseTo(X - R);
  expect(bank.cuePath[bank.cuePath.length - 1].x).toBeLessThan(bank.contact.x);
  balls[0].z = 0;
  const pocket = previewShot(balls, Math.PI / 2, 60);
  expect(pocket.contact).toBeNull();
  expect(pocket.cuePath.every(p => p.z < 0.001 && p.x < X)).toBe(true);
});

test('Taqi responds to the current shot, not the cumulative pot count', () => {
  const score = { shots: 7, count: 9, contact: true, potted: 0 };
  expect(shotComment(score)).toMatch(/another crack/);
  expect(shotComment({ ...score, potted: 2 })).toMatch(/2 in one/);
  expect(shotComment({ ...score, potted: 1, bank: true })).toMatch(/cushion and in/);
  expect(shotComment({ ...score, scratch: true })).toMatch(/White ball/);
  expect(shotComment({ ...score, won: true })).toMatch(/All 15 in 7/);
});

test('a full-power break transfers momentum and leaves balls on the cloth or pocketed', () => {
  const balls = rack();
  shoot(balls, 0, 100);
  settle(balls);
  expect(balls.slice(1).some(b => b.z > 0)).toBe(true);
  for (const b of balls.filter(b => !b.sunk)) {
    expect(Math.abs(b.x)).toBeLessThanOrEqual(X - R + 0.001);
    expect(Math.abs(b.z)).toBeLessThanOrEqual(Z - R + 0.001);
  }
});

test.each(pockets)('a ball rolling into $x, $z stays down', ({ x, z }) => {
  const balls = rack().slice(0, 2);
  Object.assign(balls[1], { x: x * 0.8, z: z * 0.8, vx: x, vz: z });
  settle(balls);
  expect(balls[1].sunk).toBe(true);
  expect(balls[0].sunk).toBe(false);
});

test('a scratch respots the cue without overlapping an occupied starting position', () => {
  const balls = rack().slice(0, 2);
  Object.assign(balls[1], { x: 0, z: 0.78 });
  Object.assign(balls[0], { x: X - R, z: 0 });
  expect(step(balls).scratch).toBe(true);
  expect(balls[0].sunk).toBe(false);
  expect(Math.abs(balls[0].z - balls[1].z)).toBeGreaterThan(2 * R);
});

test('a cushion reflects and slows the ball between pockets', () => {
  const balls = rack().slice(0, 1);
  Object.assign(balls[0], { x: X - R, vx: 2 });
  step(balls);
  expect(balls[0].vx).toBeLessThan(0);
  expect(balls[0].vx).toBeGreaterThan(-2);
});

test('turns alternate even on misses; points never transfer and the winner is final', () => {
  const start = newMatch();
  const next = finishTurn(start, 2);
  expect(next).toMatchObject({ turn: 'taqi', you: 2, taqi: 0, winner: null });
  expect(finishTurn(next, 3).winner).toBe('taqi');
  const win = finishTurn(finishTurn(next, 0), 2);
  expect(win).toMatchObject({ you: 4, taqi: 0, winner: 'you' });
  expect(finishTurn(win, 5)).toBe(win);
  const practice = finishTurn(newMatch(false), 14);
  expect(practice).toMatchObject({ turn: 'you', winner: null });
  expect(finishTurn(practice, 1).winner).toBe('you');
});

test('Taqi takes a real shot at a side pocket without altering the cue during planning', () => {
  const balls = rack().slice(0, 2);
  Object.assign(balls[0], { x: -0.35, z: 0 });
  Object.assign(balls[1], { x: 0.32, z: 0 });
  const { angle, power } = taqiShot(balls, () => 0.5);
  expect(balls[0].vx).toBe(0);
  shoot(balls, angle, power);
  settle(balls);
  expect(balls[1].sunk).toBe(true);
  expect(balls[0].sunk).toBe(false);
});
