import * as T from 'three';
import { ballSkin, felt } from './art';
import { bake, dark, gold, group, oak, pi, texture } from './models';
import { previewShot, pockets, R, X, Z } from './pool';

export const clothY = 0.83;

export function makeTable(scene, kit, balls) {
  const { box, cylinder, face, sphere, wood, shadow } = kit;
  const table = group(scene);
  const trim = 0x32191b;
  box(table, trim, 0, 0.627, 0, 1.74, 0.315, 3.23, 0.075);
  box(table, wood, 0, 0.65, 0, 1.755, 0.189, 3.25, 0.058);
  box(table, gold, 0, 0.754, 0, 1.79, 0.017, 3.26, 0.008);
  box(table, wood, 0, 0.788, 0, 1.84, 0.076, 3.32, 0.034);
  face(table, new T.MeshBasicMaterial({ map: texture(felt()) }), 0, clothY, 0, X * 2 + 0.05, Z * 2 + 0.05).rotation.x = -pi / 2;
  for (const s of [-1, 1]) {
    for (const end of [-1, 1]) {
      const x = s * 0.674, z = end * 1.37;
      cylinder(table, oak, x, 0.286, z, 0.116, 0.572, 0.074);
      cylinder(table, gold, x, 0.093, z, 0.093, 0.082);
      shadow(table, x, 0.015, z, 0.78, 0.82);
      box(table, 0x096347, s * 0.776, 0.852, 0.732 * end, 0.08, 0.061, 1.308, 0.023);
    }
    box(table, wood, s * 0.86, 0.85, 0, 0.129, 0.089, 3.17, 0.018);
    box(table, wood, 0, 0.85, s * 1.601, 1.632, 0.089, 0.13, 0.018);
    box(table, 0x096347, 0, 0.852, s * 1.514, 1.318, 0.061, 0.079, 0.023);
    box(table, gold, 0, 0.895, 1.65 * s, 1.615, 0.002, 0.005);
    box(table, gold, 0.909 * s, 0.895, 0, 0.005, 0.002, 3.142);
    for (let j = -3; j <= 3; j++) {
      if (j) box(table, 0xffe7ad, s * 0.852, 0.896, j * 0.37, 0.022, 0.002, 0.022).rotation.y = pi / 4;
      if (Math.abs(j) < 2) box(table, 0xffe7ad, j * 0.37, 0.896, s * 1.596, 0.022, 0.002, 0.022).rotation.y = pi / 4;
    }
  }
  for (const p of pockets) {
    const x = Math.sign(p.x), z = Math.sign(p.z);
    box(table, trim, 0.822 * x, 0.834, 1.567 * z, 0.216, 0.136, 0.216, 0.042);
    cylinder(table, gold, 0.771 * x, 0.894, 1.511 * z, 0.113, 0.014, 0.113, 36);
    cylinder(table, dark, 0.771 * x, 0.904, 1.511 * z, 0.104, 0.011, 0.104, 36);
    cylinder(table, new T.MeshBasicMaterial({ color: 0x080609 }), 0.768 * x, 0.911, 1.508 * z, 0.09, 0.004);
  }
  box(table, gold, 0, 0.657, 1.63, 0.242, 0.061, 0.009, 0.004);
  box(table, 0x23589b, 0.53, 0.919, 1.602, 0.048, 0.048, 0.048, 0.005).rotation.y = 0.3;
  cylinder(table, 0x6ac3cc, 0.53, 0.944, 1.602, 0.015, 0.004);
  bake(table);
  const pieces = balls.map(b => {
    const material = new T.MeshPhongMaterial({
      map: texture(ballSkin(b.id)), shininess: 52, specular: 0xeee8cb, emissive: 0x150e07
    });
    const ball = sphere(scene, material, 0, clothY + R, 0, R);
    ball.rotation.set(-0.7, b.id * 0.34, 0.13);
    return { ball, shade: shadow(scene, 0, clothY + 0.001, 0, R * 3.85, R * 3.85, 1) };
  });
  const stick = group(scene);
  function section(color, start, end, r1, r2) {
    cylinder(stick, color, 0, 0, (start + end) / 2, r2, end - start, r1, 14).rotation.x = pi / 2;
  }
  section(0x4aa8bd, 0, 0.012, 0.009, 0.009);
  section(0xfff1cb, 0.012, 0.053, 0.009, 0.009);
  section(0xf9c97e, 0.053, 1.03, 0.009, 0.019);
  section(dark, 1.03, 1.51, 0.019, 0.023);
  section(gold, 1.51, 1.543, 0.023, 0.023);
  bake(stick);
  const guide = group(scene);
  const ghost = new T.Mesh(new T.RingGeometry(R - 0.008, R, 32), new T.MeshBasicMaterial({ color: 0xfff9db }));
  ghost.rotation.x = -pi / 2;
  guide.add(ghost);
  guide.position.y = clothY + R;
  // One draw call per trail, regardless of how many dots the shot needs.
  function trail(color, capacity) {
    const dots = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6),
      new T.MeshBasicMaterial({ color }), capacity);
    dots.frustumCulled = false;
    guide.add(dots);
    const matrix = new T.Matrix4();
    return path => {
      dots.count = Math.min(path.length, capacity);
      for (let i = 0; i < dots.count; i++) {
        const r = 0.009 * (1 - 0.43 * i / dots.count);
        dots.setMatrixAt(i, matrix.makeScale(r, r, r).setPosition(path[i].x, 0, path[i].z));
      }
      dots.instanceMatrix.needsUpdate = true;
    };
  }
  const drawCue = trail(0xfff9db, 72);
  const drawTarget = trail(0xffb529, 7);
  let preview;
  return (state, cueInHand, dt) => {
    const { balls, moving, match } = state;
    const { angle, power } = match.turn === 'taqi' && state.opponent ? state.opponent : state;
    balls.forEach((b, i) => {
      const { ball, shade } = pieces[i];
      ball.visible = shade.visible = !b.sunk;
      shade.position.x = ball.position.x = b.x;
      shade.position.z = ball.position.z = b.z;
      if (moving) {
        ball.rotateOnWorldAxis(new T.Vector3(1, 0, 0), b.vz * dt / R);
        ball.rotateOnWorldAxis(new T.Vector3(0, 0, 1), -b.vx * dt / R);
      }
    });
    stick.visible = !moving && !match.winner && (cueInHand || !state.shots);
    guide.visible = stick.visible && cueInHand;
    if (!guide.visible) preview = null;
    if (!stick.visible) return;
    const cue = balls[0];
    if (!cueInHand) {
      stick.position.set(-0.108, 0.879, 0.824);
      stick.rotation.set(-0.048, -0.45, 0, 'YXZ');
      return;
    }
    if (preview?.angle !== angle || preview.power !== power || preview.balls !== balls) {
      const { cuePath, targetPath, contact } = previewShot(balls, angle, power);
      drawCue(cuePath);
      drawTarget(targetPath);
      ghost.visible = Boolean(contact);
      if (contact) ghost.position.set(contact.x, 0, contact.z);
      preview = { angle, power, balls };
    }
    stick.position.set(cue.x, clothY + R, cue.z);
    stick.rotation.set(-0.123, -angle, 0, 'YXZ');
    stick.translateZ(R + power * 0.0013);
  };
}
