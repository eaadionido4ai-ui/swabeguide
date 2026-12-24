// Ang kanto: the barangay hall on the left, a side street, then the corner where the waste keeps piling up, and Mang Gusting's eatery beside it.
import * as T from 'three';
import { toon, lerp } from './mat.js';
import { Block } from './kit.js';
import { AT, put, part, decal, hills, palm, gable, kanal } from './sets.js';
import { at, mergeGeometries } from './geo.js';
import { plate, sack, junk, flies } from './eco.js';
import { watawat } from './school.js';
import { crowd } from './crowd.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos;

// Many small meshes made into one, so that a heap of bags is drawn in one go. What has a picture on it, or can be seen through, stays as it is.
export function isahin(g, rim = 1.3) {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(),
    A = [[], []],
    rest = [],
    c = new T.Color(),
    out = new T.Group();
  g.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    const m = o.material,
      M = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    if (m.map || m.transparent || !m.isMeshToonMaterial || !/\|$/.test(m.customProgramCacheKey())) {
      rest.push([o, M]);
      return;
    }
    const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(),
      n = q.attributes.position.count,
      k = new Float32Array(n * 3),
      v = m.vertexColors ? q.attributes.color : null;
    for (let i = 0; i < n; i++) {
      c.copy(m.color);
      k[i * 3] = c.r * (v ? v.getX(i) : 1);
      k[i * 3 + 1] = c.g * (v ? v.getY(i) : 1);
      k[i * 3 + 2] = c.b * (v ? v.getZ(i) : 1);
    }
    if (!q.attributes.normal) q.computeVertexNormals();
    for (const a of Object.keys(q.attributes)) if (a !== 'position' && a !== 'normal') q.deleteAttribute(a);
    q.setAttribute('color', new T.BufferAttribute(k, 3));
    q.applyMatrix4(M);
    A[m.side === T.DoubleSide ? 1 : 0].push(q);
  });
  A.forEach((l, i) => {
    if (!l.length) return;
    const m = new T.Mesh(mergeGeometries(l), toon({ vc: true, rim, side: i ? T.DoubleSide : T.FrontSide }));
    m.castShadow = m.receiveShadow = true;
    out.add(m);
  });
  for (const [o, M] of rest) {
    const m = new T.Mesh(o.geometry, o.material);
    M.decompose(m.position, m.quaternion, m.scale);
    m.castShadow = o.castShadow;
    m.receiveShadow = o.receiveShadow;
    out.add(m);
  }
  return out;
}

// the bags: [x, z, height, size, turn, color, lean]
const ITIM = '#2b2f3a',
  PUTI = '#e9eef0',
  ASUL = '#3d5a93',
  ROSAS = '#e59ab0',
  DILAW = '#e6c45a';
