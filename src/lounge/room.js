import * as T from 'three';
import { neon, paint, random, surface } from './art';
import { cues } from './cues';
import { bake, dark, gold, group, oak, pi, texture } from './models';

const lit = color => new T.MeshBasicMaterial({ color });
const cream = 0xffe5ab, wine = 0x73202a, green = 0x0b4539;
export const bar = { x: -2.95, z: -1.56, yaw: 0.58 };
export const stoolPositions = [-1.69, -0.79, 0.11, 1.01];
export const gallery = { x: 3.63, z: -2.92, yaw: -0.62 };

function bartender(scene, { sphere, box, cylinder }) {
  const g = group(scene, -3.31, 0, -2.11, bar.yaw);
  const hair = 0x1b1219, skin = 0xc57b53, shirt = 0xffead3;
  cylinder(g, shirt, 0, 1.22, 0, 0.265, 0.47, 0.2).scale.z = 0.73;
  cylinder(g, skin, 0, 1.49, 0, 0.09, 0.2);
  box(g, dark, 0, 1.21, 0.126, 0.39, 0.36, 0.21, 0.047);
  box(g, gold, 0.083, 1.31, 0.237, 0.083, 0.038, 0.012);
  for (const s of [-1, 1]) {
    cylinder(g, dark, s * 0.112, 0.54, 0, 0.116, 0.96, 0.088);
    sphere(g, hair, s * 0.112, 0.07, 0.06, 0.11, 0.074, 0.18);
    sphere(g, shirt, s * 0.27, 1.286, 0.069, 0.1, 0.2, 0.106).rotation.x = -0.41;
    sphere(g, skin, s * 0.266, 1.13, 0.284, 0.071, 0.075, 0.237).rotation.y = -s * 0.32;
    sphere(g, skin, s * 0.18, 1.115, 0.487, 0.084, 0.06, 0.106);
    box(g, oak, s * 0.144, 1.407, 0.16, 0.04, 0.194, 0.042).rotation.x = -0.91;
    sphere(g, gold, s * 0.144, 1.346, 0.232, 0.012);
  }
  const head = group(g, 0, 1.675, 0.038);
  box(head, skin, 0, 0, 0, 0.358, 0.402, 0.337, 0.141);
  sphere(head, hair, 0, 0.142, -0.035, 0.209, 0.149, 0.204);
  sphere(head, hair, -0.066, 0.158, 0.107, 0.16, 0.078, 0.095).rotation.z = 0.31;
  sphere(head, hair, 0.108, 0.154, 0.085, 0.099, 0.079, 0.089);
  sphere(head, 0x623427, 0, -0.152, 0.03, 0.143, 0.064, 0.13);
  for (const s of [-1, 1]) {
    sphere(head, skin, s * 0.173, -0.018, 0, 0.034, 0.056, 0.036);
    sphere(head, hair, s * 0.075, 0.003, 0.164, 0.017, 0.027, 0.012);
    sphere(head, lit(cream), s * 0.075 - 0.004, 0.011, 0.175, 0.005);
    sphere(head, hair, s * 0.078, 0.055, 0.166, 0.045, 0.011, 0.01).rotation.z = -s * 0.09;
    sphere(head, hair, s * 0.173, 0.083, -0.012, 0.029, 0.094, 0.093);
  }
  sphere(head, skin, 0, -0.042, 0.172, 0.022, 0.022, 0.022);
  const smile = new T.Mesh(new T.TorusGeometry(0.051, 0.006, 6, 20, 1.58), lit(hair));
  smile.rotation.z = -2.36;
  smile.position.set(0, -0.063, 0.167);
  head.add(smile);
  bake(head);
  return head;
}

