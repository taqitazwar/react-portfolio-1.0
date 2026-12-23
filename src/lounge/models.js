import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { halo, surface } from './art';

export const gold = 0xc38136, dark = 0x21151a, oak = 0x713522;
export const pi = Math.PI;

export function texture(canvas, x = 1, y = 1) {
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(x, y);
  map.anisotropy = 4;
  return map;
}

export function group(parent, x = 0, y = 0, z = 0, yaw = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  return g;
}

export function models() {
  const colors = new Map();
  const radial = texture(halo());
  const wood = new T.MeshPhongMaterial({ map: texture(surface('wood')), shininess: 42, specular: 0x965032 });
  function mesh(g, geo, color, x, y, z) {
    if (typeof color === 'number' && !colors.has(color)) {
      colors.set(color, new T.MeshPhongMaterial({
        color, shininess: 45, specular: color === gold ? 0xffcd73 : 0x261c19
      }));
    }
    const obj = new T.Mesh(geo, colors.get(color) || color);
    obj.position.set(x, y, z);
    g.add(obj);
    return obj;
  }
  const box = (g, m, x, y, z, w, h, d, r) => mesh(g,
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), m, x, y, z);
  const cylinder = (g, m, x, y, z, top, h, bottom = top, n = 24) =>
    mesh(g, new T.CylinderGeometry(top, bottom, h, n), m, x, y, z);
  function sphere(g, m, x, y, z, w, h = w, d = w) {
    const obj = mesh(g, new T.SphereGeometry(1, 20, 14), m, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  const face = (g, m, x, y, z, w, h) => mesh(g, new T.PlaneGeometry(w, h), m, x, y, z);
  function glow(g, x, y, z, w, h, color, opacity) {
    const sprite = new T.Sprite(new T.SpriteMaterial({
      map: radial, color, blending: T.AdditiveBlending, transparent: true, opacity, depthWrite: false
    }));
    sprite.position.set(x, y, z);
    sprite.scale.set(w, h, 1);
    g.add(sprite);
  }
  function shadow(g, x, y, z, w, d, opacity = 0.86) {
    const m = new T.MeshBasicMaterial({ map: radial, color: 0x070306, transparent: true, opacity, depthWrite: false });
    const s = face(g, m, x, y, z, w, d);
    s.rotation.x = -pi / 2;
    return s;
  }
  return { mesh, sphere, cylinder, box, face, shadow, glow, wood };
}

// Batch stationary scenery by finish; moving objects stay in independent groups.
export function bake(root) {
  const batches = new Map();
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  root.traverse(obj => {
    if (!obj.isMesh || obj.material.transparent) return;
    const m = obj.material;
    if (!batches.has(m)) batches.set(m, []);
    batches.get(m).push(obj);
  });
  for (const [m, objects] of batches) {
    if (objects.length < 2) continue;
    const parts = objects.map(obj => {
      const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry;
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse, obj.matrixWorld));
      obj.removeFromParent();
      obj.geometry.dispose();
      return geo;
    });
    root.add(new T.Mesh(mergeGeometries(parts), m));
  }
}
