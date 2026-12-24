import * as T from 'three';
import { models } from './models';
import { bar, gallery, makeRoom, stoolPositions } from './room';
import { clothY, makeTable } from './table';
import { rack, shoot, step, stepSize, R, X, Z } from './pool';
import { finishTurn, lineUp, newMatch, taqiShot } from './match';
import { soundtrack } from './sound';
import { paint, poster } from './art';
import { cues } from './cues';
import { artwork } from './portfolio';

const { clamp, lerp } = T.MathUtils;
const start = { x: 0, z: 3.09, yaw: 0, pitch: -0.155 };
const targets = {
  talk: new T.Vector3(-3.27, 0.82, -1.97),
  pool: new T.Vector3(0, 0.91, 0.33),
  gallery: new T.Vector3(3.46, 1.16, -2.74),
  cues: new T.Vector3(4.15, 1.2, 1.34),
};

function local(x, z, wall) {
  const c = Math.cos(wall.yaw), s = Math.sin(wall.yaw);
  return [(x - wall.x) * c - (z - wall.z) * s, (x - wall.x) * s + (z - wall.z) * c];
}

function canWalk(x, z) {
  if (Math.abs(x) < 1.104 && Math.abs(z) < 1.85) return false;
  if (Math.abs(x) > 4.73 || z > 3.54 || z < -2.88) return false;
  const [bx, bz] = local(x, z, bar);
  const [gx, gz] = local(x, z, gallery);
  if (Math.abs(bx) < 2.28 && bz < 0.55) return false;
  if (stoolPositions.some(s => Math.hypot(bx - s, bz - 0.922) < 0.38)) return false;
  if (Math.abs(gx) < 2.51 && gz < 1.16) return false;
  return ![-1, 1].some(s => Math.hypot(x - s, z + 2.88) < 0.53 || Math.hypot(gx - s, gz - 1.38) < 0.54);
}

function initialGame(duel) {
  return { balls: rack(), match: newMatch(duel), shots: 0, angle: 0, power: 82, moving: false, scratch: false,
    count: 0, before: 0, contact: false, bank: false };
}

// Portrait wall frames get a printed mount; the gallery opens the uncropped original.
export function loadPictures() {
  return Promise.all(artwork.map(async ({ photo, print, label, date }) => {
    if (photo) {
      const image = new Image();
      image.src = `./gallery/${photo}.webp`;
      try {
        await image.decode();
        if (photo === 'resume') {
          const frame = paint(image.width, image.height, c => c.drawImage(image, 0, 0));
          return { frame, src: image.src };
        }
        const frame = paint(480, 640, c => {
          c.fillStyle = '#fbe2ac';
          c.fillRect(0, 0, 480, 640);
          c.fillStyle = ['#133837', '#173550', '#9a3924'][print];
          c.fillRect(14, 14, 452, 612);
          c.fillStyle = '#ffe9b8';
          c.textAlign = 'center';
          c.font = '600 66px Oswald';
          c.fillText(label, 240, 125, 402);
          const h = 452 * image.height / image.width;
          c.drawImage(image, 14, 338 - h / 2, 452, h);
          c.font = 'bold 36px monospace';
          c.fillText(date, 240, 580);
        });
        return { frame, src: image.src };
      } catch (error) {
        console.warn(`Using a print in place of ${photo}`, error);
      }
    }
    const frame = poster(print);
    return { frame, src: frame.toDataURL('image/jpeg', 0.85) };
  }));
}