export function makeRoom(scene, kit, prints) {
  const { box, cylinder, sphere, glow, face, wood, shadow } = kit;
  const rand = random(90);
  const room = group(scene);
  const frames = [];
  const amber = lit(0xffbb5c), bulb = lit(0xffefc2);
  const wall = new T.MeshPhongMaterial({ map: texture(surface('brick'), 2.7, 1.1) });
  const floor = new T.MeshPhongMaterial({ map: texture(surface('floor'), 3.6, 3), specular: 0x463025 });
  face(room, floor, 0, 0, 0.35, 11, 9.2).rotation.x = -pi / 2;
  box(room, 0x21191c, 0, 4.25, 0, 11, 0.1, 10);
  scene.add(new T.HemisphereLight(0xffe4ce, 0x89647e, 0.71));
  const key = new T.DirectionalLight(0xffecd8, 0.53);
  key.position.set(2, 4, 3);
  scene.add(key);
  function light(g, x, y, z, color, intensity, range) {
    const p = new T.PointLight(color, intensity, range, 1.6);
    p.position.set(x, y, z);
    g.add(p);
  }
  light(room, 0, 2.48, -3.38, 0xff3916, 4, 5.2);
  light(room, -3.05, 2.16, -1.21, 0xffad5c, 2.3, 4.8);
  light(room, 3.07, 2.54, -1.96, 0xffb15a, 2.1, 4.3);
  light(room, 0, 2.47, 0.18, 0xfff0d3, 4.2, 4.2);
  light(room, 2.5, 2.6, 3.3, 0x4c90ff, 2.4, 5);

  function panels(g, length) {
    box(g, dark, 0, 0.59, 0.056, length, 1.18, 0.09);
    for (let x = -length / 2; x < length / 2; x += 0.47) {
      box(g, oak, x + 0.235, 0.56, 0.103, 0.414, 0.92, 0.032);
      box(g, 0x482326, x + 0.235, 0.56, 0.124, 0.345, 0.84, 0.02);
    }
    box(g, wood, 0, 1.18, 0.12, length, 0.081, 0.18);
    box(g, gold, 0, 1.125, 0.141, length, 0.015, 0.06);
  }
  function sconce(g, x, y, z) {
    box(g, gold, x, y, z, 0.11, 0.39, 0.15, 0.03);
    cylinder(g, bulb, x, y, z + 0.101, 0.075, 0.26, 0.1);
    for (const s of [-1, 1]) cylinder(g, gold, x, y + s * 0.145, z + 0.101, 0.09, 0.032);
    glow(g, x, y, z + 0.216, 1.45, 2.24, 0xff9327, 0.63);
    glow(g, x, y, z + 0.22, 0.55, 0.74, 0xffae47, 0.65);
  }
  function booth(g, count) {
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * 0.68;
      box(g, dark, x, 0.2, 0.55, 0.68, 0.36, 0.78);
      box(g, wine, x, 0.419, 0.64, 0.68, 0.17, 0.73, 0.057);
      box(g, wine, x, 0.78, 0.319, 0.68, 0.78, 0.21, 0.067).rotation.x = -0.115;
      for (const dx of [-0.164, 0.164]) {
        for (const y of [0.68, 0.94]) sphere(g, 0x451926, x + dx, y, 0.425 - (y - 0.78) * 0.115, 0.022);
      }
    }
  }
  function cocktail(g, x, z) {
    cylinder(g, dark, x, 0.37, z, 0.054, 0.74);
    cylinder(g, dark, x, 0.051, z, 0.17, 0.098, 0.32);
    cylinder(g, wood, x, 0.733, z, 0.425, 0.074);
    cylinder(g, gold, x, 0.698, z, 0.43, 0.014);
    cylinder(g, amber, x, 0.836, z, 0.058, 0.128);
    sphere(g, bulb, x, 0.911, z, 0.019, 0.04, 0.019);
    glow(g, x, 0.93, z, 0.68, 0.69, 0xff8922, 0.66);
    shadow(g, x, 0.012, z, 1.3, 1.3);
  }
  function plant(g, x, y, z, size) {
    const pot = group(g, x, y, z);
    pot.scale.setScalar(size);
    cylinder(pot, 0x993f27, 0, 0.21, 0, 0.232, 0.42, 0.152);
    cylinder(pot, gold, 0, 0.394, 0, 0.237, 0.04);
    for (let i = 0; i < 20; i++) {
      const stem = group(pot, 0, 0.39, 0, rand() * 6.28);
      const len = 0.4 + 0.52 * rand();
      stem.rotation.order = 'YXZ';
      stem.rotation.x = rand() * 1.06;
      sphere(stem, i % 2 ? 0x21573d : 0x47683d, 0, len * 0.58, 0, 0.093, len * 0.72, 0.02);
    }
  }
  function frame(g, x, y, index) {
    box(g, dark, x, y, 0.05, 1.064, 1.375, 0.142);
    box(g, gold, x, y, 0.127, 1.029, 1.334, 0.032);
    box(g, dark, x, y, 0.146, 0.986, 1.29, 0.015);
    const print = face(g, new T.MeshBasicMaterial({ map: texture(prints[index]), color: 0xe0bba0 }), x, y, 0.164, 0.9, 1.2);
    print.userData.printIndex = index;
    print.userData.wall = g;
    frames.push(print);
    box(g, gold, x, y + 0.787, 0.243, 0.58, 0.062, 0.129);
    box(g, amber, x, y + 0.751, 0.246, 0.554, 0.016, 0.115);
    glow(g, x, y + 0.675, 0.289, 1.4, 0.56, 0xffb44c, 0.29);
  }
  const walls = [[0, -4.16, 0], [5.32, 0.33, -pi / 2], [0, 4.8, pi], [-5.32, 0.33, pi / 2]];
  // Leave room for the cue rack on the right and the bar on the left.
  // The food-bank poster comes down so the back wall can hold the résumé.
  const exhibits = [
    null,
    { title: 'PROJECTS', centre: 1.06, prints: [5, 6] },
    { title: 'VOLUNTEERING', centre: -2.55, prints: [3] },
    { title: 'TEAM SPORTS', centre: -2.15, prints: [7, 8] },
  ];
  walls.forEach(([x, z, yaw], i) => {
    const g = group(room, x, 0, z, yaw);
    const w = i % 2 ? 9.1 : 10.78;
    face(g, wall, 0, 2.12, 0, w, 4.25);
    panels(g, w);
    box(g, wood, 0, 3.88, 0, w, 0.223, 0.52);
    if (i) {
      const { title, centre, prints: pair } = exhibits[i];
      for (const dx of [-2.3, 0, 2.3]) sconce(g, centre + dx, 2.22, 0.12);
      pair.forEach((index, j) => frame(g, centre + (pair.length === 1 ? 0 : (j - 0.5) * 2.36), 2.23, index));
      const sign = paint(640, 96, c => {
        c.fillStyle = '#24171a';
        c.fillRect(0, 0, 640, 96);
        c.strokeStyle = c.fillStyle = '#ffce87';
        c.lineWidth = 3;
        c.strokeRect(5, 5, 630, 86);
        c.font = '600 56px Oswald';
        c.textAlign = 'center';
        c.fillText(title, 320, 70);
      });
      face(g, new T.MeshBasicMaterial({ map: texture(sign) }), centre, 3.42, 0.1, 2.32, 0.348);
      if (i === 2) booth(g, 9);
    } else {
      booth(g, 5);
      for (const s of [-1, 1]) {
        cocktail(g, s * 0.98, 1.28);
        sconce(g, s * 1.879, 2.26, 0.113);
        plant(g, s * 1.99, 0, 0.93, 1.09);
      }
      face(g, new T.MeshBasicMaterial({ map: texture(neon()), transparent: true, depthWrite: false }),
        0, 2.336, 0.19, 3.92, 1.96);
      glow(g, 0, 2.35, 0.11, 5.9, 3.5, 0xff3714, 0.26);
    }
  });
  for (let z = -3.7; z < 5; z += 1.5) box(room, dark, 0, 4.009, z, 10.6, 0.346, 0.223);
  const galleryWall = group(room, gallery.x, 0, gallery.z, gallery.yaw);
  box(galleryWall, 0x183438, 0, 2.1, -0.085, 4.44, 4.2, 0.17);
  panels(galleryWall, 4.36);
  booth(galleryWall, 6);
  for (let i = 0; i < 3; i++) frame(galleryWall, (i - 1) * 1.265, 2.221, i);
  for (const s of [-1, 1]) cocktail(galleryWall, s * 1.03, 1.38);
  plant(room, 4.69, 0, -0.84, 1.45);
  const counter = group(room, bar.x, 0, bar.z, bar.yaw);
  box(counter, wood, 0, 0.505, 0, 4.17, 1.01, 0.63);
  box(counter, wood, 0, 1.026, 0, 4.36, 0.101, 0.878, 0.038);
  box(counter, gold, 0, 1.016, 0.441, 4.31, 0.018, 0.012);
  box(counter, amber, 0, 0.953, 0.331, 4.13, 0.021, 0.028);
  for (let x = -2; x < 2.05; x += 0.135) box(counter, oak, x, 0.48, 0.322, 0.097, 0.91, 0.041);
  cylinder(counter, gold, 0, 0.209, 0.54, 0.022, 4.18).rotation.z = pi / 2;
  for (const x of stoolPositions) {
    cylinder(counter, dark, x, 0.39, 0.922, 0.044, 0.73);
    cylinder(counter, dark, x, 0.047, 0.922, 0.11, 0.075, 0.24);
    cylinder(counter, gold, x, 0.685, 0.922, 0.231, 0.037);
    cylinder(counter, wine, x, 0.76, 0.922, 0.224, 0.117, 0.241);
    shadow(counter, x, 0.012, 0.922, 1.34, 1.34);
  }
  const bottleColors = [0x265543, 0x712b18, 0x244451, 0x672115, 0xa74d18];
  function bottle(x, y, z) {
    const b = group(counter, x, y, z);
    b.scale.setScalar(0.67 + rand() * 0.48);
    const color = bottleColors[Math.floor(rand() * bottleColors.length)];
    cylinder(b, color, 0, 0.119, 0, 0.054, 0.238, 0.054, 10);
    cylinder(b, color, 0, 0.26, 0, 0.023, 0.052, 0.054, 10);
    cylinder(b, color, 0, 0.339, 0, 0.023, 0.114, 0.023, 10);
    cylinder(b, gold, 0, 0.391, 0, 0.026, 0.048, 0.026, 10);
    cylinder(b, rand() > 0.5 ? cream : 0xb68854, 0, 0.129, 0, 0.055, 0.104, 0.055, 10);
  }
  box(counter, dark, 0, 2.052, -1.621, 4.33, 4.2, 0.14);
  for (const y of [1.095, 1.698, 2.301]) {
    box(counter, wood, 0, y, -1.31, 4.16, 0.087, 0.46);
    box(counter, amber, 0, y + 0.047, -1.411, 4.13, 0.027, 0.098);
    for (let x = -1.91; x < 2; x += 0.159 + rand() * 0.067) {
      if (rand() < 0.89) bottle(x, y + 0.045, -1.24);
    }
    for (const x of [-1.45, 0, 1.45]) glow(counter, x, y + 0.186, -1.377, 2.26, 0.92, 0xff8d23, 0.59);
  }
  for (const x of [-2.05, -0.71, 0.71, 2.05]) box(counter, wood, x, 2, -1.346, 0.077, 2.08, 0.43);
  box(counter, wood, 0, 3.012, -1.369, 4.32, 0.195, 0.66);
  for (const x of [-1.51, -1.35, 0.85, 1.13]) bottle(x, 1.08, -0.094);
  plant(counter, 1.83, 1.08, 0, 0.47);
  for (const x of [-1.36, 0, 1.36]) {
    cylinder(counter, dark, x, 3.39, 0, 0.012, 1.58);
    cylinder(counter, gold, x, 2.608, 0, 0.063, 0.165, 0.212);
    sphere(counter, bulb, x, 2.496, 0, 0.084);
    glow(counter, x, 2.456, 0.124, 0.979, 1.013, 0xff9636, 0.57);
  }
  const shades = group(scene);
  for (const x of [-0.854, 0.854]) {
    const lamp = group(shades, x, 2.586, -0.39);
    cylinder(lamp, dark, 0, 1.11, 0, 0.015, 1.5);
    cylinder(lamp, gold, 0, 0.371, 0, 0.067, 0.145, 0.084);
    cylinder(lamp, green, 0, 0.166, 0, 0.111, 0.289, 0.467, 48);
    cylinder(lamp, gold, 0, 0.036, 0, 0.454, 0.042, 0.476, 48);
    cylinder(lamp, green, 0, 0, 0, 0.48, 0.04, 0.487, 48);
    cylinder(lamp, bulb, 0, -0.024, 0, 0.477, 0.012, 0.477, 48);
    glow(lamp, 0, -0.115, 0.095, 2.14, 0.85, 0xffcf70, 0.27);
  }
  shadow(room, 0, 0.012, 0, 4.94, 6.32, 1);
  bake(room);
  bake(shades);

  const back = walls[2];
  const resumeWall = group(scene, back[0], 0, back[1], back[2]);
  const resume = face(resumeWall, new T.MeshBasicMaterial({ map: texture(prints[9]) }), 1.55, 2.18, 0.17, 1.52, 1.97);
  resume.userData.printIndex = 9;
  resume.userData.wall = resumeWall;
  frames.push(resume);
  box(resumeWall, gold, 1.55, 2.18, 0.12, 1.64, 2.09, 0.04);
  const resumeSign = paint(640, 96, c => {
    c.fillStyle = '#24171a';
    c.fillRect(0, 0, 640, 96);
    c.strokeStyle = c.fillStyle = '#ffce87';
    c.lineWidth = 3;
    c.strokeRect(5, 5, 630, 86);
    c.font = '600 56px Oswald';
    c.textAlign = 'center';
    c.fillText('RÉSUMÉ', 320, 70);
  });
  face(resumeWall, new T.MeshBasicMaterial({ map: texture(resumeSign) }), 1.55, 3.42, 0.1, 1.7, 0.255);

  const lockArt = paint(256, 96, c => {
    c.fillStyle = '#100c12';
    c.fillRect(0, 0, 256, 96);
    c.strokeStyle = '#ffce87';
    c.lineWidth = 6;
    c.strokeRect(8, 8, 240, 80);
    c.fillStyle = '#ffce87';
    c.font = '600 42px Oswald';
    c.textAlign = 'center';
    c.fillText('LOCKED', 128, 62);
  });

  const rack = group(scene, 5.08, 0, 1.34, -pi / 2);
  box(rack, wood, 0, 0.49, 0, 1.78, 0.09, 0.22);
  box(rack, wood, 0, 1.72, 0, 1.78, 0.09, 0.22);
  box(rack, gold, 0, 2.16, 0.02, 1.62, 0.028, 0.04);
  const rackCues = cues.map((cue, index) => dressCue(rack, kit, (index - 2.5) * 0.26, cue, index));
  const cueLocks = rackCues.map((cue, index) => {
    const plate = face(cue, new T.MeshBasicMaterial({ map: texture(lockArt), transparent: true }), 0, 1.22, 0.06, 0.22, 0.082);
    plate.userData.cueIndex = index;
    return plate;
  });
  return { head: bartender(scene, kit), frames, cueLocks, rackCues };
}

