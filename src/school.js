// The school: one classroom, and the field with the building, the gate and the covered court.
import * as T from 'three';
import { toon, lerp, damp } from './mat.js';
import { Block, rng } from './kit.js';
import { canvasTex } from './cast.js';
import { AT, put, part, decal, hills, grass, frame, glass, quiet, curtain, outside, kanal } from './sets.js';
import { URI } from './items.js';
import { drawIcon } from './bins.js';
import { sign } from './cars.js';
import { junk } from './eco.js';
import { crowd } from './crowd.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos;

// ==================== the classroom =====================
export function classroom(scene) {
  const X = AT.classroom,
    W = { x: X, r: 8, g: new T.Group(), rainZ: -7.6 };
  W.g.position.x = X;
  scene.add(W.g);
  const b = new Block(71),
    w = 3.3,
    h = 2.9,
    zb = -2.5,
    door = [-2.8, -1.92, 0, 1.98],
    wins = [
      [-1.02, 0.28],
      [0.62, 1.92],
    ];
  b.planks(-w, w, zb, 9.4, 0.24, ['#c9a273', '#c19a6b', '#d2ad80', '#bb9262']);
  b.wall('back', zb, -w, w, h, '#fdf0cf', {
    low: 0.94,
    lowC: '#86c2dc',
    holes: [door, ...wins.map(([a, c]) => [a, c, 1.02, 2.14])],
  });
  b.wall('left', -w, zb, 6.0, h, '#f8e8c2', { low: 0.94, lowC: '#7bb8d3' });
  b.wall('right', w, zb, 6.0, h, '#f8e8c2', { low: 0.94, lowC: '#7bb8d3' });
  {
    const c = new T.PlaneGeometry(w * 2, 8.6, 8, 10).rotateX(PI / 2);
    c.translate(0, h, 1.7);
    b.add(c, '#efe6d2', { flat: true, j: 0 });
    for (let i = 0; i < 4; i++) b.box(0, h - 0.1, zb + 0.7 + i * 1.9, w * 2, 0.1, 0.12, '#d8c9a8', { flat: true });
  }
  frame(b, -2.36, 0.99, zb, 0.88, 1.98, '#fffaf0', 1, 1);
  b.box(-2.36, -0.005, zb, 0.94, 0.02, 0.2, '#8a7a66');
  for (const [a, c] of wins) frame(b, (a + c) / 2, 1.58, zb, c - a, 1.12, '#fffaf0', 3, 2);
  // the blackboard, with today's lesson
  b.box(-w + 0.03, 0.92, -0.62, 0.05, 1.16, 2.72, '#a8693f');
  b.box(-w + 0.085, 0.9, -0.62, 0.09, 0.035, 2.6, '#c98a4c');
  for (let i = 0; i < 3; i++)
    b.box(-w + 0.1, 0.935, -1.2 + i * 0.16, 0.02, 0.018, 0.08, ['#fffdf6', '#ffd44f', '#8fd0f5'][i], { flat: true });
  {
    const m = decal(2.56, 1.02, 1024, 408, (g, WW, H) => {
      g.fillStyle = '#2f5f4c';
      g.fillRect(0, 0, WW, H);
      const r = rng(3);
      for (let i = 0; i < 26; i++) {
        g.strokeStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`;
        g.lineWidth = 14 + r() * 40;
        g.beginPath();
        g.moveTo(r() * WW, r() * H);
        g.lineTo(r() * WW, r() * H);
        g.stroke();
      }
      g.fillStyle = '#fdfdf4';
      g.textAlign = 'center';
      g.font = '700 70px "Playpen Sans", sans-serif';
      g.fillText('Saan ito dapat itapon?', WW / 2, 86);
      g.strokeStyle = '#fdfdf4';
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(170, 110);
      g.lineTo(854, 106);
      g.stroke();
      ['b', 'r', 't', 's'].forEach((k, i) => {
        const x = 140 + i * 248,
          c = { b: '#8fe08a', r: '#8fd0f5', t: '#e9e6da', s: '#ff9f8f' }[k];
        g.strokeStyle = c;
        g.lineWidth = 7;
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(x - 66, 172);
        g.lineTo(x - 54, 318);
        g.lineTo(x + 54, 318);
        g.lineTo(x + 66, 172);
        g.closePath();
        g.stroke();
        g.beginPath();
        g.moveTo(x - 76, 172);
        g.lineTo(x + 76, 172);
        g.stroke();
        drawIcon(g, k, x, 244, 92, c, '#2f5f4c');
        g.fillStyle = c;
        g.font = '700 40px "Playpen Sans", sans-serif';
        g.fillText(URI[k].name, x, 372, 236);
      });
    });
    put(m, -w + 0.062, 1.5, -0.62, PI / 2);
    W.g.add(m);
  }
  // teacher's table, posters, clock, speaker
  b.box(-2.62, 0.64, 0.98, 0.62, 0.05, 1.1, '#b9774a', { r: 0.015 });
  for (const x of [-2.86, -2.38]) for (const z of [0.5, 1.46]) b.box(x, 0, z, 0.06, 0.64, 0.06, '#8a5436');
  b.box(-2.4, 0.3, 0.98, 0.03, 0.34, 0.96, '#a8693f');
  for (let i = 0; i < 3; i++)
    b.box(-2.64, 0.69 + i * 0.035, 1.26, 0.24, 0.033, 0.18, ['#e4473a', '#2a9d8f', '#ffc93c'][i], { ry: 0.1 * i });
  b.cyl(-2.6, 0.69, 0.7, 0.036, 0.04, 0.09, '#2f7fd0', { n: 14 });
  for (let i = 0; i < 3; i++)
    b.cyl(-2.6 + i * 0.012 - 0.012, 0.74, 0.7, 0.006, 0.006, 0.12, ['#ffc93c', '#e4473a', '#3fbf7a'][i], {
      rz: 0.15 * (i - 1),
    });
  b.cyl(-1.47, 2.36, zb + 0.03, 0.17, 0.17, 0.04, '#fffaf0', { rx: PI / 2, n: 26 });
  b.cyl(-1.47, 2.36, zb + 0.02, 0.19, 0.19, 0.04, '#2d4a7c', { rx: PI / 2, n: 26 });
  b.box(-1.47, 2.35, zb + 0.078, 0.014, 0.12, 0.008, '#2d2932', { flat: true });
  b.box(-1.43, 2.35, zb + 0.078, 0.09, 0.014, 0.008, '#2d2932', { flat: true });
  b.box(0.45, 2.3, zb + 0.07, 0.34, 0.24, 0.14, '#f4f1e8', { r: 0.02 });
  for (let i = 0; i < 5; i++) b.box(0.45, 2.345 + i * 0.034, zb + 0.146, 0.26, 0.012, 0.006, '#8f98a3', { flat: true });
  {
    const m = decal(0.62, 0.8, 400, 516, (g, WW, H) => {
      g.fillStyle = '#1d2f5e';
      g.fillRect(0, 0, WW, H);
      g.fillStyle = '#ffc400';
      g.font = '700 46px "Playpen Sans", sans-serif';
      g.textAlign = 'center';
      g.fillText('Mga planeta', WW / 2, 62);
      const c = ['#f5b62e', '#b5a89a', '#e8a35c', '#4fa3e0', '#d9573c', '#d8a878', '#e6cf95'];
      c.forEach((k, i) => {
        const a = i * 0.92,
          d = i ? 44 + i * 25 : 0;
        g.strokeStyle = 'rgba(255,255,255,.28)';
        g.lineWidth = 2;
        if (i) {
          g.beginPath();
          g.arc(200, 296, d, 0, 7);
          g.stroke();
        }
        g.fillStyle = k;
        g.beginPath();
        g.arc(200 + C(a) * d, 296 + S(a) * d, i ? 9 + (i % 3) * 5 : 34, 0, 7);
        g.fill();
      });
    });
    put(m, -1.47, 1.58, zb + 0.022);
    W.g.add(m);
  }
  // the tall cabinet and the bookshelf
  W.cab = new T.Group();
  {
    const c = new Block(72);
    c.box(0, 0.04, 0, 0.86, 1.8, 0.46, '#b9774a', { lo: 0.9 });
    c.box(0, 0, 0.01, 0.8, 0.05, 0.4, '#8a5436');
    for (const s of [-1, 1]) {
      c.box(s * 0.21, 0.1, 0.235, 0.39, 1.68, 0.02, '#cf8d58', { flat: true });
      c.box(s * 0.21, 0.2, 0.248, 0.29, 0.66, 0.012, '#b9774a', { flat: true });
      c.box(s * 0.21, 1.02, 0.248, 0.29, 0.66, 0.012, '#b9774a', { flat: true });
      c.ball(s * 0.045, 0.94, 0.262, 0.022, '#f0cd62');
    }
    W.cab.add(part(c));
    put(W.cab, 2.6, 0, zb + 0.27);
  }
  W.g.add(W.cab);
  b.box(3.1, 0, -0.95, 0.34, 0.06, 1.5, '#8a5436');
  for (const y of [0.06, 0.48, 0.9]) b.box(3.1, y, -0.95, 0.34, 0.035, 1.5, '#c98a4c');
  for (const z of [-1.69, -0.21]) b.box(3.1, 0, z, 0.35, 1.28, 0.04, '#b9774a');
  b.box(3.26, 0.04, -0.95, 0.03, 1.22, 1.46, '#a8693f');
  b.box(3.1, 1.27, -0.95, 0.36, 0.035, 1.54, '#c98a4c');
  const books = (n, seed, f) => {
    const c = new Block(seed),
      r = rng(seed);
    f(c, r, ['#e4473a', '#2f7fd0', '#ffc93c', '#2a9d8f', '#8262b0', '#f2793a', '#e8577e', '#5fb7e8']);
    return part(c);
  };
  W.books = books(0, 8, (c, r, k) => {
    for (const y of [0.515, 0.935]) {
      let z = -1.62;
      while (z < -0.34) {
        const t = 0.045 + r() * 0.035,
          hh = 0.22 + r() * 0.08;
        c.box(3.06, y, z + t / 2, 0.2, hh, t - 0.004, k[Math.floor(r() * 8)], { flat: true });
        z += t;
      }
    }
    for (let i = 0; i < 3; i++) c.box(3.06, 0.1 + i * 0.05, -1.3, 0.22, 0.046, 0.3, k[i + 2], { flat: true });
  });
  W.g.add(W.books);
  W.g.add(quiet(b.build({})));
  W.out = outside(0, zb, { px: 1.6 });
  W.out.position.y = -1.15;
  W.g.add(W.out);
  {
    const r = new Block(75);
    r.box(0, -0.06, zb - 0.75, 9, 0.06, 1.4, '#cbbca6');
    r.box(0, 0.86, zb - 1.42, 9, 0.07, 0.1, '#2f8f6b');
    for (let i = 0; i < 26; i++) r.box(-4.4 + i * 0.35, 0, zb - 1.42, 0.05, 0.88, 0.05, '#2f8f6b');
    W.g.add(part(r));
  }
  W.winG = [];
  for (const [a, c] of wins) {
    const g = glass(c - a, 1.12);
    put(g, (a + c) / 2, 1.58, zb - 0.03);
    W.g.add(g);
    W.winG.push(g);
  }
  // curtains: gathered at the sides, or drawn
  W.curt = [];
  for (const [a, c] of wins)
    for (const s of [-1, 1]) {
      const m = curtain((c - a) / 2 + 0.1, 1.34, '#5b8fd0', '#ffd98a', { sw: 0.5 });
      m.position.set(0, 2.24, zb + 0.13);
      W.g.add(m);
      W.curt.push({ m, s, e: s < 0 ? a - 0.06 : c + 0.06, hw: ((c - a) / 2 + 0.1) / 2 });
    }
  for (const [a, c] of wins) {
    const r = new T.Mesh(
      new T.CylinderGeometry(0.015, 0.015, c - a + 0.34, 8).rotateZ(PI / 2),
      toon({ color: '#a8693f' }),
    );
    put(r, (a + c) / 2, 2.26, zb + 0.13);
    W.g.add(r);
  }
  W.shut = W.shutT = 0;
  W.doorG = new T.Group();
  {
    const d = new Block(3);
    d.box(0.43, 0.01, 0, 0.86, 1.95, 0.05, '#3f8f86');
    for (const k of [0.24, 0.7]) d.box(0.43, 1.95 * k - 0.28, 0.028, 0.58, 0.58, 0.02, '#347a72', { flat: true });
    d.box(0.77, 0.86, 0.035, 0.07, 0.17, 0.02, '#d7dde4', { flat: true });
    d.ball(0.77, 0.96, 0.06, 0.028, '#f0cd62');
    W.doorG.add(part(d));
    put(W.doorG, -2.79, 0, zb + 0.02);
  }
  W.g.add(W.doorG);
  W.doorT = W.doorK = 0;
  // lights that can swing
  W.lampM = new T.MeshBasicMaterial({ color: '#fffbe6', toneMapped: false });
  W.lamps = [];
  for (const [x, z] of [
    [-0.9, -0.5],
    [1.25, -0.5],
    [0.2, 1.9],
  ]) {
    const g = new T.Group(),
      c = new Block(5);
    for (const s of [-1, 1]) c.cyl(s * 0.42, -0.46, 0, 0.006, 0.006, 0.46, '#6b6670', { n: 5 });
    c.box(0, -0.52, 0, 1.16, 0.06, 0.16, '#f4f1e8');
    g.add(part(c));
    const t = new T.Mesh(new T.CylinderGeometry(0.024, 0.024, 1.06, 12).rotateZ(PI / 2), W.lampM);
    t.position.y = -0.545;
    g.add(t);
    put(g, x, h, z);
    W.g.add(g);
    W.lamps.push(g);
  }
  W.swing = 0;
  // desks and chairs
  const desk = () => {
      const c = new Block(76);
      c.box(0, 0.625, 0, 0.78, 0.04, 0.52, '#e0a860', { r: 0.014 });
      c.box(0, 0.54, 0, 0.66, 0.085, 0.42, '#c98a4c');
      for (const x of [-0.34, 0.34]) for (const z of [-0.2, 0.2]) c.box(x, 0, z, 0.04, 0.62, 0.04, '#5b7fa6');
      for (const x of [-0.34, 0.34]) c.box(x, 0.1, 0, 0.03, 0.03, 0.4, '#5b7fa6');
      return part(c);
    },
    chair = (k) => {
      const c = new Block(77);
      c.box(0, 0.36, 0, 0.38, 0.035, 0.36, k, { r: 0.012 });
      for (const x of [-0.16, 0.16]) for (const z of [-0.15, 0.15]) c.box(x, 0, z, 0.03, 0.36, 0.03, '#5b7fa6');
      for (const z of [-0.14, 0.14]) c.box(0.17, 0.38, z, 0.03, 0.4, 0.03, '#5b7fa6');
      c.box(0.17, 0.58, 0, 0.025, 0.17, 0.34, k, { r: 0.01 });
      return part(c);
    };
  W.D = [
    [0.0, 0.42],
    [1.16, 0.42],
    [-0.62, -1.1],
    [0.54, -1.1],
    [1.62, -1.1],
  ];
  W.desks = W.D.map(([x, z]) => {
    const g = put(desk(), x, 0, z);
    W.g.add(g);
    return g;
  });
  W.chairs = W.D.map(([x, z], i) => {
    const g = put(chair(['#ffc93c', '#e4473a', '#2a9d8f', '#f2793a', '#5fb7e8'][i]), x + 0.52, 0, z);
    W.g.add(g);
    return g;
  });
  {
    const c = new Block(78);
    for (const [x, z, k] of [
      [-0.1, 0.4, '#2f7fd0'],
      [1.06, 0.44, '#e8577e'],
      [-0.68, -1.08, '#ffc93c'],
      [0.48, -1.14, '#2a9d8f'],
      [1.58, -1.08, '#8262b0'],
    ]) {
      c.box(x, 0.666, z, 0.24, 0.018, 0.18, k, { flat: true, ry: 0.15 });
      c.box(x + 0.02, 0.685, z, 0.21, 0.004, 0.16, '#fffdf6', { flat: true, ry: 0.15 });
      c.cyl(x - 0.2, 0.672, z - 0.06, 0.006, 0.006, 0.15, '#ffc93c', { rx: PI / 2, ry: 0.6, n: 6 });
    }
    W.notes = part(c);
    W.g.add(W.notes);
  }
  W.bags = new T.Group();
  {
    const c = new Block(79);
    for (const [x, z, k] of [
      [2.16, 0.1, '#f2793a'],
      [0.1, -1.5, '#e8577e'],
      [1.2, -1.52, '#3fbf7a'],
    ]) {
      c.box(x, 0, z, 0.26, 0.3, 0.16, k, { r: 0.05 });
      c.box(x, 0.04, z + 0.085, 0.18, 0.12, 0.04, k, { r: 0.02, lo: 0.7 });
    }
    W.bags.add(part(c));
    W.g.add(W.bags);
  }
  // classmates, made when a scene first needs them
  const K = {},
    kids = {
      chair: [
        [-0.1, -1.1, -1.35, { seed: 3, pose: 'chair' }],
        [1.06, -1.1, -1.35, { seed: 4, pose: 'chair' }],
      ],
      few: [[1.06, -1.1, -1.35, { seed: 4, pose: 'chair' }]],
      row: [
        [1.75, -1.25, -0.5, { seed: 3 }],
        [2.25, -0.95, -0.7, { seed: 4 }],
        [2.62, -1.45, -0.7, { seed: 8 }],
        [-1.75, -1.55, 0.5, { seed: 11 }],
        [2.85, -0.4, -0.9, { seed: 14 }],
      ],
      labas: [
        [1.55, -1.7, -0.4, { seed: 3, mood: 'worried' }],
        [2.05, -1.45, -0.5, { seed: 4, mood: 'worried' }],
      ],
    };
  W.kids = (p) => {
    for (const k in K) K[k].visible = k === p;
    if (p && !K[p]) {
      K[p] = crowd(kids[p]);
      W.g.add(K[p]);
    }
  };
  W.update = (dt, t) => {
    W.doorK = damp(W.doorK, W.doorT, 5, dt);
    W.doorG.rotation.y = -W.doorK * 1.6;
    W.shut = damp(W.shut, W.shutT, 3, dt);
    for (const c of W.curt) {
      const k = lerp(0.3, 1.0, W.shut);
      c.m.scale.x = k;
      c.m.position.x = c.e - c.s * c.hw * k;
    }
    for (const k in K) if (K[k].visible) K[k].userData.move(t, 1);
  };
  W.lit = (v) => W.lampM.color.set(v ? '#fffbe6' : '#8d98ab');
  W.reset = () => {
    W.doorT = W.doorK = 0;
    W.shut = W.shutT = 0;
    W.lit(true);
    W.desks.forEach((d, i) => {
      d.visible = true;
      put(d, W.D[i][0], 0, W.D[i][1]);
    });
    W.chairs.forEach((c, i) => {
      c.visible = true;
      c.rotation.set(0, 0, 0);
      c.position.set(W.D[i][0] + 0.52, 0, W.D[i][1]);
    });
    W.notes.visible = W.bags.visible = true;
    W.kids(null);
  };
  W.reset();
  return W;
}

// ==================== the field =====================
// the flag, moving in the wind
export function watawat() {
  const tex = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#0038a8';
    g.fillRect(0, 0, w, h / 2);
    g.fillStyle = '#ce1126';
    g.fillRect(0, h / 2, w, h / 2);
    const t = h * 0.866;
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(t, h / 2);
    g.lineTo(0, h);
    g.closePath();
    g.fill();
    g.fillStyle = '#fcd116';
    const cx = t / 3,
      cy = h / 2;
    g.beginPath();
    g.arc(cx, cy, h * 0.088, 0, 7);
    g.fill();
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(cx, cy);
      g.rotate((i * PI) / 4);
      for (const [d, l] of [
        [0, 0.168],
        [-0.03, 0.15],
        [0.03, 0.15],
      ]) {
        g.beginPath();
        g.moveTo(h * (d - 0.011), -h * 0.096);
        g.lineTo(h * d, -h * l);
        g.lineTo(h * (d + 0.011), -h * 0.096);
        g.closePath();
        g.fill();
      }
      g.restore();
    }
    const star = (x, y, r, a) => {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const q = a + (i * PI) / 5,
          k = i % 2 ? r * 0.4 : r;
        g[i ? 'lineTo' : 'moveTo'](x + C(q) * k, y + S(q) * k);
      }
      g.closePath();
      g.fill();
    };
    star(h * 0.075, h * 0.13, h * 0.04, 0.52);
    star(h * 0.075, h * 0.87, h * 0.04, -0.52);
    star(t * 0.86, cy, h * 0.04, 0);
  });
  const g = new T.PlaneGeometry(1.5, 0.75, 22, 8);
  g.translate(0.75, 0, 0);
  const f = new T.Mesh(
    g,
    toon({
      map: tex,
      side: T.DoubleSide,
      rim: 0.3,
      hook: {
        key: 'flag',
        vmain:
          '{ float k = position.x/1.5; transformed.z += k*0.12*sin(position.x*5.2-uTime*4.6); transformed.y += k*0.035*sin(position.x*3.8-uTime*3.9) - k*k*0.05; }\n',
      },
    }),
  );
  f.castShadow = true;
  return f;
}
const tree = (b, x, z, k = 1) => {
  b.tube(
    [
      [x, -0.1, z],
      [x + 0.06, 0.9 * k, z],
      [x - 0.05, 1.9 * k, z],
      [x, 2.6 * k, z],
    ],
    0.2 * k,
    '#7c5a44',
    { k: 9, n: 10 },
  );
  for (let i = 0; i < 15; i++) {
    const a = b.r() * 6.28,
      q = Math.sqrt(b.r()) * 1.5 * k;
    b.leaf(
      x + C(a) * q,
      (3.0 + (b.r() - 0.3) * 1.1) * k,
      z + S(a) * q * 0.8,
      (0.55 + 0.3 * b.r()) * k,
      ['#2f8446', '#3f9a4c', '#57a84c', '#2a7a44'][i % 4],
      { sw: 1.1, d: 2 },
    );
  }
};
export function field(scene) {
  const X = AT.field,
    W = { x: X, r: 16, g: new T.Group(), rainZ: null };
  W.g.position.x = X;
  scene.add(W.g);
  const b = new Block(61);
  grass(b, -26, 26, -5.6, 14, '#8cc162', 130);
  {
    const g = new T.PlaneGeometry(60, 10).rotateX(-PI / 2);
    g.translate(0, -0.02, -10.4);
    b.ground(g, '#a9a4a0', { j: 0 });
  }
  const x0 = -9.4,
    x1 = 4.0,
    mx = (x0 + x1) / 2,
    wd = x1 - x0,
    H = 2.25,
    zf = -7.2,
    zc = -5.9; // two floors with an open corridor
  for (const f of [0, 1]) {
    const y = f * H;
    b.box(mx, y, zf - 1.5, wd, H, 3.0, f ? '#fff0cc' : '#fbe6b4', { flat: true });
    b.box(mx, y, zf - 1.49, wd + 0.02, 0.72, 3.02, '#7fc3a8', { flat: true });
    for (let i = 0; i < 4; i++) {
      const cx = x0 + 1.7 + i * 3.35;
      b.door(cx - 1.1, y + 0.02, zf + 0.02, 0.8, 1.72, '#a65a3c', { f: '#fffaf0' });
      b.window(cx + 0.42, y + 1.34, zf + 0.03, 1.6, 0.9, {
        nx: 4,
        ny: 3,
        c: '#fffaf0',
        day: '#a9d8ea',
        night: '#ffd27a',
        from: 0.45,
      });
    }
  }
  b.box(mx, 0, (zf + zc) / 2, wd, 0.08, zc - zf + 0.1, '#d8ccb6', { flat: true });
  b.box(mx, H - 0.16, (zf + zc) / 2, wd + 0.1, 0.16, zc - zf + 0.2, '#f4ead6', { flat: true });
  b.box(mx, H - 0.24, zc + 0.08, wd + 0.16, 0.32, 0.08, '#2f8f6b', { flat: true });
  b.box(mx, H + 0.66, zc, wd, 0.08, 0.16, '#fffaf0', { flat: true });
  for (let x = x0 + 0.15; x < x1; x += 0.3) b.box(x, H, zc, 0.055, 0.68, 0.055, '#2f8f6b', { flat: true });
  for (let i = 0; i < 5; i++)
    b.box(x0 + (i * wd) / 4, 0, zc + 0.02, 0.24, 2 * H + 0.1, 0.24, '#fffaf0', { flat: true });
  b.box(mx, 2 * H, (zf + zc) / 2 - 0.9, wd + 0.9, 0.14, 4.9, '#f4ead6', { flat: true });
  for (const s of [-1, 1]) {
    const n = 90,
      g = new T.BoxGeometry(wd + 1.1, 0.04, 2.95, n, 1, 1),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + S((p.getX(i) * PI * 2) / 0.24) * 0.022);
    g.computeVertexNormals();
    g.rotateX(s * 0.42);
    g.translate(mx, 2 * H + 0.74, zf - 0.25 + s * 1.33);
    b.add(g, '#c9503f', { lo: 0.9, j: 0.02 });
  }
  for (const [x, c] of [
    [-8.2, '#e8577e'],
    [-6.9, '#ffd44f'],
    [-4.9, '#e8577e'],
    [-3.5, '#f2793a'],
    [2.1, '#ffd44f'],
    [3.2, '#e8577e'],
  ])
    b.pot(x, H + 0.74, zc, 1.1, { fl: c });
  for (const [x, z, r, c] of [
    [-9.0, -5.1, 0.4, '#4d9d4a'],
    [-7.8, -5.2, 0.34, '#63ad4d'],
    [-3.4, -5.2, 0.36, '#57a44a'],
    [-2.3, -5.2, 0.4, '#4d9d4a'],
    [2.6, -5.2, 0.36, '#63ad4d'],
  ]) {
    b.leaf(x, r * 0.8, z, r, c, { d: 2 });
    b.leaf(x + r * 0.8, r * 0.6, z + 0.06, r * 0.7, c, { d: 2 });
  }
  // the wall, the gate and the street behind it
  b.box(5.05, 0, -4.6, 2.2, 1.45, 0.18, '#f4ead6');
  b.box(5.05, 1.45, -4.6, 2.3, 0.1, 0.26, '#2f8f6b');
  b.box(12.6, 0, -4.6, 7.0, 1.45, 0.18, '#f4ead6');
  b.box(12.6, 1.45, -4.6, 7.1, 0.1, 0.26, '#2f8f6b');
  for (const x of [6.25, 9.0]) {
    b.box(x, 0, -4.6, 0.36, 2.6, 0.36, '#fffaf0');
    b.box(x, 2.6, -4.6, 0.46, 0.1, 0.46, '#2f8f6b');
  }
  b.box(7.625, 2.12, -4.6, 2.5, 0.46, 0.16, '#2f8f6b');
  for (const [px, s] of [
    [6.46, -1],
    [8.79, 1],
  ])
    for (let i = 0; i < 7; i++) {
      const a = 1.15;
      b.box(px + s * C(a) * (0.08 + i * 0.17), 0.1, -4.55 - S(a) * (0.08 + i * 0.17), 0.035, 1.62, 0.035, '#2f8f6b', {
        flat: true,
      });
    }
  for (const [px, s] of [
    [6.46, -1],
    [8.79, 1],
  ])
    for (const y of [0.2, 0.95, 1.65]) {
      const g = new T.BoxGeometry(1.16, 0.045, 0.045);
      g.rotateY(s * 1.15 * -1 + (s < 0 ? PI : 0));
      g.translate(px + s * C(1.15) * 0.58, y, -4.55 - S(1.15) * 0.58);
      b.add(g, '#2f8f6b', { flat: true });
    }
  tree(b, -11.6, -3.4, 1.15);
  tree(b, 11.6, -2.6, 1.0);
  tree(b, 15.0, -6.4, 1.2);
  tree(b, -15.2, -6.2, 1.2);
  W.g.add(b.build({}));
  W.hills = hills(-40, 40, -26, { seed: 12 });
  W.g.add(W.hills);
  {
    const s = sign('ELEMENTARY SCHOOL', 4.8, 0.34, '#fffaf0', '#1f6f52', { s: 0.8 });
    s.position.set(-0.2, H - 0.08, zc + 0.17);
    W.g.add(s);
    const q = sign('MABUHAY', 1.9, 0.36, '#2f8f6b', '#fffaf0', { s: 0.8 });
    q.position.set(7.625, 2.35, -4.51);
    W.g.add(q);
  }
  // the flag on its pole
  {
    const c = new Block(62);
    c.cyl(-5.2, 0, -3.6, 0.045, 0.03, 5.4, '#eef2f4', { n: 12 });
    c.cyl(-5.2, 0, -3.6, 0.42, 0.36, 0.22, '#d8ccb6', { n: 18 });
    c.ball(-5.2, 5.44, -3.6, 0.065, '#f0cd62');
    W.pole = part(c);
    W.g.add(W.pole);
    W.flag = watawat();
    W.flag.position.set(-5.15, 4.92, -3.6);
    W.g.add(W.flag);
  }
  // a ramp up to the corridor, for Isay and everyone else
  W.ramp = new T.Group();
  {
    const c = new Block(66),
      s = new T.Shape();
    s.moveTo(0, 0);
    s.lineTo(0.95, 0);
    s.lineTo(0.95, 0.085);
    s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: 1.0, bevelEnabled: false });
    g.rotateY(PI / 2);
    g.translate(-2.02, 0, -4.9);
    c.add(g, '#d8ccb6', { flat: true });
    W.ramp.add(part(c));
  }
  W.g.add(W.ramp);
  // the canal along the wall, with a grate in front of the gate, and the water when the grate is clogged. baha(k): 0 dry, 1 a wide brown puddle
  {
    const c = new Block(67);
    kanal(c, 4.3, 13.5, -3.86, [6.55, 8.7], { w: 0.34 });
    W.g.add(part(c));
  }
  {
    const pool = (k, y, col, op) => {
      const q = new T.Shape();
      for (let i = 0; i <= 56; i++) {
        const a = (i / 56) * PI * 2,
          r = k * (1 + 0.09 * S(a * 3 + 0.6) + 0.06 * S(a * 5 + 2));
        q[i ? 'lineTo' : 'moveTo'](C(a) * 2.35 * r, S(a) * 1.05 * r);
      }
      const m = new T.Mesh(
        new T.ShapeGeometry(q, 8).rotateX(-PI / 2),
        toon({ color: col, transparent: true, opacity: op, rim: 1.6 }),
      );
      m.position.y = y;
      m.renderOrder = 1;
      m.material.depthWrite = false;
      m.receiveShadow = true;
      return m;
    };
    W.tubigB = new T.Group();
    W.tubigB.add(
      pool(1.05, 0.04, '#7d6847', 0.95),
      pool(1.0, 0.046, '#b0966b', 0.97),
      pool(0.74, 0.05, '#c8b189', 0.55),
    );
    W.tubigB.position.set(7.35, 0, -3.35);
    W.lutang = junk(new T.Group(), [
      ['tsitsirya', -0.9, 0.07, 0.25, -1.35, 0, 0.5],
      ['basopapel', 0.7, 0.09, 0.42, 0, 0.4, 1.5],
      ['bote', 0.1, 0.09, -0.35, PI / 2, 0, 1.1],
      ['supot', 1.3, 0.05, -0.05, -0.9, 0, 0.2, 0.8],
      ['tetra', -0.35, 0.08, 0.55, PI / 2, 0, 0.7],
      ['kendi', -1.4, 0.06, -0.15, 0, 0.7, 0],
    ]);
    W.tubigB.add(W.lutang);
    W.kislap = [];
    for (let i = 0; i < 13; i++) {
      const l = 0.16 + (0.2 * ((i * 7) % 5)) / 5,
        q = new T.Mesh(
          new T.PlaneGeometry(l, 0.022).rotateX(-PI / 2),
          new T.MeshBasicMaterial({ color: '#f3ecd8', transparent: true, opacity: 0.4, depthWrite: false }),
        );
      const a = i * 2.399,
        r = Math.sqrt((i + 0.6) / 13) * 0.86;
      q.position.set(C(a) * 2.2 * r, 0.054, S(a) * 0.96 * r);
      q.renderOrder = 3;
      W.tubigB.add(q);
      W.kislap.push(q);
    }
    W.g.add(W.tubigB);
    W.bahaK = W.bahaT = 0;
    W.baha = (k, now) => {
      W.bahaT = k;
      if (now) W.bahaK = k;
    };
  }
  // people: classmates at recess, a clean-up crew, and families at the gate
  const K = {},
    P = {
      recess: [
        [-3.6, -2.3, 0.5, { seed: 3 }],
        [-2.9, -2.7, 0.2, { seed: 4 }],
        [3.0, -2.5, -0.4, { seed: 8 }],
        [3.6, -2.1, -0.7, { seed: 11 }],
        [-6.2, -1.7, 0.9, { seed: 14 }],
        [-6.9, -2.1, 0.8, { seed: 17 }],
      ],
      linis: [
        [-3.4, -1.6, 0.8, { seed: 3 }],
        [-4.1, -2.2, 0.9, { seed: 14 }],
        [3.2, -1.7, -0.8, { seed: 8 }],
        [3.9, -2.3, -0.9, { seed: 11 }],
      ],
      parents: [
        [6.95, -4.6, 0.2, { seed: 31, adult: true, girl: true }],
        [7.75, -5.3, 0.1, { seed: 32, adult: true, girl: false }],
        [8.35, -4.9, -0.3, { seed: 35, adult: true, girl: true }],
      ],
    };
  W.people = (...l) => {
    for (const k in K) K[k].visible = l.includes(k);
    for (const k of l)
      if (k && !K[k]) {
        K[k] = crowd(P[k]);
        W.g.add(K[k]);
      }
  };
  W.update = (dt, t) => {
    for (const k in K) if (K[k].visible) K[k].userData.move(t);
    W.bahaK = damp(W.bahaK, W.bahaT, 0.9, dt);
    W.tubigB.visible = W.bahaK > 0.02;
    W.tubigB.scale.set(0.25 + 0.75 * W.bahaK, 1, 0.25 + 0.75 * W.bahaK);
    W.kislap.forEach((q, i) => {
      const k = S(t * 1.3 + i * 1.7);
      q.material.opacity = 0.18 + 0.3 * Math.max(0, k);
      q.scale.x = 0.7 + 0.45 * k;
    });
    W.lutang.children.forEach((c, i) => {
      c.position.y += 0.004 * S(t * 2.1 + i * 1.3) - 0.004 * S((t - dt) * 2.1 + i * 1.3);
    });
  };
  W.reset = () => {
    W.ramp.visible = false;
    W.flag.visible = true;
    W.baha(0, true);
    W.people(null);
    W.rainZ = null;
  };
  W.reset();
  return W;
}
