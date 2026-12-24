// Ang MRF ng paaralan: an open shed where sorted waste waits to be sold, reused or collected. The mini game is played here too.
import * as T from 'three';
import { lerp } from './mat.js';
import { Block, rng } from './kit.js';
import { AT, put, part, hills, grass, gable } from './sets.js';
import { at } from './geo.js';
import { plate, junk } from './eco.js';
import { crowd } from './crowd.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos;

export function mrf(scene) {
  const X = AT.mrf,
    W = { x: X, r: 12, g: new T.Group(), rainZ: null };
  W.g.position.x = X;
  scene.add(W.g);
  const b = new Block(81),
    g = W.g;
  grass(b, -22, 22, -13, 12, '#8cc162', 110);
  {
    const q = new T.PlaneGeometry(7.6, 9.4, 12, 14).rotateX(-PI / 2);
    q.translate(0, 0.012, 2.0);
    b.ground(q, '#d6cbb8', { j: 0 });
    const e = new T.PlaneGeometry(2.4, 7.4, 4, 10).rotateX(-PI / 2);
    e.translate(0, 0.01, 5.8);
    b.ground(e, '#d8c9ae', { j: 0 });
    for (let i = 1; i < 4; i++) {
      const l = new T.PlaneGeometry(0.022, 9.4).rotateX(-PI / 2);
      l.translate(-3.8 + i * 1.9, 0.015, 2.0);
      b.ground(l, '#bdb09a', { j: 0 });
    }
  }
  // posts, beams and a corrugated roof that rises toward the front
  for (const s of [-1, 1]) {
    b.box(s * 3.55, 0, -2.5, 0.13, 2.72, 0.13, '#2f8f6b');
    b.box(s * 3.55, 0, 1.85, 0.13, 3.2, 0.13, '#2f8f6b');
    b.box(s * 3.55, 0, -2.5, 0.3, 0.2, 0.3, '#cbbfa8');
    b.box(s * 3.55, 0, 1.85, 0.3, 0.2, 0.3, '#cbbfa8');
  }
  b.box(0, 2.7, -2.5, 7.3, 0.12, 0.1, '#e8eef0', { flat: true });
  b.box(0, 3.18, 1.85, 7.3, 0.12, 0.1, '#e8eef0', { flat: true });
  const tilt = Math.atan2(0.48, 4.35);
  for (let i = 0; i < 5; i++) {
    const q = new T.BoxGeometry(0.07, 0.1, 4.9);
    at(q, -3.4 + i * 1.7, 3.02, -0.33, -tilt, 0, 0);
    b.add(q, '#e8eef0', { flat: true });
  }
  {
    const r = new Block(82);
    r.roof(0, 3.13, -0.33, 7.7, 5.3, -tilt, '#3f9f78');
    const m = part(r);
    m.traverse((o) => {
      o.castShadow = false;
    });
    g.add(m);
  }
  // the low wall and its wire mesh
  b.box(0, 0, -2.5, 7.0, 0.86, 0.12, '#f1e6cf');
  b.box(0, 0.86, -2.5, 7.04, 0.05, 0.16, '#2f8f6b', { flat: true });
  for (let i = 0; i < 24; i++) {
    const x = -3.45 + i * 0.3;
    b.box(x, 0.9, -2.5, 0.012, 1.8, 0.012, '#aab4ba', { flat: true });
  }
  for (let i = 0; i < 7; i++) b.box(0, 1.06 + i * 0.26, -2.5, 7.0, 0.012, 0.012, '#aab4ba', { flat: true });
  // three cages
  const cage = (x) => {
    const w = 1.92,
      d = 0.86,
      h = 1.18,
      z = -1.98;
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) b.box(x + (sx * w) / 2, 0, z + (sz * d) / 2, 0.05, h, 0.05, '#2d7f9c');
    for (const y of [0.05, h - 0.03]) {
      b.box(x, y, z + d / 2, w, 0.045, 0.045, '#2d7f9c', { flat: true });
      for (const s of [-1, 1]) b.box(x + (s * w) / 2, y, z, 0.045, 0.045, d, '#2d7f9c', { flat: true });
    }
    for (let i = 1; i < 12; i++)
      b.box(x - w / 2 + (w * i) / 12, 0.05, z + d / 2, 0.011, h - 0.06, 0.011, '#8fb7c4', { flat: true });
    for (let i = 1; i < 6; i++)
      b.box(x, 0.05 + ((h - 0.06) * i) / 6, z + d / 2, w, 0.011, 0.011, '#8fb7c4', { flat: true });
  };
  for (const x of [-2.12, 0, 2.12]) cage(x);
  {
    const r = rng(7);
    for (let i = 0; i < 20; i++)
      b.box(
        -2.12 + ((i % 4) - 1.5) * 0.44,
        0.02 + Math.floor(i / 4) * 0.155,
        -2.05 + 0.04 * S(i * 3),
        0.4,
        0.15,
        0.52,
        ['#cf9d62', '#e8dfc9', '#d9ab72', '#f2ecdc'][(i * 3) % 4],
        { ry: 0.05 * S(i * 5), flat: true, j: 0.1 },
      );
    for (let i = 0; i < 46; i++) {
      const x = -0.8 + r() * 1.6,
        y = 0.06 + r() * 0.62,
        q = new T.CylinderGeometry(0.055, 0.055, 0.22, 10);
      at(q, x, y, -1.76 - r() * 0.3, r() * 3, r() * 3, r() * 3);
      b.add(q, ['#8fdcf7', '#bfeaf2', '#9be0c0', '#5cbfe8'][i % 4], { flat: true, j: 0.08 });
    }
    b.ball(0, 0.1, -2.0, 0.6, '#7fc4dc', { s: [1.4, 0.72, 0.5] });
    for (let i = 0; i < 46; i++) {
      const x = 1.32 + r() * 1.6,
        y = 0.06 + r() * 0.58,
        q = new T.CylinderGeometry(0.06, 0.06, 0.13, 12);
      at(q, x, y, -1.76 - r() * 0.3, r() * 3, r() * 3, r() * 3);
      b.add(q, ['#cfd6dd', '#e4473a', '#ffc93c', '#9aa5af', '#7a4a2c'][i % 5], { flat: true, j: 0.08 });
    }
    b.ball(2.12, 0.1, -2.0, 0.6, '#9aa5af', { s: [1.4, 0.7, 0.5] });
  }
  for (const [x, t, c] of [
    [-2.12, 'PAPEL', '#b9774a'],
    [0, 'PLASTIC', '#2d7ee0'],
    [2.12, 'LATA AT BOTE', '#5b6470'],
  ]) {
    const p = plate(t, 1.24, 0.23, { bg: c, fg: '#fffdf4', s: 0.7 });
    p.position.set(x, 1.18, -1.525);
    g.add(p);
  }
  W.signs = new T.Group();
  g.add(W.signs);
  {
    const p = plate('MRF', 1.3, 0.46, { bg: '#1d7a37', fg: '#fffdf4', line: '#ffc93c', s: 0.72 });
    p.position.set(0, 2.24, -2.42);
    const q = plate('MATERIALS RECOVERY FACILITY', 2.02, 0.17, { bg: '#fffdf4', fg: '#1d7a37', s: 0.66, px: 900 });
    q.position.set(0, 1.9, -2.42);
    W.signs.add(p, q);
  }
  // a compost bed on the left, and a rack of plants in cut bottles on the right
  b.box(-4.75, 0, -0.6, 1.35, 0.44, 1.05, '#b9774a');
  for (const y of [0.13, 0.28]) b.box(-4.75, y, -0.6, 1.36, 0.018, 1.06, '#8a5436', { flat: true });
  b.ball(-4.75, 0.36, -0.6, 0.55, '#5a3b26', { s: [1.05, 0.34, 0.8] });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    b.leaf(-4.75 + C(a) * 0.32, 0.5, -0.6 + S(a) * 0.24, 0.07, ['#8fbf52', '#c98536', '#6cae48'][i % 3], {
      d: 1,
      sw: 0.2,
    });
  }
  {
    const p = plate('COMPOST', 0.74, 0.17, { bg: '#fffdf4', fg: '#1d7a37', s: 0.72 });
    p.position.set(-4.75, 0.225, -0.062);
    g.add(p);
  }
  for (const s of [-1, 1]) b.box(4.75 + s * 0.62, 0, -0.7, 0.06, 1.36, 0.06, '#a8693f');
  for (let k = 0; k < 3; k++) {
    b.box(4.75, 0.28 + k * 0.44, -0.7, 1.3, 0.035, 0.22, '#c98a4c');
    for (let i = 0; i < 5; i++) {
      const x = 4.25 + i * 0.25,
        y = 0.315 + k * 0.44;
      b.cyl(x, y, -0.7, 0.048, 0.052, 0.1, ['#8fdcf7', '#ffb01f', '#ff8fb0', '#9be0a0'][(i + k) % 4], { n: 14 });
      b.leaf(x, y + 0.16, -0.7, 0.085, ['#4fa64a', '#7cc455', '#3f9a4c'][(i * 2 + k) % 3], { d: 1, sw: 0.5 });
    }
  }
  // the school behind, trees and a fence
  gable(b, { x: -9.5, z: -9.4, w: 7.5, h: 3.1, d: 3.4, c: '#fff0cc', c2: '#7fc3a8', rf: '#c9503f', rh: 1.2 });
  for (let i = 0; i < 4; i++)
    b.window(-12.0 + i * 1.7, 1.7, -9.36, 1.1, 0.9, { nx: 3, ny: 2, c: '#fffaf0', day: '#a9d8ea' });
  for (let i = 0; i < 74; i++)
    b.box(-11 + i * 0.3, 0, -5.2, 0.2, 0.96 + 0.05 * (i % 2), 0.05, i % 3 ? '#e9d3a4' : '#dcc08a');
  const tree = (x, z, k) => {
    b.tube(
      [
        [x, -0.1, z],
        [x + 0.06, 0.9 * k, z],
        [x - 0.05, 1.9 * k, z],
        [x, 2.6 * k, z],
      ],
      0.19 * k,
      '#7c5a44',
      { k: 9, n: 10 },
    );
    for (let i = 0; i < 14; i++) {
      const a = b.r() * 6.28,
        q = Math.sqrt(b.r()) * 1.4 * k;
      b.leaf(
        x + C(a) * q,
        (2.9 + (b.r() - 0.3) * 1.0) * k,
        z + S(a) * q * 0.8,
        (0.55 + 0.3 * b.r()) * k,
        ['#2f8446', '#3f9a4c', '#57a84c', '#2a7a44'][i % 4],
        { sw: 1.1, d: 2 },
      );
    }
  };
  tree(-6.4, -3.2, 1.05);
  tree(6.8, -3.4, 1.12);
  tree(10.6, -6.2, 1.25);
  tree(3.4, -7.2, 1.15);
  tree(-2.6, -7.4, 1.05);
  for (const [x, z, r, c] of [
    [-6.2, 0.6, 0.36, '#57a44a'],
    [6.3, 0.2, 0.4, '#63ad4d'],
    [-3.9, -4.6, 0.42, '#4d9d4a'],
    [4.4, -4.7, 0.4, '#57a44a'],
  ]) {
    b.leaf(x, r * 0.8, z, r, c, { d: 2 });
    b.leaf(x + r * 0.8, r * 0.6, z + 0.06, r * 0.7, c, { d: 2 });
  }
  g.add(b.build({}));
  W.hills = hills(-36, 36, -24, { seed: 21 });
  g.add(W.hills);
  void lerp;
  // a long table for swap day
  W.mesa = new T.Group();
  {
    const t = new Block(6);
    t.box(0, 0.6, 0, 1.7, 0.045, 0.6, '#e0a860', { r: 0.014 });
    for (const x of [-0.76, 0.76]) for (const z of [-0.24, 0.24]) t.box(x, 0, z, 0.05, 0.6, 0.05, '#5b7fa6');
    t.box(0, 0.22, 0.285, 1.66, 0.38, 0.012, '#fffdf4', { flat: true });
    W.mesa.add(part(t));
    const p = plate(['PALIT-BASURA', 'Kilo mo, points mo!'], 1.4, 0.32, {
      bg: '#fffdf4',
      fg: '#1d7a37',
      s: 0.74,
      px: 760,
    });
    p.position.set(0, 0.41, 0.295);
    W.mesa.add(p);
    g.add(W.mesa);
  }
  const K = {},
    P = {
      pila: [
        [-2.55, 0.55, 1.0, { seed: 3 }],
        [-3.05, 0.15, 1.0, { seed: 14 }],
        [2.75, 0.1, -0.9, { seed: 8 }],
        [3.15, 0.62, -1.0, { seed: 11 }],
      ],
      saya: [
        [-2.05, -0.55, 0.4, { seed: 3 }],
        [-2.6, -0.15, 0.5, { seed: 14 }],
        [2.1, -0.6, -0.4, { seed: 8 }],
        [2.65, -0.2, -0.5, { seed: 11 }],
        [-1.45, -0.95, 0.2, { seed: 4 }],
        [1.5, -0.95, -0.2, { seed: 17 }],
      ],
    };
  W.people = (...l) => {
    for (const k in K) K[k].visible = l.includes(k);
    for (const k of l)
      if (k && !K[k]) {
        K[k] = crowd(P[k]);
        g.add(K[k]);
      }
  };
  W.update = (dt, t) => {
    for (const k in K) if (K[k].visible) K[k].userData.move(t);
  };
  W.reset = () => {
    W.signs.visible = true;
    W.mesa.visible = false;
    W.mesa.children[1].visible = true;
    put(W.mesa, 0, 0, 0.1);
    W.people(null);
  };
  W.reset();
  void junk;
  return W;
}