function dressCue(rack, kit, x, cue, index) {
  const { cylinder, sphere, box, glow, face } = kit;
  const id = cue.id;
  const g = group(rack, x, 0, 0.16);
  const shaft = {
    dragon: 0x146b40, fire: 0x2a0e0a, tide: 0x0f3d78, storm: 0x241448, grove: 0x2f4d28, pitch: 0x152038,
  }[id];
  const band = {
    dragon: 0xf0c14d, fire: 0xff6a22, tide: 0x8aecff, storm: 0xf4f0ff, grove: 0xc4a15a, pitch: 0xf0d48a,
  }[id];
  cylinder(g, shaft, 0, 1.16, 0, 0.016, 1.22, 0.028);
  for (const y of [0.56, 0.88, 1.2, 1.48]) cylinder(g, band, 0, y, 0, 0.03, 0.026, 0.03);
  cylinder(g, darkBand(id), 0, 0.7, 0, 0.034, 0.46, 0.038);
  cylinder(g, band, 0, 0.44, 0, 0.036, 0.05, 0.036);
  cylinder(g, band, 0, 1.74, 0, 0.028, 0.04, 0.024);
  if (id === 'dragon') {
    for (let i = 0; i < 16; i++) {
      const a = i * 0.62;
      sphere(g, i % 3 ? 0x1c8a52 : 0xf0c14d, Math.sin(a) * 0.042, 1.52 + i * 0.02, Math.cos(a) * 0.042, 0.02, 0.016, 0.02);
    }
    sphere(g, 0x1c8a52, 0, 1.9, 0.02, 0.052, 0.044, 0.068);
    sphere(g, 0x0f5a34, 0, 1.87, 0.09, 0.028, 0.02, 0.046);
    sphere(g, 0xffe7a0, -0.024, 1.93, 0.048, 0.012);
    sphere(g, 0xffe7a0, 0.024, 1.93, 0.048, 0.012);
    sphere(g, 0x122018, -0.024, 1.932, 0.058, 0.006);
    sphere(g, 0x122018, 0.024, 1.932, 0.058, 0.006);
    box(g, 0xf0c14d, -0.038, 2.02, -0.01, 0.014, 0.11, 0.014).rotation.z = 0.42;
    box(g, 0xf0c14d, 0.038, 2.02, -0.01, 0.014, 0.11, 0.014).rotation.z = -0.42;
    box(g, 0xf7e2a0, -0.055, 1.88, 0.1, 0.07, 0.006, 0.006).rotation.z = 0.18;
    box(g, 0xf7e2a0, 0.055, 1.88, 0.1, 0.07, 0.006, 0.006).rotation.z = -0.18;
    box(g, 0xc42832, 0, 1.84, 0.11, 0.016, 0.04, 0.01);
    glow(g, 0, 1.92, 0.08, 0.5, 0.5, 0x3dff9a, 0.5);
  } else if (id === 'fire') {
    cylinder(g, 0xff3b12, 0, 1.88, 0, 0.006, 0.2, 0.052, 12);
    cylinder(g, 0xff8a1a, 0.01, 1.96, 0, 0.004, 0.16, 0.034, 12).rotation.z = 0.18;
    cylinder(g, 0xffd56a, -0.008, 2.02, 0, 0.002, 0.12, 0.02, 10).rotation.z = -0.12;
    sphere(g, 0xfff4c4, 0, 2.1, 0, 0.012, 0.03, 0.012);
    sphere(g, 0xff6a22, 0.04, 1.84, 0.02, 0.014);
    sphere(g, 0xffb02e, -0.038, 1.86, 0.01, 0.011);
    glow(g, 0, 1.96, 0.04, 0.52, 0.7, 0xff5a1f, 0.78);
  } else if (id === 'tide') {
    sphere(g, 0x2f8fdb, 0, 1.86, 0.01, 0.07, 0.04, 0.05);
    sphere(g, 0x7fe7ff, 0.04, 1.9, 0.02, 0.04, 0.03, 0.034);
    sphere(g, 0xd8fbff, -0.03, 1.93, 0.03, 0.026, 0.02, 0.024);
    sphere(g, 0x8aecff, 0.02, 1.97, 0.01, 0.016);
    sphere(g, 0x4ecbff, -0.02, 1.8, 0.04, 0.012);
    sphere(g, 0xd8fbff, 0.03, 1.76, 0.02, 0.009);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.8;
      sphere(g, i % 2 ? 0x7fe7ff : 0x2f8fdb, Math.sin(a) * 0.036, 1.5 + i * 0.028, Math.cos(a) * 0.036, 0.014, 0.01, 0.014);
    }
    glow(g, 0, 1.9, 0.04, 0.5, 0.52, 0x4ecbff, 0.58);
  } else if (id === 'storm') {
    sphere(g, 0x5c4a86, -0.02, 1.92, 0, 0.04, 0.028, 0.036);
    sphere(g, 0x7d68b0, 0.028, 1.93, 0.01, 0.034, 0.026, 0.03);
    sphere(g, 0x3d3266, 0, 1.89, 0.03, 0.03, 0.022, 0.028);
    box(g, 0xfff6c8, 0.004, 1.8, 0.02, 0.016, 0.1, 0.016).rotation.z = 0.55;
    box(g, 0xfff6c8, -0.018, 1.7, 0.02, 0.016, 0.08, 0.016).rotation.z = -0.7;
    box(g, 0xc9b6ff, 0.02, 1.62, 0.01, 0.012, 0.07, 0.012).rotation.z = 0.4;
    sphere(g, 0xf7f4ff, 0.04, 1.86, 0.03, 0.01);
    glow(g, 0, 1.86, 0.04, 0.48, 0.56, 0xb9a6ff, 0.6);
  } else if (id === 'grove') {
    cylinder(g, 0x6a4324, 0, 1.84, 0, 0.012, 0.16, 0.016, 8);
    cylinder(g, 0x6a4324, -0.03, 1.9, 0, 0.006, 0.1, 0.008, 6).rotation.z = 0.7;
    cylinder(g, 0x6a4324, 0.032, 1.9, 0.01, 0.006, 0.1, 0.008, 6).rotation.z = -0.65;
    sphere(g, 0x6f9a45, 0, 1.96, 0, 0.05, 0.036, 0.042);
    sphere(g, 0x3f7230, -0.04, 1.92, 0.02, 0.032, 0.022, 0.028);
    sphere(g, 0x8fbf58, 0.042, 1.93, 0.01, 0.03, 0.02, 0.026);
    sphere(g, 0xc4a15a, 0.01, 1.82, 0.03, 0.016, 0.02, 0.016);
    glow(g, 0, 1.92, 0.03, 0.44, 0.42, 0x8fd36a, 0.4);
  } else {
    sphere(g, 0xf4efe2, 0, 1.9, 0, 0.058);
    for (const [dx, dy, rot] of [[0.02, 1.93, 0.4], [-0.02, 1.93, -0.4], [0.02, 1.87, -0.4], [-0.02, 1.87, 0.4]]) {
      box(g, 0xb4232c, dx, dy, 0.04, 0.006, 0.03, 0.006).rotation.z = rot;
    }
    sphere(g, 0x1a2740, 0.03, 1.9, 0.04, 0.012);
    sphere(g, 0xf0d48a, 0, 1.78, 0.02, 0.028);
    box(g, 0x1a2740, 0, 1.78, 0.04, 0.03, 0.008, 0.008);
    glow(g, 0, 1.88, 0.03, 0.4, 0.4, 0xf0d48a, 0.38);
  }
  const label = paint(160, 48, c => {
    c.fillStyle = '#1a1214';
    c.fillRect(0, 0, 160, 48);
    c.fillStyle = '#ffe7b0';
    c.font = '600 28px Oswald';
    c.textAlign = 'center';
    c.fillText(cue.name.toUpperCase(), 80, 34);
  });
  face(g, new T.MeshBasicMaterial({ map: texture(label) }), 0, 0.64, 0.05, 0.24, 0.078);
  g.traverse(obj => {
    obj.userData.cueIndex = index;
    if (obj.isSprite) obj.visible = false;
  });
  return g;
}

function darkBand(id) {
  return { dragon: 0x5a1d22, fire: 0x1a0b09, tide: 0x0c2344, storm: 0x140e28, grove: 0x5a3a22, pitch: 0x0d1422 }[id];
}
