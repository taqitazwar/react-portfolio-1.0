export function paint(width, height, draw) {
  const sheet = document.createElement('canvas');
  sheet.width = width;
  sheet.height = height;
  draw(sheet.getContext('2d'), width, height);
  return sheet;
}

export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function grain(c, w, h, strength) {
  const rand = random(297);
  const data = c.getImageData(0, 0, w, h);
  for (let i = 0; i < data.data.length; i += 4) {
    const n = (rand() - 0.5) * strength;
    for (let j = 0; j < 3; j++) data.data[i + j] += n;
  }
  c.putImageData(data, 0, 0);
}

export function halo() {
  return paint(256, 256, c => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (const [t, a] of [[0, 1], [0.16, 0.65], [0.45, 0.22], [1, 0]]) {
      g.addColorStop(t, `rgba(255,255,255,${a})`);
    }
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
}

export function surface(kind) {
  const rand = random(89);
  return paint(1024, 1024, (c, w, h) => {
    const brick = kind === 'brick';
    c.fillStyle = brick ? '#251d21' : '#28181b';
    c.fillRect(0, 0, w, h);
    const rows = brick ? 20 : kind === 'floor' ? 12 : 1;
    for (let j = 0; j < rows; j++) {
      const length = brick ? 128 : kind === 'floor' ? 512 : w;
      const y = j * h / rows, height = h / rows;
      for (let x = -length * (j % 2) / 2; x < w; x += length) {
        const l = rand() * 9;
        c.fillStyle = brick ? `hsl(9, 23%, ${23 + l}%)` : `hsl(20, 48%, ${27 + l}%)`;
        c.beginPath();
        c.roundRect(x + 1, y + 1, length - 3, height - 3, brick ? 5 : 1);
        c.fill();
        c.fillStyle = '#fcbd7830';
        c.fillRect(x + 3, y + 1, length - 7, 2);
        if (!brick) {
          for (let k = 0; k < height * 1.8; k++) {
            const sy = y + height * rand();
            c.strokeStyle = rand() > 0.5 ? '#10070933' : '#ffcd880f';
            c.beginPath();
            c.moveTo(x, sy);
            c.bezierCurveTo(x + length * 0.7, sy + rand() * 16, x + length / 3, sy - 6, x + length, sy);
            c.stroke();
          }
        }
      }
    }
    grain(c, w, h, brick ? 27 : 13);
  });
}

export function felt() {
  return paint(512, 1024, (c, w, h) => {
    const g = c.createRadialGradient(256, 461, 6, 256, 461, 604);
    g.addColorStop(0, '#28be90');
    g.addColorStop(0.65, '#138560');
    g.addColorStop(1, '#07533e');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 20; i++) {
      c.strokeStyle = `rgba(0,22,18,${0.1 * Math.exp(-i / 5)})`;
      c.strokeRect(i, i, w - 2 * i, h - 2 * i);
    }
    grain(c, w, h, 21);
  });
}