export function mountRoom(canvas, pins, onOpen, onScore, onReady, onLost, pictures) {
  const mobile = window.matchMedia('(pointer: coarse), (max-width: 740px)').matches;
  const renderer = new T.WebGLRenderer({ canvas, antialias: !mobile });
  const scene = new T.Scene();
  scene.background = new T.Color(0x191321);
  scene.fog = new T.FogExp2(0x20151e, 0.044);
  const camera = new T.PerspectiveCamera(59, 1, 0.025, 32);
  const kit = models();
  const prints = pictures.map(p => p.frame);
  const { head, frames, cueLocks, rackCues } = makeRoom(scene, kit, prints);
  const host = head.parent;
  const barSpot = host.position.clone();
  const tableSpot = new T.Vector3(-0.73, 0, -2.15);
  let game = initialGame();
  const table = makeTable(scene, kit, game.balls);
  const audio = soundtrack();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const player = { ...start };
  let mode = 'room', cueInHand = false, width, height, tall, drag, frame, previous, accumulator = 0;
  const keys = new Set();
  const ray = new T.Raycaster();
  const bed = new T.Plane(new T.Vector3(0, 1, 0), -clothY - R);
  const pointer = new T.Vector2(), point = new T.Vector3();
  let lastClick = 0, activeUntil = 0, thinking = 0;
  function wake() { activeUntil = performance.now() + 900; }

  function resize() {
    wake();
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.4 : 1.75,
      Math.sqrt((mobile ? 850000 : 2400000) / (width * height))));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    tall = camera.aspect < 1.16;
    camera.fov = clamp(94 / camera.aspect, 57, 73);
    camera.updateProjectionMatrix();
  }

  function score(settled = false) {
    game.count = game.balls.slice(1).filter(b => b.sunk).length;
    if (settled) {
      game.match = finishTurn(game.match, game.count - game.before);
      if (!game.match.winner && game.match.turn === 'taqi') {
        game.opponent = taqiShot(game.balls);
        thinking = 1.55;
      } else if (!game.match.winner) {
        game.angle = lineUp(game.balls);
      }
    }
    onScore({ ...game.match, count: game.count, shots: game.shots, moving: game.moving,
      won: game.match.winner === 'you', shooter: game.shooter,
      scratch: game.scratch || game.balls[0].sunk, potted: game.count - game.before,
      contact: game.contact, bank: game.bank });
  }
  function canShoot() {
    return !game.moving && !game.match.winner && game.match.turn === 'you';
  }
  function strike() {
    if (mode === 'room' && cueInHand && canShoot()) playShot(game);
  }
  function playShot({ angle, power }) {
    game.shooter = game.match.turn;
    shoot(game.balls, angle, power);
    game.before = game.count;
    game.contact = game.bank = false;
    game.shots++;
    game.moving = true;
    game.scratch = false;
    audio.impact(4, false);
    score();
  }
  function physics(dt, now) {
    if (thinking > 0 && cueInHand && mode === 'room') {
      thinking -= dt;
      if (thinking <= 0) playShot(game.opponent);
    }
    if (!game.moving) return;
    accumulator += dt;
    while (accumulator >= stepSize && game.moving) {
      accumulator -= stepSize;
      const result = step(game.balls);
      game.moving = result.moving;
      game.scratch = result.scratch;
      if (result.rail && !game.contact) game.bank = true;
      const newContact = !game.contact && result.firstHit;
      if (newContact) game.contact = true;
      if (result.pocket || (result.hit > 0.15 && now - lastClick > 47)) {
        audio.impact(result.pocket ? 3 : result.hit, result.pocket);
        lastClick = now;
      }
      if (!game.moving || result.pocket || newContact) score(!game.moving);
    }
    if (!game.moving) accumulator = 0;
  }
  function onFelt(e) {
    pointer.set(e.clientX / width * 2 - 1, 1 - e.clientY / height * 2);
    ray.setFromCamera(pointer, camera);
    return ray.ray.intersectPlane(bed, point) && Math.abs(point.x) <= X + R && Math.abs(point.z) <= Z + R;
  }
  function aim(e) {
    if (!canShoot() || !onFelt(e)) return;
    const cue = game.balls[0];
    if (Math.hypot(point.x - cue.x, point.z - cue.z) > R)
      game.angle = Math.atan2(point.x - cue.x, cue.z - point.z);
  }
  function pick(nx, ny) {
    ray.setFromCamera(new T.Vector2(nx, ny), camera);
    const [cue] = ray.intersectObjects(rackCues, true);
    const [print] = ray.intersectObjects(frames, false);
    let nearest = cue?.distance ?? print?.distance ?? Infinity;
    let result = cue ? ['cue', cue.object.userData.cueIndex]
      : print ? ['gallery', print.object.userData.printIndex] : null;
    for (const [name, min, max] of [
      ['pool', [-0.94, 0.47, -1.68], [0.94, 0.94, 1.68]],
      ['talk', [host.position.x - 0.4, 0, host.position.z - 0.32], [host.position.x + 0.4, 2, host.position.z + 0.47]],
      ...(!cueInHand ? [['talk', [-5.25, 0.25, -3.39], [-1.48, 2.59, -1.08]]] : []),
    ]) {
      const box = new T.Box3(new T.Vector3(...min), new T.Vector3(...max));
      if (!ray.ray.intersectBox(box, point)) continue;
      const dist = point.distanceTo(camera.position);
      if (dist < nearest) {
        nearest = dist;
        result = [name];
      }
    }
    return result;
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0) return;
    wake();
    canvas.setPointerCapture(e.pointerId);
    const aiming = cueInHand && canShoot() && onFelt(e);
    drag = { x: e.clientX, y: e.clientY, yaw: player.yaw, pitch: player.pitch, moved: false, aiming };
    if (aiming) aim(e);
  }
  function move(e) {
    if (!e.isPrimary || mode !== 'room') return;
    if (!drag) {
      canvas.style.cursor = cueInHand && canShoot() && onFelt(e) ? 'crosshair' : '';
      return;
    }
    if (drag.aiming) return aim(e);
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) drag.moved = true;
    player.yaw = drag.yaw + dx * 0.005;
    player.pitch = clamp(drag.pitch + dy * 0.004, -1.18, 0.61);
  }
  function up(e) {
    if (!e.isPrimary) return;
    if (drag && !drag.moved && !drag.aiming && mode === 'room') {
      const target = pick(e.clientX / width * 2 - 1, 1 - e.clientY / height * 2);
      if (target?.[0] === 'pool') aim(e);
      if (target) onOpen(...target);
    }
    drag = null;
  }
  function clear() { keys.clear(); drag = null; }
  function keyDown(e) {
    if (e.ctrlKey || e.altKey || e.metaKey || mode !== 'room') return;
    if (e.target instanceof HTMLInputElement && e.code.startsWith('Arrow')) return;
    if (e.code === 'Space' && e.target instanceof HTMLButtonElement) return;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    wake();
    keys.add(e.code);
    if (e.code === 'Space') strike();
    if (e.code === 'KeyE') {
      const nearest = Object.entries(targets).sort((a, b) =>
        camera.position.distanceTo(a[1]) - camera.position.distanceTo(b[1]))[0];
      onOpen(...(pick(0, 0) || [nearest[0]]));
    }
    if (e.code === 'Home') Object.assign(player, start);
  }
  function keyUp(e) { keys.delete(e.code); }
  function axis(a, b) { return Number(keys.has(a)) - Number(keys.has(b)); }
  function walk(dt) {
    if (cueInHand && canShoot()) {
      game.angle += axis('ArrowRight', 'ArrowLeft') * dt * (keys.has('ShiftLeft') ? 0.12 : 1.2);
    } else {
      player.yaw += axis('ArrowLeft', 'ArrowRight') * dt * 1.6;
    }
    const f = axis('KeyW', 'KeyS') + axis('ArrowUp', 'ArrowDown'), side = axis('KeyD', 'KeyA');
    const speed = 2.28 * dt / Math.max(1, Math.hypot(side, f));
    const s = Math.sin(player.yaw), c = Math.cos(player.yaw);
    const x = player.x + (side * c - f * s) * speed;
    const z = player.z - (side * s + f * c) * speed;
    if (canWalk(x, player.z)) player.x = x;
    if (canWalk(player.x, z)) player.z = z;
  }
  function view(dt) {
    const dest = mode === 'talk' && !cueInHand
      ? { x: -2.34, z: -0.71, yaw: bar.yaw - (width <= 740 ? 0 : 0.31), pitch: width <= 740 ? -0.33 : -0.09 }
      : mode === 'gallery'
        ? { x: 2.08, z: -0.74, yaw: gallery.yaw, pitch: 0.12 }
        : player;
    const k = reduced || !previous ? 1 : 1 - Math.exp(-dt * 8.5);
    camera.position.x = lerp(camera.position.x, dest.x, k);
    camera.position.z = lerp(camera.position.z, dest.z, k);
    camera.position.y = lerp(camera.position.y, mode === 'talk' && !cueInHand ? 1.645 : 1.83, k);
    const delta = dest.yaw - camera.rotation.y;
    camera.rotation.set(lerp(camera.rotation.x, dest.pitch, k),
      camera.rotation.y + Math.atan2(Math.sin(delta), Math.cos(delta)) * k, 0, 'YXZ');
    camera.updateMatrixWorld();
    if (mode !== 'room' || cueInHand) return;
    for (const [name, pos] of Object.entries(targets)) {
      const el = pins[name];
      point.copy(pos).project(camera);
      let x = (point.x + 1) * width / 2;
      let y = (1 - point.y) * height / 2;
      const side = name !== 'pool';
      const home = Math.hypot(player.x, player.z - start.z) < 0.2 && Math.cos(player.yaw) > 0.96;
      if (home && side) {
        x = name === 'talk' ? Math.max(85, x) : Math.min(width - 77, x);
        if (tall) y = height * 0.476;
      }
      el.hidden = point.z > 1 || x < 60 || x > width - 60 || y < 90 || y > height - 96;
      el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%, -50%)`;
    }
  }
  function render(now) {
    frame = requestAnimationFrame(render);
    if (document.hidden) return;
    if (drag || keys.size || game.moving || (thinking > 0 && cueInHand && mode === 'room')) wake();
    if (now > activeUntil && (mobile || reduced || !['room', 'talk'].includes(mode) || now - previous < 80)) return;
    const dt = Math.min(0.066, (now - (previous || now)) / 1000);
    if (mode === 'room') walk(dt);
    physics(dt, now);
    table.update(game, cueInHand, dt);
    view(dt);
    const atTable = cueInHand && game.match.duel;
    host.position.copy(atTable ? tableSpot : barSpot);
    host.rotation.y = atTable ? 0.28 : bar.yaw;
    host.visible = !atTable || camera.position.distanceTo(head.getWorldPosition(point)) > 0.62;
    if (!reduced) {
      head.rotation.y = atTable ? Math.atan2(game.balls[0].x - tableSpot.x, game.balls[0].z - tableSpot.z) - 0.28
        : cueInHand && mode === 'room' ? 0.38 : Math.sin(now * 0.001) * 0.12;
      head.rotation.x = cueInHand && mode === 'room' ? 0.16 + (game.moving ? Math.sin(now * 0.009) * 0.09 : 0) : 0;
      head.rotation.z = Math.cos(now * 0.0013) * 0.045;
    }
    renderer.render(scene, camera);
    previous = now;
  }
  resize();
  const events = [
    [window, 'resize', resize], [window, 'keydown', keyDown], [window, 'keyup', keyUp],
    [window, 'blur', clear], [canvas, 'pointerdown', down], [canvas, 'pointermove', move],
    [canvas, 'pointerup', up], [canvas, 'pointercancel', clear], [canvas, 'webglcontextlost', onLost],
  ];
  events.forEach(([el, type, fn]) => el.addEventListener(type, fn));
  render(performance.now());
  onReady(pictures.map(p => p.src));
  return {
    setMode(value, equipped) { mode = value; cueInHand = equipped; canvas.style.cursor = ''; clear(); wake(); },
    hold(key, pressed) { if (pressed) keys.add(key); else keys.delete(key); },
    resetView() { Object.assign(player, start); wake(); },
    strike,
    getPower() { return game.power; },
    power(value) { game.power = value; wake(); },
    equip(id) { table.equip(id); wake(); },
    unlock(cueIds) {
      rackCues.forEach((cue, index) => {
        const open = cueIds.includes(cues[index].id);
        cueLocks[index].visible = !open;
        cue.traverse(obj => { if (obj.isSprite) obj.visible = open; });
      });
      wake();
    },
    reset(duel = game.match.duel) {
      game = { ...initialGame(duel), power: game.power };
      accumulator = thinking = 0;
      score();
      wake();
    },
    audio,
    dispose() {
      cancelAnimationFrame(frame);
      events.forEach(([el, type, fn]) => el.removeEventListener(type, fn));
      scene.traverse(obj => {
        if (obj.isInstancedMesh) obj.dispose();
        obj.geometry?.dispose();
        obj.material?.map?.dispose();
        obj.material?.dispose();
      });
      renderer.dispose();
      audio.dispose();
    }
  };
}