const SUPOT = {
  1: [
    [-0.42, 0.12, 0, 1.2, 0.3, ITIM],
    [0.1, -0.1, 0, 1.3, 1.4, ITIM],
    [0.52, 0.16, 0, 1.05, 2.2, ASUL, 0.12],
  ],
  2: [
    [-0.72, 0.02, 0, 1.3, 0.3, ITIM],
    [-0.2, -0.22, 0, 1.42, 1.4, ITIM],
    [0.34, -0.2, 0, 1.36, 2.2, PUTI],
    [0.82, -0.02, 0, 1.28, 0.9, ITIM],
    [-0.42, 0.34, 0, 1.02, 2.9, ROSAS, 0.1],
    [0.14, 0.32, 0, 1.16, 0.2, ITIM],
    [0.6, 0.38, 0, 0.98, 1.8, ASUL, -0.1],
    [0.06, -0.1, 0.4, 1.16, 3.3, ITIM, 0.14],
  ],
  3: [
    [-1.12, -0.06, 0, 1.46, 0.3, ITIM],
    [-0.62, -0.4, 0, 1.62, 1.4, ITIM],
    [-0.04, -0.46, 0, 1.7, 2.2, PUTI],
    [0.54, -0.42, 0, 1.62, 0.9, ITIM],
    [1.1, -0.14, 0, 1.46, 2.6, ITIM],
    [-0.86, 0.36, 0, 1.3, 2.9, ROSAS, 0.08],
    [-0.36, 0.4, 0, 1.42, 0.2, ITIM],
    [0.2, 0.42, 0, 1.36, 1.8, ASUL],
    [0.74, 0.38, 0, 1.3, 3.0, ITIM, -0.08],
    [1.24, 0.36, 0, 1.16, 0.6, DILAW, -0.12],
    [-1.4, 0.38, 0, 1.04, 2.0, ITIM, 0.14],
    [-0.74, 0.04, 0.33, 1.34, 2.5, ITIM, 0.2],
    [-0.26, 0.02, 0.38, 1.46, 0.8, ITIM, 0.06],
    [0.26, 0.0, 0.39, 1.44, 4.1, PUTI, -0.05],
    [0.76, 0.04, 0.32, 1.32, 1.9, ITIM, -0.2],
    [-0.02, -0.12, 0.74, 1.3, 1.1, ITIM, 0.16],
    [0.4, -0.18, 0.66, 1.12, 5.2, ASUL, -0.24],
  ],
};
const KALAT = {
  1: [
    ['bote', 0.36, 0.045, 0.44, PI / 2, 0, 0.7],
    ['tsitsirya', -0.16, 0.035, 0.46, -1.35, 0, 0.5],
  ],
  2: [
    ['karton', 1.22, 0, 0.26, 0, 0.5, 0, 1.15],
    ['bote', 0.98, 0.05, 0.6, PI / 2, 0, 0.9],
    ['lata', -0.76, 0.058, 0.56, PI / 2, 0, 0.4],
    ['saging', -0.1, 0.02, 0.66, 0, 0.4, 0],
    ['styro', 0.44, 0.02, 0.7, 0, 0.6, 0],
  ],
  3: [
    ['karton', 1.72, 0, -0.02, 0, 0.5, 0, 1.35],
    ['bote', 1.1, 0.05, 0.74, PI / 2, 0, 0.9],
    ['bote', -0.52, 0.05, 0.72, PI / 2, 0, -0.5],
    ['lata', -1.02, 0.058, 0.7, PI / 2, 0, 0.4],
    ['saging', 0.02, 0.02, 0.76, 0, 0.4, 0],
    ['styro', 0.62, 0.02, 0.78, 0, 0.6, 0],
    ['damo', -1.6, 0, 0.12, 0, 0.6, 0, 1.2],
    ['gulong', -1.42, 0.02, -0.4, 0, 0.6, 0, 1.4],
    ['basopapel', 1.48, 0.04, 0.66, PI / 2, 0, 1.3],
    ['tsitsirya', -0.18, 0.05, 0.86, -1.2, 0.2, 0.4],
  ],
};
export function tambak(k) {
  // a heap of waste in one of three sizes
  const g = new T.Group();
  SUPOT[k].forEach(([x, z, y, s, ry, c, rz], i) => {
    const p = sack(c, { seed: 3 + i, tie: c === ITIM ? '#e0b04a' : '#fffdf4' });
    p.position.set(x, y, z);
    p.rotation.set(0.04 * S(i * 2.1), ry, rz ?? 0.05 * S(i * 3.7));
    p.scale.set(s * (1 + 0.06 * S(i)), s * (0.92 + 0.06 * C(i * 2)), s);
    g.add(p);
  });
  junk(g, KALAT[k]);
  const o = isahin(g, 1.5),
    move = flies(o, k + 1, 0.4 + 0.2 * k, 0.42 + 0.22 * k);
  o.userData.move = move;
  return o;
}