export function ballSkin(id) {
  return paint(256, 128, c => {
    const color = ['#fffbe6', '#ffbc08', '#1455ee', '#ed3425', '#8542cc', '#ff6200', '#019760', '#ac192a', '#13101b'][id > 8 ? id - 8 : id];
    c.fillStyle = '#fff5dc';
    c.fillRect(0, 0, 256, 128);
    c.fillStyle = color;
    if (id > 8) c.fillRect(0, 37, 256, 54);
    else c.fillRect(0, 0, 256, 128);
    if (!id) return;
    for (const x of [64, 192]) {
      c.fillStyle = '#fff7de';
      c.beginPath();
      c.arc(x, 64, 17, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#110f17';
      c.font = 'bold 23px Arial';
      c.textAlign = 'center';
      c.fillText(id, x, 72);
    }
  });
}

export function neon() {
  return paint(1536, 768, c => {
    c.textAlign = 'center';
    c.lineJoin = c.lineCap = 'round';
    for (const [color, blur, line] of [['#ff2914', 80, 22], ['#ff341c', 32, 14], ['#ff6147', 14, 9], ['#ffe5c7', 4, 5]]) {
      c.shadowColor = color;
      c.shadowBlur = blur;
      c.strokeStyle = c.fillStyle = color;
      c.lineWidth = line;
      c.save();
      c.translate(754, 436);
      c.rotate(-0.073);
      c.font = '438px Yellowtail, cursive';
      c.strokeText("Taqi’s", 0, 0);
      c.fillText("Taqi’s", 0, 0);
      c.restore();
      for (const side of [-1, 1]) {
        for (let j = -1; j <= 1; j++) {
          c.beginPath();
          c.moveTo(768 + side * 515, 315 + j * 39);
          c.lineTo(768 + side * (654 - Math.abs(j) * 36), 315 + j * 71);
          c.stroke();
        }
      }
      c.shadowColor = '#ff930f';
      c.fillStyle = blur === 4 ? '#fff4bd' : '#ff9b22';
      c.font = 'bold 91px Arial';
      [...'BILLIARDS'].forEach((letter, i) => c.fillText(letter, 768 + (i - 4) * 103, 645));
    }
  });
}

// Original screen-print style stand-ins for the event photos.
export function poster(index) {
  const rand = random(38 + index);
  return paint(480, 640, (c, w, h) => {
    const [sky, sun, mid, ink, title] = [
      ['#f77446', '#ffe095', '#b04631', '#112e38', 'ST. JOHN’S'],
      ['#32889a', '#ffb342', '#145569', '#17273d', 'ROBOTICS'],
      ['#e6ac55', '#ffe7a1', '#db5433', '#392434', 'FOOD BANK'],
      ['#62ad9f', '#ffe895', '#287375', '#122d3a', 'EAST COAST'],
      ['#ec7945', '#ffe4a0', '#bf3928', '#222339', 'MARKETPLACE'],
      ['#49a598', '#fff0af', '#177470', '#132f44', 'EBAY'],
      ['#ffaf63', '#ffec8b', '#bf4d31', '#242139', 'TLC SOFTBALL'],
      ['#af8fcb', '#ffeebd', '#624480', '#201b38', 'COLAB FOOTY'],
    ][index];
    c.fillStyle = '#ffdfa2';
    c.fillRect(0, 0, w, h);
    c.save();
    c.beginPath();
    c.rect(16, 16, 448, 608);
    c.clip();
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    function circle(x, y, r, color) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    function shape(color, ...points) {
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
      c.fill();
    }
    circle(280, 203, 137, sun);
    shape(mid, 0, 374, 123, 164, 248, 309, 375, 200, 480, 263, 480, 640, 0, 640);
    shape(ink, 0, 310, 210, 412, 480, 322, 480, 640, 0, 640);
    if (index === 0) {
      for (let i = 0; i < 6; i++) {
        const x = i * 80, y = 258 + 22 * i;
        shape(ink, x, y, x + 40, y - 40, x + 80, y, x + 80, y + 120, x, y + 120);
        c.fillStyle = i % 2 ? '#328383' : '#d44e2e';
        c.fillRect(x + 5, y, 70, 114);
        c.fillStyle = sun;
        for (let j = 0; j < 4; j++) c.fillRect(x + 16 + j % 2 * 30, y + 18 + Math.floor(j / 2) * 39, 14, 23);
      }
    } else if (index === 1) {
      for (const [x, y, angle, size] of [[140, 406, -0.35, 235], [60, 185, 1.72, 245], [307, 222, 0.45, 92]]) {
        c.save();
        c.translate(x, y);
        c.rotate(angle);
        c.fillStyle = ink;
        c.fillRect(-32, -size, 64, size);
        c.fillStyle = '#ff6d30';
        c.fillRect(-21, -size, 42, size);
        c.restore();
        circle(x, y, 51, ink);
        circle(x, y, 29, sky);
        circle(x, y, 15, sun);
      }
      c.fillStyle = sun;
      c.fillRect(306, 320, 90, 90);
    } else if (index === 2) {
      for (let i = 0; i < 7; i++) {
        const x = 88 + rand() * 304, y = 228 + rand() * 101;
        circle(x, y, 72, ink);
        circle(x, y, 65, i % 2 ? '#dc4730' : '#ff8040');
        shape('#22635b', x, y - 44, x - 38, y - 107, x + 5, y - 82, x + 49, y - 101);
      }
      c.fillStyle = mid;
      c.fillRect(57, 326, 366, 117);
      c.fillStyle = sun;
      c.fillRect(70, 337, 340, 9);
    } else if (index === 3) {
      for (let i = 0; i < 32; i++) {
        const x = rand() * w;
        shape(ink, x, 210 + rand() * 170, x - 29, 440, x + 29, 440);
      }
      shape(sun, 186, 417, 260, 417, 201, 439, 376, 497, 140, 497, 181, 442);
    } else if (index < 6) {
      c.fillStyle = ink;
      c.fillRect(50, 160, 380, 232);
      c.fillStyle = sun;
      c.textAlign = 'center';
      c.font = '600 83px Oswald';
      c.fillText(index === 4 ? '$30,000+' : '$10,000', 240, 275);
      c.font = 'bold 23px monospace';
      c.fillText('CAD / BOT REVENUE', 240, 337);
    } else {
      circle(238, 270, 151, ink);
      circle(238, 270, 140, sun);
      if (index === 6) {
        for (const side of [-1, 1]) {
          c.strokeStyle = mid;
          c.lineWidth = 11;
          c.setLineDash([6, 5]);
          c.beginPath();
          c.arc(238 + side * 221, 270, 165, (side === 1 ? Math.PI : 0) - 0.79, (side === 1 ? Math.PI : 0) + 0.79);
          c.stroke();
        }
      } else {
        c.translate(238, 270);
        for (let i = 0; i < 5; i++) {
          c.rotate(2 * Math.PI / 5);
          shape(ink, 0, 0, -52, -17, 0, -56, 52, -17);
          shape(ink, -5, -54, 5, -54, 5, -99, 44, -134, -44, -134, -5, -99);
        }
        c.setTransform(1, 0, 0, 1, 0, 0);
      }
    }
    c.fillStyle = ink;
    c.fillRect(0, 493, w, 150);
    c.fillStyle = '#ffe4af';
    c.textAlign = 'center';
    c.font = '600 64px Oswald, sans-serif';
    c.fillText(title, 240, 579, 408);
    c.restore();
    grain(c, w, h, 26);
  });
}