export function kanto(scene) {
  const X = AT.kanto,
    W = { x: X, r: 17, g: new T.Group() };
  W.g.position.x = X;
  scene.add(W.g);
  const g = W.g,
    b = new Block(91);
  // ---- the ground: grass, concrete, the main road and the side street
  const lupa = (x0, x1, z0, z1, c, y, nx = 10, nz = 6) => {
      const q = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-PI / 2);
      q.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
      b.ground(q, c, { j: 0 });
    },
    damo = (x0, x1, z0, z1, n) => {
      const r = b.r;
      for (let i = 0; i < n; i++) {
        const x = lerp(x0, x1, r()),
          z = lerp(z0, z1, r());
        for (let k = 0; k < 3; k++) {
          const q = new T.ConeGeometry(0.022, 0.13 + r() * 0.12, 3);
          q.scale(1, 1, 0.4);
          q.translate(0, 0.06, 0);
          at(q, x + (k - 1) * 0.045, 0, z + r() * 0.04, 0, r() * 3, (k - 1) * 0.35);
          b.sway(q, ['#5d9c43', '#6fb04c', '#87bd55'][k], (px, py) => py * 3);
        }
      }
    };
  lupa(-28, 0.95, -20, 0.95, '#8cc162', 0, 14, 10);
  lupa(3.05, 30, -20, 0.95, '#8cc162', 0, 14, 10);
  lupa(-28, 30, 4.75, 17, '#7db355', 0, 14, 8);
  lupa(-28, 30, 0.95, 4.75, '#938f9c', -0.03, 50, 4);
  lupa(0.95, 3.05, -20, 0.95, '#9a95a1', -0.03, 4, 20);
  lupa(-8.7, 0.88, -3.1, 0.88, '#dcd2c0', 0.008);
  lupa(3.12, 15.6, -1.45, 0.88, '#d5cab8', 0.008);
  for (let i = 0; i < 8; i++) lupa(-7.5 + i * 1.2 - 0.012, -7.5 + i * 1.2 + 0.012, -3.1, 0.88, '#c2b7a3', 0.011, 1, 1);
  for (let i = 0; i < 10; i++) lupa(4.3 + i * 1.2 - 0.012, 4.3 + i * 1.2 + 0.012, -1.45, 0.88, '#bfb39f', 0.011, 1, 1);
  damo(-26, -9.2, -8, 0.7, 40);
  damo(-8, 0.4, -9, -6.4, 14);
  damo(16, 28, -6, 0.7, 34);
  damo(-26, 28, 5.0, 9.5, 70);
  damo(3.4, 9, -9, -5, 8);
  for (let x = -26; x < 29; x += 1.7) lupa(x, x + 0.85, 2.8, 2.9, '#f3ead2', -0.024, 1, 1);
  for (let i = 0; i < 6; i++) lupa(1.09 + i * 0.32, 1.09 + i * 0.32 + 0.19, -0.42, 0.62, '#f6f0df', -0.024, 1, 1); // a crossing, from the hall to the corner
  for (const [x0, x1, z] of [
    [-28, 0.95, 0.92],
    [3.05, 30, 0.92],
    [-28, 30, 4.78],
  ]) {
    const q = new T.BoxGeometry(x1 - x0, 0.09, 0.12);
    q.translate((x0 + x1) / 2, -0.005, z);
    b.ground(q, '#c9c0b1', { j: 0 });
  }
  for (const x of [0.92, 3.08])
    for (const [z0, z1] of [
      [-20, -0.55],
      [0.7, 0.95],
    ]) {
      const q = new T.BoxGeometry(0.12, 0.09, z1 - z0);
      q.translate(x, -0.005, (z0 + z1) / 2);
      b.ground(q, '#c9c0b1', { j: 0 });
    }
  for (const s of [0, 1]) lupa(s ? 3.12 : 0.52, s ? 3.5 : 0.88, -0.5, 0.66, '#f0c33c', 0.014, 1, 1); // ramps for wheels at both ends

  // ---- the barangay hall, with an open porch that is level with the ground
  const hx = -4.5,
    hw = 6.3,
    hb = -3.05;
  b.box(hx, 0, hb - 1.7, hw, 2.95, 3.4, '#f7efdb', { lo: 0.9 });
  b.box(hx, 0, hb - 1.69, hw + 0.04, 0.62, 3.44, '#3f86c4', { lo: 0.86 });
  b.box(hx, 0.62, hb - 1.69, hw + 0.05, 0.05, 3.45, '#fffaf0', { flat: true });
  {
    const hd = 2.15,
      rise = 1.15,
      L = Math.hypot(hd, rise) + 0.1,
      a = Math.atan2(rise, hd),
      n = 76;
    for (const s of [-1, 1]) {
      const q = new T.BoxGeometry(hw + 0.9, 0.04, L, n, 1, 1),
        p = q.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + S((p.getX(i) * PI * 2) / 0.19) * 0.02);
      q.computeVertexNormals();
      at(q, hx, 2.95 + rise / 2 + 0.03, hb - 1.7 + (s * hd) / 2, s * a, 0, 0);
      b.add(q, '#c9503f', { lo: 0.9, j: 0.02 });
    }
    b.box(hx, 2.95 + rise + 0.02, hb - 1.7, hw + 0.94, 0.09, 0.2, '#a33a2c', { r: 0.03 });
  }
  b.box(hx, 0.012, -1.92, hw + 0.2, 0.012, 2.3, '#c9765a', { flat: true, j: 0 });
  for (let i = 1; i < 11; i++)
    b.box(hx - hw / 2 - 0.1 + (i * (hw + 0.2)) / 11, 0.024, -1.92, 0.014, 0.004, 2.3, '#e3b39c', { flat: true, j: 0 });
  for (let i = 1; i < 4; i++)
    b.box(hx, 0.024, -3.07 + i * 0.575, hw + 0.2, 0.004, 0.014, '#e3b39c', { flat: true, j: 0 });
  b.box(hx, 2.58, -1.9, hw + 0.7, 0.14, 2.5, '#fffaf0', { flat: true });
  b.box(hx, 2.4, -0.6, hw + 0.76, 0.66, 0.12, '#2456b8', { flat: true });
  for (const y of [2.4, 3.02]) b.box(hx, y, -0.585, hw + 0.8, 0.06, 0.16, '#ffd23c', { flat: true });
  for (const s of [-1, 1]) {
    b.box(hx + s * (hw / 2 + 0.12), 0, -0.78, 0.26, 2.44, 0.26, '#fffaf0');
    b.box(hx + s * (hw / 2 + 0.12), 0, -0.78, 0.34, 0.34, 0.34, '#3f86c4');
  }
  {
    const n = plate('BARANGAY HALL', 2.5, 0.4, { bg: '#2456b8', fg: '#fffdf4', s: 0.8, px: 1024, fit: 0.97 });
    n.position.set(hx, 2.735, -0.515);
    g.add(n);
    W.sulat = [n];
  } // W.sulat: letters that wait until the title of the scene is gone, because both are in the same part of a phone screen
  b.box(hx, 0.012, hb + 0.005, 1.34, 2.12, 0.1, '#fffaf0', { flat: true });
  b.box(hx, 0.02, hb + 0.03, 1.16, 2.02, 0.08, '#2f2a30', { flat: true });
  for (const s of [-1, 1]) {
    const q = new T.BoxGeometry(0.56, 1.96, 0.045);
    q.translate(-s * 0.28, 0, 0);
    at(q, hx + s * 0.58, 1.01, hb + 0.1, 0, s * 1.95, 0);
    b.add(q, '#a9683d', { lo: 0.84 });
  }
  for (const x of [-6.45, -2.55]) {
    b.window(x, 1.46, hb + 0.04, 1.2, 0.98, {
      nx: 3,
      ny: 2,
      c: '#fffaf0',
      day: '#a9d8ea',
      night: '#ffd27a',
      from: 0.35,
    });
    b.box(x, 0.9, hb + 0.13, 1.36, 0.07, 0.18, '#fffaf0', { flat: true });
  }
  for (const [x, c] of [
    [-7.28, '#ffd44f'],
    [-1.72, '#f0559a'],
  ])
    b.pot(x, 0.02, -2.72, 1.5, { c: '#c8593f', fl: c });
  {
    const q = new T.SphereGeometry(0.11, 14, 10);
    q.scale(1, 0.55, 1);
    q.translate(hx, 2.55, -1.85);
    b.glow(q, '#f4efe2', '#fff0c2', 0.4);
  }
  // the horns that carry Kap's voice over the whole barangay
  b.cyl(-1.3, 2.7, -1.02, 0.045, 0.035, 1.62, '#8d8794', { n: 10 });
  for (const [ry, y] of [
    [0.35, 4.08],
    [-0.75, 3.8],
  ]) {
    const q = new T.CylinderGeometry(0.23, 0.045, 0.34, 20, 1, true).rotateX(PI / 2);
    q.translate(0, 0, 0.26);
    at(q, -1.3, y, -1.02, 0, ry, 0);
    b.add(q, '#e9eef0', { lo: 0.86 });
    const f = new T.CylinderGeometry(0.19, 0.03, 0.02, 20).rotateX(PI / 2);
    f.translate(0, 0, 0.36);
    at(f, -1.3, y, -1.02, 0, ry, 0);
    b.add(f, '#6b7280', { flat: true });
    const k = new T.CylinderGeometry(0.07, 0.07, 0.16, 14).rotateX(PI / 2);
    k.translate(0, 0, 0.02);
    at(k, -1.3, y, -1.02, 0, ry, 0);
    b.add(k, '#5b6470');
  }
  // the flag on its pole
  b.cyl(-0.42, 0, -1.75, 0.045, 0.03, 5.3, '#eef2f4', { n: 12 });
  b.cyl(-0.42, 0, -1.75, 0.34, 0.28, 0.24, '#fffaf0', { n: 18 });
  b.ball(-0.42, 5.34, -1.75, 0.065, '#f0cd62');
  W.flag = watawat();
  W.flag.position.set(-0.37, 4.84, -1.75);
  g.add(W.flag);

  // ---- the corner: a low wall, a street lamp, an electric post and the canal
  b.box(5.95, 0, -1.55, 5.7, 1.42, 0.16, '#f1e6cf', { lo: 0.86 });
  b.box(5.95, 1.42, -1.55, 5.8, 0.09, 0.26, '#cbbca6');
  for (let i = 0; i < 6; i++) b.box(3.18 + i * 1.11, 0, -1.55, 0.2, 1.5, 0.24, '#e4d6bb', { lo: 0.86 });
  b.lamp(3.36, -1.36, 3.4, 1);
  b.post(9.02, -1.62, 4.9);
  for (const z of [-0.3, 0, 0.3]) {
    b.wire([9.02, 4.42, -1.62 + z], [26, 4.45, -1.62 + z], 0.6);
    b.wire([9.02, 4.42, -1.62 + z], [3.5 + z, 4.7, -13], 0.55);
  }
  kanal(b, 3.4, 24, 0.6, [9.75, 12.85], { w: 0.26 });
  // the houses behind it, and those down the side street
  gable(b, { x: 6.0, z: -4.6, w: 4.6, h: 2.5, d: 3.3, c: '#f3b9a0', c2: '#c9745c', rf: '#7f95ab', rh: 1.05 });
  for (const s of [-1, 1])
    b.window(6.0 + s * 1.2, 1.95, -4.57, 0.95, 0.7, {
      nx: 2,
      ny: 2,
      c: '#fffaf0',
      day: '#a9d8ea',
      night: '#ffd27a',
      from: 0.5,
    });
  gable(b, { x: 16.6, z: -3.4, w: 4.6, h: 2.4, d: 3.2, c: '#bfe0d2', c2: '#5fa596', rf: '#c7685a', rh: 1.0 });
  b.door(16.6, 0.02, -3.38, 0.78, 1.66, '#a65a3c');
  for (const s of [-1, 1])
    b.window(16.6 + s * 1.4, 1.35, -3.36, 0.9, 0.84, {
      nx: 2,
      ny: 2,
      c: '#fffaf0',
      day: '#a9d8ea',
      night: '#ffd27a',
      from: 0.55,
    });
  gable(b, { x: 2.0, z: -15.5, w: 5.4, h: 2.6, d: 3.4, c: '#f5e6b8', c2: '#c9a24c', rf: '#8fa1b3', rh: 1.1 });
  for (const s of [-1, 1])
    b.window(2.0 + s * 1.4, 1.5, -15.46, 1.0, 0.9, {
      nx: 2,
      ny: 2,
      c: '#fffaf0',
      day: '#a9d8ea',
      night: '#ffd27a',
      from: 0.45,
    });
  gable(b, { x: -1.9, z: -10.2, w: 4.0, h: 2.4, d: 3.0, c: '#d9cbe8', c2: '#8262b0', rf: '#a9b6c2', rh: 1.0 });
  b.window(-1.9, 1.5, -10.16, 1.2, 0.9, { nx: 3, ny: 2, c: '#fffaf0', day: '#a9d8ea', night: '#ffd27a', from: 0.6 });
  gable(b, { x: -13.6, z: -3.6, w: 4.4, h: 2.3, d: 3.2, c: '#f7deac', c2: '#e0a86a', rf: '#7f95ab', rh: 1.0 });
  b.door(-13.6, 0.02, -3.58, 0.78, 1.66, '#5f7f9c');
  for (const s of [-1, 1]) b.window(-13.6 + s * 1.3, 1.3, -3.56, 0.84, 0.8, { nx: 2, ny: 2, c: '#fffaf0', from: 0.5 });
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
  tree(-9.6, -3.6, 1.15);
  tree(4.2, -8.8, 1.2);
  tree(-0.6, -6.6, 0.95);
  tree(20.4, -4.6, 1.2);
  tree(-17.5, -5.4, 1.25);
  for (const [x, z, r, c] of [
    [-8.35, -2.7, 0.42, '#4d9d4a'],
    [-8.75, -2.2, 0.34, '#63ad4d'],
    [0.42, -3.6, 0.4, '#57a44a'],
    [3.7, -2.1, 0.42, '#4d9d4a'],
    [8.4, -2.2, 0.46, '#63ad4d'],
    [14.0, -2.4, 0.44, '#57a44a'],
    [-10.9, -2.8, 0.45, '#4d9d4a'],
  ]) {
    b.leaf(x, r * 0.8, z, r, c, { d: 2 });
    b.leaf(x + r * 0.7, r * 0.62, z + 0.1, r * 0.72, c, { d: 2 });
  }

  // ---- the eatery: a counter under a striped awning
  const kx = 11.3,
    kw = 3.7;
  b.box(kx, 0, -3.35, kw, 2.95, 1.2, '#f6d9a4', { lo: 0.88 });
  b.box(kx, 0, -2.74, kw - 0.3, 2.2, 0.03, '#7d4f35', { flat: true });
  for (const s of [-1, 1]) b.box(kx + s * (kw / 2 - 0.14), 0, -2.2, 0.28, 2.95, 1.3, '#f2cf92', { lo: 0.86 });
  b.box(kx, 2.18, -2.2, kw, 0.77, 1.3, '#f6d9a4', { lo: 0.94 });
  b.box(kx, 2.95, -2.8, kw + 0.16, 0.1, 2.5, '#c4461f', { flat: true });
  b.box(kx, 0, -1.68, kw - 0.44, 0.84, 0.34, '#2a9d8f', { lo: 0.82 });
  b.box(kx, 0.84, -1.62, kw - 0.4, 0.06, 0.56, '#fff4dc');
  for (let i = 0; i < 6; i++)
    b.box(kx - 1.36 + i * 0.545, 0.12, -1.505, 0.46, 0.58, 0.02, i % 2 ? '#fff4dc' : '#ffc93c', { flat: true });
  for (const [x, c, r] of [
    [-1.15, '#c9d1d8', 0.16],
    [-0.7, '#e4473a', 0.14],
    [0.86, '#c9d1d8', 0.17],
  ]) {
    b.cyl(kx + x, 0.9, -1.66, r * 0.92, r, 0.17, c, { n: 20 });
    b.cyl(kx + x, 1.07, -1.66, r * 1.04, 0.03, 0.05, '#9aa5af', { n: 20 });
    b.ball(kx + x, 1.135, -1.66, 0.02, '#3a3f4a');
  }
  for (let i = 0; i < 5; i++) b.cyl(kx + 1.3, 0.9 + i * 0.016, -1.62, 0.09, 0.115, 0.015, '#fffaf0', { n: 18 });
  for (const y of [1.3, 1.72]) {
    b.box(kx, y, -2.62, 2.6, 0.04, 0.22, '#c98a4c', { flat: true });
    for (let i = 0; i < 11; i++)
      b.cyl(
        kx - 1.15 + i * 0.23,
        y + 0.04,
        -2.62,
        0.042,
        0.036,
        0.19 + 0.05 * (i % 3),
        ['#7a2f1f', '#3f9a4c', '#e6c45a', '#e4473a'][(i * 3 + (y > 1.5 ? 1 : 0)) % 4],
        { n: 10 },
      );
  }
  {
    const L = 1.02,
      a = 0.42,
      n = 12;
    for (let i = 0; i < n; i++) {
      const w = (kw + 0.2) / n,
        q = new T.BoxGeometry(w + 0.002, 0.03, L);
      q.translate(0, 0, L / 2);
      at(q, kx - (kw + 0.2) / 2 + (i + 0.5) * w, 2.3, -1.55, a, 0, 0);
      b.add(q, i % 2 ? '#fffaf0' : '#e4473a', { flat: true, j: 0 });
      const f = new T.CylinderGeometry(w / 2, w / 2, 0.028, 14, 1, false, PI / 2, PI).rotateX(PI / 2);
      at(f, kx - (kw + 0.2) / 2 + (i + 0.5) * w, 2.3 - S(a) * L + 0.005, -1.55 + C(a) * L, 0, 0, 0);
      b.add(f, i % 2 ? '#fffaf0' : '#e4473a', { flat: true, j: 0 });
    }
  }
  {
    const n = plate('KARINDERYA NI GUSTING', 3.3, 0.4, {
      bg: '#fff4dc',
      fg: '#b8321f',
      line: '#b8321f',
      s: 0.7,
      px: 1024,
    });
    n.position.set(kx, 2.6, -1.53);
    g.add(n);
    W.sulat.push(n);
  }
  {
    const q = new T.SphereGeometry(0.075, 14, 10);
    q.translate(kx, 2.1, -2.0);
    b.glow(q, '#f4efe2', '#fff0c2', 0.4);
  }
  for (const x of [13.05, 13.5]) {
    b.cyl(x, 0.38, -0.95, 0.17, 0.17, 0.04, '#e4473a', { n: 22 });
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + PI / 4;
      b.box(x + C(a) * 0.11, 0.01, -0.95 + S(a) * 0.11, 0.03, 0.38, 0.03, '#8f98a3');
    }
  }
  g.add(b.build({}));
  W.hills = hills(-42, 44, -27, { seed: 31 });
  g.add(W.hills);
  const p1 = palm(4.9, 0.5, { seed: 4 }),
    p2 = palm(5.2, -0.45, { seed: 9, n: 10 });
  put(p1, 14.3, 0, -3.6);
  put(p2, -8.9, 0, -5.6);
  g.add(p1, p2);

  // ---- what changes from month to month
  W.T = {};
  const TX = 4.72,
    TZ = -0.62;
  W.tambak = (k, x = TX, z = TZ) => {
    for (const i in W.T) W.T[i].visible = +i === k;
    if (!k) return;
    if (!W.T[k]) g.add((W.T[k] = tambak(k)));
    W.T[k].position.set(x, 0, z);
  };
  W.karatula = (v) => {
    if (v && !W.sg) {
      const o = (W.sg = new T.Group()),
        c = new Block(93);
      for (const s of [-1, 1]) c.box(s * 0.5, 0, -0.02, 0.07, 1.98, 0.05, '#a8693f');
      c.box(0, 1.22, 0.01, 1.42, 0.74, 0.03, '#e23d28', { flat: true });
      o.add(part(c));
      const p = plate(['BAWAL MAGTAPON', 'NG BASURA DITO'], 1.32, 0.64, {
        bg: '#fffdf4',
        fg: '#c42a1c',
        s: 0.62,
        px: 760,
        fit: 0.9,
      });
      p.position.set(0, 1.59, 0.028);
      o.add(p);
      put(o, TX, 0, -1.4);
      g.add(o);
    }
    if (W.sg) W.sg.visible = !!v;
  };
  // the garden that takes the place of the heap: painted tires, flowers and a wall picture. The compost feeds it
  W.hardin = (v) => {
    if (v && !W.hd) {
      const o = (W.hd = new T.Group()),
        c = new Block(94),
        bul = (x, y, z, k, n, cs) => {
          for (let i = 0; i < n; i++) {
            const a = i * 2.399,
              q = Math.sqrt((i + 0.5) / n) * k;
            c.leaf(
              x + C(a) * q,
              y + 0.05 * S(i * 3),
              z + S(a) * q * 0.8,
              0.105,
              ['#3f9a4c', '#58b351', '#2f8446'][i % 3],
              { d: 1, sw: 0.5 },
            );
          }
          for (let i = 0; i < n + 2; i++) {
            const a = i * 2.399 + 0.7,
              q = Math.sqrt((i + 0.5) / (n + 2)) * k * 1.02,
              f = new T.IcosahedronGeometry(0.052, 1);
            f.scale(1, 0.75, 1);
            f.translate(x + C(a) * q, y + 0.13 + 0.03 * S(i * 5), z + S(a) * q * 0.8 + 0.03);
            c.sway(f, cs[i % cs.length], 0.6);
          }
        };
      for (const [x, z, k, cs] of [
        [-1.42, 0.02, '#ffc93c', ['#e8577e', '#fffaf0']],
        [-0.62, 0.2, '#5fb7e8', ['#ffd44f', '#f2793a']],
        [0.62, 0.2, '#ff8fb0', ['#fffaf0', '#8262b0']],
        [1.42, 0.02, '#7cc455', ['#e4473a', '#ffd44f']],
      ]) {
        for (const y of [0.085, 0.235]) {
          const q = new T.TorusGeometry(0.235, 0.085, 12, 30).rotateX(PI / 2);
          q.translate(x, y, z);
          c.add(q, k, { lo: 0.72 });
        }
        const s = new T.CylinderGeometry(0.21, 0.21, 0.04, 22);
        s.translate(x, 0.27, z);
        c.add(s, '#5a3b26', { flat: true });
        bul(x, 0.36, z, 0.2, 7, cs);
      }
      c.box(0, 0, -0.52, 3.3, 0.22, 0.36, '#c9765a');
      c.box(0, 0.2, -0.52, 3.2, 0.035, 0.28, '#5a3b26', { flat: true });
      for (let i = 0; i < 9; i++)
        bul(
          -1.44 + i * 0.36,
          0.33,
          -0.52,
          0.14,
          4,
          [
            ['#ffd44f', '#fffaf0'],
            ['#e8577e', '#ff9ab8'],
            ['#f2793a', '#ffd44f'],
          ][i % 3],
        );
      const m = decal(3.7, 1.02, 1110, 306, (q, w, h) => {
        const e = q.createLinearGradient(0, 0, 0, h);
        e.addColorStop(0, '#8fd6f2');
        e.addColorStop(1, '#dff5ee');
        q.fillStyle = e;
        q.fillRect(0, 0, w, h);
        q.fillStyle = '#ffd23c';
        q.beginPath();
        q.arc(96, 84, 46, 0, 7);
        q.fill();
        q.strokeStyle = '#ffd23c';
        q.lineWidth = 9;
        q.lineCap = 'round';
        for (let i = 0; i < 10; i++) {
          const a = (i * PI) / 5;
          q.beginPath();
          q.moveTo(96 + C(a) * 60, 84 + S(a) * 60);
          q.lineTo(96 + C(a) * 78, 84 + S(a) * 78);
          q.stroke();
        }
        for (const [x, r, k] of [
          [200, 210, '#7cc455'],
          [620, 260, '#58b351'],
          [980, 230, '#8fd06a'],
        ]) {
          q.fillStyle = k;
          q.beginPath();
          q.ellipse(x, h + 40, r * 1.5, r * 0.62, 0, 0, 7);
          q.fill();
        }
        const bul2 = (x, y, r, k) => {
          q.strokeStyle = '#2f8446';
          q.lineWidth = 8;
          q.beginPath();
          q.moveTo(x, y);
          q.quadraticCurveTo(x + 8, y + 50, x, h);
          q.stroke();
          q.fillStyle = k;
          for (let i = 0; i < 6; i++) {
            const a = (i * PI) / 3;
            q.beginPath();
            q.arc(x + C(a) * r * 0.9, y + S(a) * r * 0.9, r * 0.62, 0, 7);
            q.fill();
          }
          q.fillStyle = '#ffe27a';
          q.beginPath();
          q.arc(x, y, r * 0.55, 0, 7);
          q.fill();
        };
        [
          [60, 232, 20, '#e8577e'],
          [168, 216, 24, '#fffaf0'],
          [286, 236, 19, '#f2793a'],
          [404, 222, 22, '#8262b0'],
          [716, 226, 22, '#e4473a'],
          [838, 238, 19, '#fffaf0'],
          [948, 218, 24, '#ff8fb0'],
          [1052, 236, 20, '#f2793a'],
        ].forEach((a) => bul2(...a));
      });
      m.position.set(0, 0.86, -0.785);
      o.add(m);
      for (const s of [-1, 1]) c.box(s * 1.06, 0, -0.74, 0.07, 2.2, 0.05, '#a8693f');
      c.box(0, 1.74, -0.72, 2.44, 0.46, 0.035, '#a8693f', { flat: true });
      o.add(c.build({}));
      {
        const p = plate('BARANGAY GARDEN', 2.36, 0.38, {
          bg: '#1d7a37',
          fg: '#fffdf4',
          line: '#ffd23c',
          s: 0.64,
          px: 1024,
        });
        p.position.set(0, 1.97, -0.698);
        o.add(p);
      }
      put(o, TX, 0, TZ);
      g.add(o);
    }
    if (W.hd) W.hd.visible = !!v;
  };
  // Kap's table on the porch, and the long table for meetings
  {
    const t = new Block(95);
    t.box(0, 0.66, 0, 1.2, 0.05, 0.6, '#b9774a', { r: 0.015 });
    t.box(0, 0.08, 0.26, 1.12, 0.58, 0.03, '#a8693f');
    for (const s of [-1, 1]) t.box(s * 0.56, 0, 0, 0.05, 0.66, 0.54, '#8a5436');
    t.box(-0.34, 0.71, 0.02, 0.24, 0.05, 0.17, '#e4473a', { ry: 0.1 });
    t.box(-0.33, 0.76, 0.02, 0.23, 0.04, 0.16, '#2a9d8f', { ry: -0.06 });
    t.cyl(0.38, 0.71, 0.04, 0.036, 0.04, 0.09, '#2f7fd0', { n: 14 });
    for (let i = 0; i < 3; i++)
      t.cyl(0.37 + i * 0.012, 0.76, 0.04, 0.006, 0.006, 0.12, ['#ffc93c', '#e4473a', '#3fbf7a'][i], {
        rz: 0.15 * (i - 1),
      });
    W.mesa = part(t);
    const p = plate('KAP', 0.34, 0.12, { bg: '#ffd23c', fg: '#1f3f7a', line: '#1f3f7a', s: 0.74, px: 256 });
    p.position.set(0.02, 0.42, 0.278);
    W.mesa.add(p);
    g.add(W.mesa);
  }
  {
    const t = new Block(96);
    t.box(0, 0.42, 0, 0.46, 0.045, 0.44, '#2f7fd0', { r: 0.018 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) t.box(x * 0.19, 0, z * 0.18, 0.045, 0.42, 0.045, '#2566ad');
    t.box(0, 0.5, -0.21, 0.44, 0.46, 0.035, '#2f7fd0', { r: 0.016 });
    W.silya = part(t);
    g.add(W.silya);
  }
  const K = {},
    P = {
      pila: [
        [-2.95, -0.36, -1.5, { seed: 31, adult: true, girl: true, mood: 'worried' }],
        [-2.38, -0.24, -1.4, { seed: 32, adult: true, girl: false, mood: 'worried' }],
        [-1.84, -0.34, -1.5, { seed: 35, adult: true, girl: true, mood: 'worried' }],
        [-1.3, -0.18, -1.4, { seed: 36, adult: true, girl: false, mood: 'worried' }],
        [-0.78, 0.04, -1.3, { seed: 38, adult: true, girl: true, mood: 'worried' }],
        [-0.26, 0.26, -1.2, { seed: 41, adult: true, girl: false, mood: 'worried' }],
        [0.24, 0.56, -1.1, { seed: 43, adult: true, girl: true, mood: 'worried' }],
        [0.66, 1.0, -0.9, { seed: 44, adult: true, girl: false, mood: 'worried' }],
        [1.1, 1.5, -0.8, { seed: 47, adult: true, girl: true, mood: 'worried' }],
        [1.62, 1.92, -0.8, { seed: 48, adult: true, girl: false, mood: 'worried' }],
      ],
      linis: [
        [3.3, -0.72, 0.9, { seed: 31, adult: true, girl: true }],
        [6.62, -0.62, -0.9, { seed: 36, adult: true, girl: false }],
        [6.2, -1.02, -0.6, { seed: 8 }],
      ],
      saya: [
        [2.62, -1.3, 0.6, { seed: 31, adult: true, girl: true }],
        [2.12, -0.86, 0.7, { seed: 14 }],
        [6.86, -0.84, -0.6, { seed: 36, adult: true, girl: false }],
        [7.34, -0.52, -0.7, { seed: 8 }],
        [7.52, -1.06, -0.6, { seed: 38, adult: true, girl: true }],
      ],
      tauhan: [
        [3.3, -0.46, 0.4, { seed: 52, adult: true, girl: false, top: '#2a9d8f' }],
        [5.98, -0.44, -0.4, { seed: 55, adult: true, girl: false, top: '#2a9d8f' }],
      ],
      anak: [
        [10.52, -0.62, 0.5, { seed: 4, mood: 'worried' }],
        [12.62, -0.7, -0.5, { seed: 11, mood: 'worried' }],
      ],
      usap: [
        [2.5, -0.1, 1.0, { seed: 31, adult: true, girl: true }],
        [2.02, 0.3, 1.0, { seed: 32, adult: true, girl: false }],
        [7.05, 0.1, -0.9, { seed: 38, adult: true, girl: true }],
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
    for (const k in W.T) if (W.T[k].visible) W.T[k].userData.move(t);
  };
  W.reset = () => {
    W.tambak(0);
    W.karatula(false);
    W.hardin(false);
    W.people(null);
    W.mesa.visible = W.silya.visible = false;
    put(W.mesa, hx, 0, -1.9);
    put(W.silya, hx, 0, -2.45);
    W.flag.visible = true;
  };
  W.reset();
  return W;
}
