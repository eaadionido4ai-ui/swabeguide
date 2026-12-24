// The places: the family's yard and street, their sala, the classroom, the school field, the MRF, and the corner by the barangay hall.
import * as T from 'three';
import { toon, smooth, lerp, clamp, damp } from './mat.js';
import { Block, rng, bendU } from './kit.js';
import { canvasTex } from './cast.js';
import { at, mergeGeometries } from './geo.js';
import { build } from './items.js';

const PI = Math.PI,
  S = Math.sin,
  C = Math.cos,
  V = (x, y, z) => new T.Vector3(x, y, z);
export const decal = (w, h, px, py, draw, o = {}) => {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    toon({ map: canvasTex(px, py, draw), rim: 0, transparent: !!o.tr, side: o.side }),
  );
  m.receiveShadow = !o.tr;
  return m;
};
export const part = (b, zone = 0) => {
  const g = b.build(zone);
  g.traverse((o) => {
    o.matrixAutoUpdate = true;
  });
  return g;
};
export const put = (g, x, y, z, ry = 0) => {
  g.position.set(x, y, z);
  g.rotation.y = ry;
  return g;
};
export const AT = { yard: 0, sala: 60, classroom: 110, field: 150, mrf: 230, kanto: 300 };
export { classroom, field } from './school.js';
export { mrf } from './mrf.js';
export { kanto } from './barangay.js';

// ---- a coconut tree that leans with the wind
const palmM = toon({
  vc: true,
  rim: 0.7,
  side: T.DoubleSide,
  hook: {
    key: 'palm',
    uniforms: { uBend: bendU },
    vpars: 'attribute vec2 aB; uniform float uBend;\n',
    vmain:
      '{ float b = aB.x*aB.x*uBend; transformed.x += b; transformed.y -= b*b*0.10; float f = aB.y*(0.35+uWind); transformed.x += f*0.050*sin(uTime*5.1+position.z*5.0+position.y*3.0); transformed.y += f*0.060*sin(uTime*6.3+position.x*4.0+position.z*2.0); transformed.x += aB.y*uBend*0.32; transformed.y -= aB.y*uBend*0.10; }\n',
  },
});
export function palm(h, lean, o = {}) {
  const r = rng(o.seed ?? 3),
    col = new T.Color(),
    list = [];
  const add = (g, f, w) => {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    const p = g.attributes.position,
      n = p.count,
      c = new Float32Array(n * 3),
      a = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      f(x, y, z);
      c.set([col.r, col.g, col.b], i * 3);
      a.set([clamp(y / h, 0, 1.15), w ? w(x, y, z) : 0], i * 2);
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.setAttribute('aB', new T.BufferAttribute(a, 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    list.push(g);
  };
  const top = V(lean, h, 0),
    cv = new T.CatmullRomCurve3([V(0, -0.1, 0), V(lean * 0.12, h * 0.3, 0.02), V(lean * 0.45, h * 0.66, 0), top]);
  const tr = new T.TubeGeometry(cv, 26, 0.1, 9);
  {
    const p = tr.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = clamp(p.getY(i) / h),
        c = cv.getPoint(t),
        k = lerp(1.55, 0.78, smooth(0, 0.35, t)) * (1 + 0.06 * S(p.getY(i) * 26));
      p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, p.getY(i), c.z + (p.getZ(i) - c.z) * k);
    }
    tr.computeVertexNormals();
  }
  add(tr, (x, y) => {
    col.set('#9a7350').multiplyScalar(0.74 + 0.2 * smooth(0, 0.5, y) + 0.12 * Math.sign(S(y * 22)));
  });
  const N = o.n ?? 11,
    R = o.R ?? 1.55,
    gs = ['#3f9a4c', '#58b351', '#2f8446', '#4ba64c'];
  for (let k = 0; k < N; k++) {
    const a = (k / N) * PI * 2 + r() * 0.35,
      up = 0.42 + r() * 0.62,
      dir = V(C(a), 0, S(a)),
      sd = V(-S(a), 0, C(a)),
      g0 = gs[k % 4];
    const P = [];
    const seed = 0.62 + 0.2 * r(),
      q = (t) =>
        V(
          top.x + dir.x * R * t * (1 - 0.1 * t),
          top.y + 0.05 + up * t - (up + seed) * t * t,
          top.z + dir.z * R * t * (1 - 0.1 * t),
        );
    for (let i = 0; i <= 8; i++) P.push(q(i / 8));
    add(
      new T.TubeGeometry(new T.CatmullRomCurve3(P), 10, 0.014, 4),
      () => col.set('#8fae4a'),
      (x, y, z) => Math.hypot(x - top.x, z - top.z) / R,
    );
    const pos = [];
    for (let i = 1; i < 19; i++) {
      const t = i / 19,
        c = q(t),
        L = 0.46 * S(PI * (0.1 + 0.84 * t));
      for (const s of [-1, 1]) {
        const e = c
          .clone()
          .addScaledVector(sd, s * L * 0.8)
          .addScaledVector(dir, L * 0.5);
        e.y -= L * 0.48;
        const w = dir.clone().multiplyScalar(0.034);
        const A = c.clone().sub(w),
          B = c.clone().add(w),
          M = c.clone().lerp(e, 0.55).addScaledVector(dir, 0.03),
          M2 = c.clone().lerp(e, 0.55).addScaledVector(dir, -0.03);
        M.y += 0.02;
        M2.y += 0.02;
        for (const v of [A, B, M, A, M, M2, M2, M, e]) pos.push(v.x, v.y, v.z);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    add(
      g,
      (x, y) => {
        col.set(g0).multiplyScalar(0.8 + 0.3 * smooth(top.y - 0.9, top.y + 0.2, y));
      },
      (x, y, z) => Math.hypot(x - top.x, z - top.z) / R,
    );
  }
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3,
      g = new T.SphereGeometry(0.095, 12, 10);
    g.translate(top.x + C(a) * 0.14, top.y - 0.1, top.z + S(a) * 0.14);
    add(g, () => col.set(i % 2 ? '#8a9a3c' : '#a8753f'));
  }
  const m = new T.Mesh(mergeGeometries(list), palmM);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
}

// ---- rounded hills far behind
export function hills(x0, x1, z, o = {}) {
  const r = rng(o.seed ?? 8),
    g = [];
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 6; i++) {
      const w = 7 + r() * 8,
        h = (2.6 + r() * 2.2) * (1 + k * 0.42),
        s = new T.SphereGeometry(1, 22, 12, 0, PI * 2, 0, PI / 2);
      s.scale(w, h, 4);
      s.translate(lerp(x0, x1, (i + r() * 0.7) / 6), -0.4, z - k * 6);
      const c = new T.Color(['#8fc07a', '#79b184', '#7fb0a4'][k]).multiplyScalar(0.94 + r() * 0.12),
        n = s.attributes.position.count,
        a = new Float32Array(n * 3);
      for (let j = 0; j < n; j++) a.set([c.r, c.g, c.b], j * 3);
      s.setAttribute('color', new T.BufferAttribute(a, 3));
      s.deleteAttribute('uv');
      g.push(s);
    }
  const m = new T.Mesh(mergeGeometries(g), new T.MeshLambertMaterial({ vertexColors: true }));
  m.frustumCulled = false;
  return m;
}
export const grass = (b, x0, x1, z0, z1, c, n = 60, y = 0) => {
  const g = new T.PlaneGeometry(x1 - x0, z1 - z0, 12, 8).rotateX(-PI / 2);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  b.ground(g, c, { j: 0 });
  const r = b.r;
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()),
      z = lerp(z0, z1, r());
    if (o_skip(x, z)) continue;
    for (let k = 0; k < 3; k++) {
      const q = new T.ConeGeometry(0.022, 0.13 + r() * 0.12, 3);
      q.scale(1, 1, 0.4);
      q.translate(0, 0.06, 0);
      at(q, x + (k - 1) * 0.045, y, z + r() * 0.04, 0, r() * 3, (k - 1) * 0.35);
      b.sway(q, ['#5d9c43', '#6fb04c', '#87bd55'][k], (px, py) => py * 3);
    }
  }
};
let o_skip = () => false;

// ---- a house with a gable roof of corrugated iron, as on the story covers
export function gable(b, o) {
  const { x, z, w, h, d, c, c2, rf, rh = 1.05 } = o;
  b.box(x, 0, z - d / 2, w, h, d, c, { lo: 0.88 });
  b.box(x, 0, z - d / 2, w + 0.05, 0.5, d + 0.05, c2, { lo: 0.84 });
  const sh = new T.Shape();
  sh.moveTo(-w / 2, 0);
  sh.lineTo(w / 2, 0);
  sh.lineTo(0, rh);
  const tg = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
  tg.translate(x, h, z - d);
  b.add(tg, c, { lo: 0.94 });
  const L = Math.hypot(w / 2 + 0.38, (rh * (w / 2 + 0.38)) / (w / 2)),
    a = Math.atan2(rh, w / 2);
  for (const s of [-1, 1]) {
    const n = Math.round((d + 0.7) * 13),
      g = new T.BoxGeometry(L, 0.035, d + 0.7, 1, 1, n),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + S((p.getZ(i) * PI * 2) / 0.17) * 0.02);
    g.computeVertexNormals();
    g.translate((s * L) / 2, 0, 0);
    at(g, x, h + rh + 0.05, z - d / 2 + 0.06, 0, 0, -s * a);
    b.add(g, rf, { lo: 0.86, j: 0.02 });
    const f = new T.BoxGeometry(L, 0.09, 0.05);
    f.translate((s * L) / 2, -0.05, 0);
    at(f, x, h + rh + 0.05, z + 0.42, 0, 0, -s * a);
    b.add(f, '#7a5640', { flat: true });
  }
}

// ==================== the yard =====================
export function yard(scene) {
  const X = AT.yard,
    W = { x: X, r: 16, g: new T.Group() };
  scene.add(W.g);
  const b = new Block(11),
    b2 = new Block(12);
  o_skip = (x, z) => Math.abs(x) < 0.62 && z > -2.4 && z < 1;
  grass(b, -24, 26, -16, 0.75, '#86bb5c', 150);
  grass(b, -24, 26, 4.35, 16, '#7db355', 120);
  {
    const g = new T.PlaneGeometry(50, 3.7, 50, 4).rotateX(-PI / 2);
    g.translate(1, -0.05, 2.55);
    b.ground(g, '#938f9c', { j: 0 });
    for (let x = -22; x < 25; x += 1.7) {
      const q = new T.PlaneGeometry(0.85, 0.1).rotateX(-PI / 2);
      q.translate(x, -0.044, 2.55);
      b.ground(q, '#f3ead2');
    }
    for (const z of [0.72, 4.38]) {
      const q = new T.BoxGeometry(50, 0.1, 0.12);
      q.translate(1, -0.01, z);
      b.ground(q, '#cfc6b8', { j: 0 });
    }
  }
  {
    const g = new T.PlaneGeometry(1.1, 3.0, 4, 8).rotateX(-PI / 2);
    g.translate(0, 0.006, -0.8);
    b.ground(g, '#d8c9ae', { j: 0 });
    const p = new T.PlaneGeometry(5.2, 0.7, 8, 2).rotateX(-PI / 2);
    p.translate(0, 0.01, -2.05);
    b.ground(p, '#cfc0a8', { j: 0 });
  }
  // the family's house
  gable(b, { x: 0, z: -2.4, w: 4.7, h: 2.4, d: 3.6, c: '#f7deac', c2: '#e0a86a', rf: '#a9b6c2', rh: 1.12 });
  b.box(0, 0, -2.16, 1.25, 0.13, 0.5, '#cbbca6');
  b.box(0, 0.13, -2.385, 0.98, 1.86, 0.06, '#fff4dc');
  b.box(0, 0.13, -2.37, 0.8, 1.74, 0.06, '#3b2a24', { flat: true });
  for (const s of [-1, 1])
    b.window(s * 1.42, 1.36, -2.36, 0.98, 0.92, {
      nx: 2,
      ny: 2,
      c: '#fffaf0',
      day: '#a9d8ea',
      night: '#ffd27a',
      from: 0.3,
    });
  b.window(0, 2.86, -2.37, 0.46, 0.36, { nx: 2, ny: 1, c: '#fffaf0', day: '#8fc0d4', night: '#ffcf7a', from: 0.35 });
  b.lamp(0.72, -2.36, 2.12, 0.42);
  for (const s of [-1, 1]) {
    b.box(s * 1.42, 0.8, -2.28, 1.12, 0.1, 0.16, '#b9774a');
    for (let i = 0; i < 5; i++)
      b.leaf(s * 1.42 - 0.42 + i * 0.21, 0.98, -2.26, 0.1, i % 2 ? '#e8577e' : '#4fa04c', { d: 1, sw: 0.6 });
  }
  // the electric post, and the wires along the street
  b.post(4.25, 0.35, 4.9);
  for (const z of [0.05, 0.35, 0.65]) {
    b.wire([-14, 4.45, z], [4.25, 4.42, z], 0.55);
    b.wire([4.25, 4.42, z], [24, 4.45, z], 0.6);
  }
  b.post(-14, 0.35, 4.9);
  b.post(24, 0.35, 4.9);
  // the house next door, and others down the street
  {
    const n = b;
    gable(n, { x: 8.2, z: -2.7, w: 4.0, h: 2.25, d: 3.2, c: '#bfe0d2', c2: '#5fa596', rf: '#c7685a', rh: 0.95 });
    n.door(8.2, 0.02, -2.68, 0.78, 1.66, '#a65a3c');
    for (const s of [-1, 1])
      n.window(8.2 + s * 1.25, 1.3, -2.66, 0.84, 0.84, {
        nx: 2,
        ny: 2,
        c: '#fffaf0',
        day: '#a9d8ea',
        night: '#ffd27a',
        from: 0.55,
      });
  }
  gable(b, { x: -9.4, z: -3.1, w: 4.2, h: 2.2, d: 3.2, c: '#f3b9a0', c2: '#c9745c', rf: '#7f95ab', rh: 1.0 });
  b.door(-9.4, 0.02, -3.08, 0.78, 1.66, '#5f7f9c');
  for (const s of [-1, 1]) b.window(-9.4 + s * 1.3, 1.28, -3.06, 0.84, 0.8, { nx: 2, ny: 2, c: '#fffaf0', from: 0.5 });
  gable(b, { x: 15.2, z: -3.3, w: 4.4, h: 2.3, d: 3.0, c: '#f5e6b8', c2: '#c9a24c', rf: '#8fa1b3', rh: 1.0 });
  // fence between the houses, bushes, banana plants
  for (let i = 0; i < 13; i++)
    b.box(3.0 + i * 0.235, 0, -2.75, 0.17, 0.92 + 0.05 * (i % 2), 0.05, i % 3 ? '#e9d3a4' : '#dcc08a');
  for (let i = 0; i < 16; i++)
    b.box(-6.7 + i * 0.26, 0, -2.95, 0.18, 0.9 + 0.05 * (i % 2), 0.05, i % 3 ? '#e9d3a4' : '#dcc08a');
  for (const [x, z, r, c] of [
    [-2.9, -2.35, 0.42, '#4d9d4a'],
    [-3.35, -2.6, 0.34, '#63ad4d'],
    [2.85, -2.35, 0.36, '#57a44a'],
    [6.0, -2.6, 0.4, '#4d9d4a'],
    [10.7, -2.4, 0.5, '#63ad4d'],
    [-6.9, -2.7, 0.46, '#57a44a'],
    [12.4, -2.9, 0.6, '#4d9d4a'],
  ]) {
    b.leaf(x, r * 0.8, z, r, c, { d: 3 });
    b.leaf(x + r * 0.7, r * 0.62, z + 0.1, r * 0.72, c, { d: 2 });
  }
  // the mango tree across the street: the family's meeting place
  {
    const tx = -4.6,
      tz = 5.8;
    b.tube(
      [
        [tx, -0.1, tz],
        [tx + 0.08, 0.9, tz + 0.03],
        [tx - 0.05, 1.8, tz],
        [tx, 2.5, tz],
      ],
      0.24,
      '#7c5a44',
      { k: 10, n: 12 },
    );
    for (const [a, l] of [
      [0.6, 1.0],
      [2.5, 0.9],
      [4.2, 1.0],
    ])
      b.tube(
        [
          [tx, 1.7, tz],
          [tx + C(a) * l * 0.5, 2.3, tz + S(a) * l * 0.4],
          [tx + C(a) * l, 2.9, tz + S(a) * l * 0.7],
        ],
        0.09,
        '#7c5a44',
        { k: 7 },
      );
    for (let i = 0; i < 22; i++) {
      const a = b.r() * 6.28,
        q = Math.sqrt(b.r()) * 1.7;
      b.leaf(
        tx + C(a) * q,
        2.95 + (b.r() - 0.3) * 1.0,
        tz + S(a) * q * 0.8,
        0.52 + 0.28 * b.r(),
        ['#2f8446', '#3f9a4c', '#57a84c', '#2a7a44'][i % 4],
        { sw: 1.2, d: 3 },
      );
    }
    for (let i = 0; i < 9; i++) {
      const a = b.r() * 6.28,
        g = new T.SphereGeometry(0.075, 10, 8);
      g.scale(0.8, 1.15, 0.8);
      g.translate(tx + C(a) * 1.2, 2.28 + b.r() * 0.3, tz + S(a));
      b.sway(g, '#f5b62e', 0.8);
    }
  }
  W.g.add(b.build({}));
  W.hills = hills(-34, 40, -24);
  W.g.add(W.hills);
  W.palm = palm(4.5, 0.55, { seed: 4 });
  put(W.palm, -3.75, 0, -1.65);
  W.palm2 = palm(3.9, -0.45, { seed: 9, n: 10 });
  put(W.palm2, 6.15, 0, -1.35);
  const p3 = palm(5.4, 0.5, { seed: 2, n: 10 });
  put(p3, -12.2, 0, -5.4);
  const p4 = palm(5.0, 0.4, { seed: 6, n: 10 });
  put(p4, 12.6, 0, -6.2);
  W.g.add(W.palm, W.palm2, p3, p4);
  // the front door swings
  W.door = new T.Group();
  put(W.door, -0.39, 0.13, -2.325);
  {
    const d = new Block(3);
    d.box(0.39, 0, 0, 0.78, 1.73, 0.05, '#9a5f3a');
    for (const k of [0.24, 0.68]) d.box(0.39, 1.73 * k - 0.24, 0.028, 0.54, 0.5, 0.02, '#7d4a2c', { flat: true });
    d.ball(0.7, 0.84, 0.05, 0.026, '#f0cd62');
    W.door.add(part(d));
  }
  W.g.add(W.door);
  W.doorT = W.doorK = 0;
  {
    const g = new T.PlaneGeometry(0.8, 1.74);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#ffcf86' }));
    m.position.set(0, 1.0, -2.335);
    W.glow = m;
    m.visible = false;
    W.g.add(m);
  }
  // things the wind could throw
  W.loose = new T.Group();
  {
    const l = new Block(5);
    l.pot(-0.86, 0.0, -1.86, 1.25, { c: '#c8593f', fl: '#ffd44f' });
    l.pot(0.92, 0.0, -1.88, 1.15, { c: '#4f86b8', fl: '#f0559a' });
    l.pot(1.36, 0.0, -1.8, 0.95, { c: '#e0a13a' });
    W.loose.add(l.build({}));
  }
  W.bike = bike();
  put(W.bike, -1.95, 0, -1.72, 0.06);
  W.ball = new T.Mesh(new T.SphereGeometry(0.115, 22, 16), ballM());
  W.ball.castShadow = true;
  W.ball.position.set(1.15, 0.115, -0.45);
  W.truck = toyTruck();
  put(W.truck, -0.92, 0, -0.42, 0.7);
  W.loose.add(W.bike, W.ball, W.truck);
  W.g.add(W.loose);
  // an open canal along the road, with a steel grate in front of the house
  kanal(b2, -24, 4.2, 0.4, [-0.8, 0.8]);
  W.g.add(part(b2));
  // the vegetable bed that the compost feeds. gulayan(k): 0 bare soil, 1 in full leaf
  {
    const f = new Block(15);
    f.box(2.35, 0, -1.3, 1.5, 0.14, 0.62, '#b9774a');
    f.box(2.35, 0.1, -1.3, 1.4, 0.055, 0.52, '#5a3b26', { flat: true });
    W.g.add(part(f));
    W.halaman = [];
    const l = new Block(16);
    for (let i = 0; i < 10; i++) {
      const h = new T.Group(),
        q = new Block(20 + i),
        t = i % 5,
        k = i < 5 ? 0 : 1;
      if (k) {
        for (let n = 0; n < 6; n++) {
          const a = n * 1.05,
            g = new T.SphereGeometry(0.5, 10, 7);
          g.scale(0.065, 0.15, 0.016);
          g.translate(0, 0.075, 0);
          at(g, 0, 0, 0, 0.62 * S(a), a, 0.62 * C(a));
          q.add(g, n % 2 ? '#7cc455' : '#4fa64a');
        }
      } else {
        q.tube(
          [
            [0, 0, 0],
            [0.01, 0.14, 0],
            [-0.01, 0.3, 0],
          ],
          0.008,
          '#5fae4a',
          { k: 6 },
        );
        for (let n = 0; n < 5; n++)
          q.leaf((n % 2 ? 1 : -1) * 0.045, 0.1 + n * 0.045, 0.02 * ((n % 3) - 1), 0.05, n % 2 ? '#4fa64a' : '#6cb84c', {
            d: 1,
            sw: 0.4,
          });
        if (t % 2 === 0)
          for (const [x, y] of [
            [0.05, 0.17],
            [-0.045, 0.23],
            [0.03, 0.27],
          ])
            q.ball(x, y, 0.045, 0.024, '#e4473a', { n: 10, m: 8 });
      }
      h.add(part(q));
      h.position.set(1.77 + t * 0.29, 0.15, k ? -1.16 : -1.42);
      W.g.add(h);
      W.halaman.push(h);
    }
    void l;
    W.gulayan = (k) =>
      W.halaman.forEach((h, i) => {
        h.visible = k > 0.02;
        h.scale.setScalar(Math.max(0.02, k) * (0.9 + 0.05 * (i % 4)));
      });
  }
  W.update = (dt) => {
    W.doorK = damp(W.doorK, W.doorT, 5, dt);
    W.door.rotation.y = -W.doorK * 1.75;
  };
  W.reset = () => {
    W.doorT = W.doorK = 0;
    W.glow.visible = false;
    W.loose.visible = true;
    W.gulayan(0.35);
  };
  W.reset();
  return W;
}
// a canal cut into the ground: dark sides, a little clear water and a steel grate where people cross
export function kanal(b, x0, x1, z, g0, o = {}) {
  const w = o.w ?? 0.3,
    y = 0.012;
  const q = (a, c, zz, d, yy, k) => {
    const g = new T.PlaneGeometry(c - a, d).rotateX(-PI / 2);
    g.translate((a + c) / 2, yy, zz);
    b.add(g, k, { flat: true, j: 0 });
  };
  q(x0, x1, z, w + 0.16, y, '#bdb3a4');
  q(x0, x1, z, w, y + 0.003, '#3b3a3e');
  q(x0, x1, z + w * 0.12, w * 0.62, y + 0.006, '#6f8f96');
  q(x0, x1, z + w * 0.2, w * 0.14, y + 0.008, '#a9c6cc');
  for (const s of [-1, 1])
    b.box((x0 + x1) / 2, 0, z + s * (w / 2 + 0.04), x1 - x0, 0.035, 0.08, '#cfc6b8', { flat: true, j: 0 });
  if (g0) {
    const [a, c] = g0,
      n = Math.round((c - a) / 0.085);
    for (let i = 0; i <= n; i++)
      b.box(a + ((c - a) * i) / n, 0.03, z, 0.026, 0.022, w + 0.12, '#5b6470', { flat: true });
    for (const s of [-1, 1])
      b.box((a + c) / 2, 0.03, z + s * (w / 2 + 0.045), c - a + 0.05, 0.026, 0.035, '#4a515c', { flat: true });
  }
}
export function ballM() {
  return toon({
    color: '#ffffff',
    rim: 1,
    hook: {
      key: 'ball',
      vpars: 'varying vec3 vB;\n',
      vmain: 'vB = position;\n',
      fpars: 'varying vec3 vB;\n',
      fcolor:
        '{ float a = atan(vB.z,vB.x)/6.2832+0.5; float k = floor(a*6.0); vec3 c = mod(k,3.0)<0.5 ? vec3(0.83,0.05,0.07) : mod(k,3.0)<1.5 ? vec3(1.0,0.60,0.04) : vec3(0.02,0.22,0.65); diffuseColor.rgb = abs(vB.y)>0.098 ? vec3(1.0) : c; }\n',
    },
  });
}
export function bike() {
  const b = new Block(2),
    r = '#e23d4b',
    k = '#2d2932';
  for (const x of [-0.33, 0.33]) {
    const t = new T.TorusGeometry(0.205, 0.022, 8, 28);
    t.translate(x, 0.225, 0);
    b.add(t, k);
    for (let i = 0; i < 4; i++)
      b.tube(
        [
          [x - C((i * PI) / 4) * 0.19, 0.225 - S((i * PI) / 4) * 0.19, 0],
          [x, 0.225, 0.004],
          [x + C((i * PI) / 4) * 0.19, 0.225 + S((i * PI) / 4) * 0.19, 0],
        ],
        0.004,
        '#cfd4da',
        { k: 3, n: 2 },
      );
  }
  const t = (a, c) =>
    b.tube(
      [
        [...a, 0],
        [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0.001],
        [...c, 0],
      ],
      0.017,
      r,
      { k: 7, n: 2 },
    );
  t([-0.33, 0.225], [-0.04, 0.22]);
  t([-0.04, 0.22], [0.24, 0.5]);
  t([-0.1, 0.5], [0.24, 0.5]);
  t([-0.04, 0.22], [-0.12, 0.56]);
  t([-0.33, 0.225], [-0.1, 0.5]);
  t([0.33, 0.225], [0.22, 0.6]);
  b.tube(
    [
      [0.22, 0.6, -0.16],
      [0.16, 0.63, 0],
      [0.22, 0.6, 0.16],
    ],
    0.014,
    k,
    { k: 6 },
  );
  b.box(-0.13, 0.56, 0, 0.2, 0.04, 0.1, k, { r: 0.018 });
  b.cyl(-0.04, 0.22, -0.03, 0.05, 0.05, 0.06, '#cfd4da', { rx: PI / 2 });
  const g = part(b);
  g.rotation.x = 0.1;
  return g;
}
export function toyTruck() {
  const b = new Block(2),
    r = '#e4473a';
  b.box(0, 0.05, 0, 0.3, 0.055, 0.14, '#2d4a7c', { r: 0.01 });
  b.box(0.095, 0.1, 0, 0.11, 0.1, 0.135, r, { r: 0.018 });
  b.box(-0.055, 0.1, 0, 0.18, 0.075, 0.14, '#ffc93c', { r: 0.01 });
  b.box(0.118, 0.135, 0, 0.07, 0.045, 0.138, '#a9d8ea');
  for (const x of [-0.09, 0.09])
    for (const z of [-0.07, 0.07]) b.cyl(x, 0.045, z - 0.015, 0.042, 0.042, 0.03, '#2d2932', { rx: PI / 2, n: 14 });
  return part(b);
}

// ---- indoors ------------------------------------------------------------------------
export function quiet(g) {
  g.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = false;
    }
  });
  return g;
} // walls do not shade the room
export function curtain(w, h, c, c2, o = {}) {
  // hangs from y=0 down
  const g = new T.PlaneGeometry(w, h, 18, 8),
    p = g.attributes.position,
    a = new Float32Array(p.count),
    k = new Float32Array(p.count * 3),
    q = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i) - h / 2;
    p.setXYZ(i, x * (1 + 0.1 * (-y / h)), y, 0.028 * S((x / w) * 34));
    a[i] = (-y / h) * (o.sw ?? 1.2);
    q.set(y > -0.07 || y < -h + 0.1 ? c2 : c).multiplyScalar(0.86 + 0.16 * C((x / w) * 34));
    k.set([q.r, q.g, q.b], i * 3);
  }
  g.setAttribute('aSway', new T.BufferAttribute(a, 1));
  g.setAttribute('color', new T.BufferAttribute(k, 3));
  g.computeVertexNormals();
  g.deleteAttribute('uv');
  const m = new T.Mesh(g, toon({ vc: true, side: T.DoubleSide, wind: 0.022, rim: 0.6 }));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export const frame = (b, x, y, z, w, h, c = '#fffaf0', nx = 2, ny = 2) => {
  const t = 0.055;
  b.box(x, y + h / 2, z, w + t * 2, t, 0.1, c, { flat: true });
  b.box(x, y - h / 2 - t, z, w + t * 3, t, 0.16, c, { flat: true });
  for (const s of [-1, 1]) b.box(x + s * (w / 2 + t / 2), y - h / 2, z, t, h, 0.1, c, { flat: true });
  for (let i = 1; i < nx; i++) b.box(x - w / 2 + (w * i) / nx, y - h / 2, z - 0.02, 0.026, h, 0.03, c, { flat: true });
  for (let i = 1; i < ny; i++) b.box(x, y - h / 2 + (h * i) / ny - 0.013, z - 0.02, w, 0.026, 0.03, c, { flat: true });
};
const paneM = new T.MeshBasicMaterial({
  color: '#d6efff',
  transparent: true,
  opacity: 0.12,
  depthWrite: false,
  fog: false,
}); // darker at night, so the room does not light the street
export const pane = (c, o) => {
  paneM.color.set(c);
  paneM.opacity = o;
};
export const glass = (w, h) => {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), paneM);
  m.renderOrder = 6;
  return m;
};
export function outside(x, z, o = {}) {
  // what a window or an open door shows
  const g = new T.Group(),
    b = new Block(31);
  const q = new T.PlaneGeometry(26, 14).rotateX(-PI / 2);
  q.translate(0, -0.14, -8.2);
  b.ground(q, '#7fae58', { j: 0 });
  for (let i = 0; i < 40; i++)
    b.box(-5 + i * 0.26, -0.14, -4.2, 0.18, 0.9 + 0.05 * (i % 2), 0.05, i % 3 ? '#e9d3a4' : '#dcc08a');
  b.leaf(-3.2, 0.4, -3.9, 0.6, '#4d9d4a', { d: 3 });
  b.leaf(2.6, 0.35, -3.8, 0.55, '#57a44a', { d: 3 });
  g.add(b.build({}));
  const p = palm(4.4, 0.5, { seed: 4 });
  put(p, o.px ?? -2.0, -0.14, -5.2);
  g.add(p);
  const h = hills(-18, 18, -20, { seed: 5 });
  g.add(h);
  put(g, x, 0, z);
  return g;
}
export function sala(scene) {
  const X = AT.sala,
    W = { x: X, r: 7, g: new T.Group(), rainZ: -7.2 };
  W.g.position.x = X;
  scene.add(W.g);
  const b = new Block(41),
    h = 2.7,
    zb = -2.2,
    w = 2.8;
  b.planks(-w, w, zb, 9.0, 0.22, ['#c79562', '#bd8a58', '#cf9f6c', '#b98552']);
  b.wall('back', zb, -w, w, h, '#fbe7c2', {
    low: 0.92,
    lowC: '#8fcdb6',
    holes: [
      [-1.65, -0.35, 0.98, 2.1],
      [1.05, 1.95, 0, 1.96],
    ],
  });
  b.wall('left', -w, zb, 5.4, h, '#f6dfb8', { low: 0.92, lowC: '#84c3ac', holes: [[-1.45, -0.6, 0, 1.96]] });
  b.wall('right', w, zb, 5.4, h, '#f3dbb2', { low: 0.92, lowC: '#84c3ac' });
  {
    const c = new T.PlaneGeometry(w * 2, 7.6, 8, 10).rotateX(PI / 2);
    c.translate(0, h, 1.6);
    b.add(c, '#e9d8b6', { flat: true, j: 0 });
    for (let i = 0; i < 5; i++) b.box(0, h - 0.09, zb + 0.5 + i * 1.3, w * 2, 0.09, 0.1, '#a77a52', { flat: true });
  }
  frame(b, -1.0, 1.54, zb, 1.3, 1.12);
  frame(b, 1.5, 0.98, zb, 0.9, 1.96, '#fffaf0', 1, 1);
  b.box(1.5, -0.005, zb, 0.95, 0.02, 0.18, '#a77a52');
  // a doorway to the small room
  for (const z of [-1.49, -0.56]) b.box(-w + 0.02, 0, z, 0.1, 2.0, 0.08, '#fffaf0', { flat: true });
  b.box(-w + 0.02, 1.98, -1.025, 0.1, 0.07, 1.01, '#fffaf0', { flat: true });
  {
    const g = new T.PlaneGeometry(0.9, 2.0);
    g.rotateY(PI / 2);
    g.translate(-w - 0.35, 1, -1.02);
    b.add(g, '#3c4668', { flat: true });
  }
  // low cabinet, family photos, clock, calendar, switch
  b.box(0.36, 0, zb + 0.21, 1.02, 0.46, 0.38, '#a8693f', { r: 0.02 });
  for (const s of [-1, 1]) {
    b.box(0.36 + s * 0.25, 0.06, zb + 0.405, 0.46, 0.34, 0.02, '#bf7c4b', { flat: true });
    b.ball(0.36 + s * 0.06, 0.24, zb + 0.43, 0.018, '#f0cd62');
  }
  for (const [x, y, a, c] of [
    [0.1, 1.72, 0.3, '#b9774a'],
    [0.5, 1.8, 0.36, '#fff4dc'],
    [0.1, 1.34, 0.22, '#d9a441'],
  ]) {
    b.box(x, y - a * 0.4, zb + 0.02, a, a * 0.8, 0.03, c, { flat: true });
    b.box(x, y - a * 0.32, zb + 0.036, a * 0.78, a * 0.62, 0.01, '#bfe3ee', { flat: true });
    for (let i = 0; i < 3; i++) {
      b.ball(
        x + (i - 1) * a * 0.2,
        y + 0.01 - (i === 1 ? 0 : 0.015),
        zb + 0.045,
        a * 0.075,
        ['#c58a5f', '#a76f48', '#cf9970'][i],
        { s: [1, 1, 0.3] },
      );
      b.box(
        x + (i - 1) * a * 0.2,
        y - a * 0.3,
        zb + 0.044,
        a * 0.17,
        a * 0.24,
        0.006,
        ['#2a9d8f', '#3e8a55', '#e4473a'][i],
        { flat: true },
      );
    }
  }
  b.cyl(2.35, 2.0, zb + 0.03, 0.16, 0.16, 0.04, '#fffaf0', { rx: PI / 2, n: 26 });
  b.cyl(2.35, 2.0, zb + 0.02, 0.18, 0.18, 0.04, '#e4473a', { rx: PI / 2, n: 26 });
  b.box(2.35, 1.99, zb + 0.076, 0.014, 0.11, 0.008, '#2d2932', { flat: true });
  b.box(2.39, 1.99, zb + 0.076, 0.08, 0.014, 0.008, '#2d2932', { flat: true });
  b.box(2.35, 1.05, zb + 0.015, 0.34, 0.46, 0.02, '#fffdf6', { flat: true });
  b.box(2.35, 1.4, zb + 0.022, 0.34, 0.11, 0.02, '#e4473a', { flat: true });
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 6; k++)
      b.box(
        2.23 + k * 0.048,
        1.1 + i * 0.065,
        zb + 0.028,
        0.026,
        0.026,
        0.006,
        (i * 6 + k) % 7 ? '#8fa3b0' : '#e4473a',
        { flat: true },
      );
  b.box(0.9, 1.2, zb + 0.015, 0.09, 0.13, 0.02, '#fffdf6', { flat: true });
  // kitchen along the right wall
  b.box(w - 0.3, 0, -0.95, 0.6, 0.8, 2.2, '#e9a24f', { lo: 0.86 });
  b.box(w - 0.31, 0.8, -0.95, 0.66, 0.05, 2.26, '#f7efe0');
  for (let i = 0; i < 4; i++) {
    b.box(w - 0.605, 0.1, -1.78 + i * 0.54, 0.02, 0.6, 0.48, '#f4b668', { flat: true });
    b.ball(w - 0.63, 0.58, -1.62 + i * 0.54, 0.018, '#7a4a2c');
  }
  b.box(w - 0.3, 0.85, -1.62, 0.42, 0.09, 0.4, '#5b6470', { r: 0.015 });
  for (const z of [-1.72, -1.52]) b.cyl(w - 0.3, 0.94, z, 0.075, 0.075, 0.02, '#2d2932', { n: 16 });
  b.cyl(w - 0.3, 0.96, -1.72, 0.115, 0.125, 0.15, '#c9d1d8', { n: 18 });
  b.cyl(w - 0.3, 1.11, -1.72, 0.125, 0.02, 0.04, '#9aa5af', { n: 18 });
  b.box(w - 0.16, 1.45, -1.0, 0.28, 0.04, 1.5, '#a8693f');
  for (let i = 0; i < 6; i++)
    b.cyl(
      w - 0.17,
      1.49,
      -1.6 + i * 0.22,
      0.05,
      0.06,
      0.12 + 0.03 * (i % 3),
      ['#e4473a', '#fffaf0', '#2a9d8f', '#ffc93c'][i % 4],
      { n: 12 },
    );
  for (let i = 0; i < 4; i++)
    b.cyl(w - 0.1, 0.86, -0.55 + i * 0.05, 0.11, 0.11, 0.012, '#fffaf0', { rx: PI / 2 - 0.15, n: 18 });
  b.cyl(2.28, 0, 0.62, 0.23, 0.25, 0.62, '#2f7fc4', { n: 22 });
  for (const y of [0.18, 0.4]) b.cyl(2.28, y, 0.62, 0.262, 0.262, 0.03, '#256aa6', { n: 22 });
  b.cyl(2.28, 0.62, 0.62, 0.255, 0.255, 0.035, '#dfe9f0', { n: 22 });
  b.cyl(1.94, 0, 0.98, 0.12, 0.155, 0.27, '#e4473a', { n: 18 });
  b.cyl(1.94, 0.26, 0.98, 0.14, 0.14, 0.012, '#bfe3ee', { n: 18 });
  // a rug woven in rings, a fan, plants
  for (let i = 7; i > 0; i--) {
    const g = new T.CylinderGeometry(0.16 * i, 0.16 * i, 0.012 + 0.001 * (7 - i), 40);
    g.translate(0, 0.006, 0.12);
    b.add(g, ['#e4473a', '#fff0cf', '#2a9d8f', '#ffc93c', '#fff0cf', '#e4473a', '#2d4a7c'][i - 1], {
      flat: true,
      j: 0,
    });
  }
  {
    const f = new Block(42);
    f.cyl(-2.42, 0, -1.86, 0.16, 0.14, 0.03, '#5b8fb0', { n: 20 });
    f.cyl(-2.42, 0.03, -1.86, 0.018, 0.018, 0.92, '#dfe6ea');
    f.cyl(-2.42, 1.08, -1.82, 0.19, 0.19, 0.07, '#5b8fb0', { rx: PI / 2, n: 24 });
    f.cyl(-2.42, 1.08, -1.79, 0.165, 0.165, 0.05, '#dfe6ea', { rx: PI / 2, n: 24 });
    W.fan = quiet(part(f));
    W.g.add(W.fan);
  }
  W.g.add(quiet(b.build({})));
  W.out = outside(0, zb);
  W.g.add(W.out);
  const gl = glass(1.3, 1.12);
  put(gl, -1.0, 1.54, zb - 0.03);
  W.g.add(gl);
  W.curt = [];
  for (const [x, w0] of [
    [-1.6, 0.46],
    [-0.4, 0.46],
  ]) {
    const c = curtain(w0, 1.32, '#ff8a5c', '#ffd98a');
    put(c, x, 2.2, zb + 0.135);
    W.g.add(c);
    W.curt.push(c);
  }
  {
    const r = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 1.8, 8).rotateZ(PI / 2), toon({ color: '#a8693f' }));
    put(r, -1.0, 2.22, zb + 0.135);
    W.g.add(r);
  }
  const dr = curtain(0.86, 1.9, '#6f9fd8', '#fff0cf', { sw: 0.5 });
  put(dr, -w + 0.06, 1.95, -1.02, PI / 2);
  W.g.add(dr);
  W.drape = dr;
  // furniture that can be moved about: the table, two chairs and Lola's chair
  {
    const t = new Block(4);
    t.box(0, 0.55, 0, 1.22, 0.05, 0.66, '#b9774a', { r: 0.02 });
    t.box(0, 0.48, 0, 1.06, 0.07, 0.52, '#9a5f3a');
    for (const x of [-0.52, 0.52]) for (const z of [-0.24, 0.24]) t.box(x, 0, z, 0.06, 0.5, 0.06, '#9a5f3a');
    t.box(0, 0.602, 0, 0.62, 0.006, 0.4, '#fff0cf', { flat: true });
    t.box(0, 0.605, 0, 0.5, 0.005, 0.3, '#e4473a', { flat: true });
    t.box(0, 0.608, 0, 0.44, 0.005, 0.24, '#fff0cf', { flat: true });
    W.table = part(t);
    W.g.add(W.table);
  }
  const chair = (c, o = {}) => {
    const t = new Block(6),
      s = o.s ?? 1;
    t.box(0, 0.3 * s, 0, 0.4 * s, 0.045, 0.38 * s, c, { r: 0.015 });
    for (const x of [-1, 1])
      for (const z of [-1, 1]) t.box(x * 0.17 * s, 0, z * 0.16 * s, 0.045, 0.3 * s, 0.045, '#8a5436');
    for (const x of [-1, 1]) t.box(x * 0.17 * s, 0.34 * s, -0.17 * s, 0.045, 0.46 * s, 0.04, '#8a5436');
    for (const y of [0.5, 0.66]) t.box(0, y * s, -0.17 * s, 0.32 * s, 0.09, 0.025, c);
    return part(t);
  };
  W.chairs = [chair('#ffc93c'), chair('#2a9d8f')];
  for (const c of W.chairs) W.g.add(c);
  {
    const t = new Block(7);
    t.box(0, 0.3, 0.02, 0.58, 0.08, 0.5, '#c98a4c', { r: 0.03 });
    t.box(0, 0.36, 0.03, 0.5, 0.07, 0.44, '#8262b0', { r: 0.03 });
    t.box(0, 0.4, -0.24, 0.58, 0.62, 0.06, '#c98a4c', { r: 0.03, rx: -0.12 });
    t.box(0, 0.46, -0.2, 0.46, 0.46, 0.05, '#8262b0', { r: 0.025, rx: -0.12 });
    for (const s of [-1, 1]) {
      t.box(s * 0.29, 0.54, 0.0, 0.07, 0.05, 0.52, '#a86f3a', { r: 0.02 });
      t.box(s * 0.29, 0.04, 0.2, 0.05, 0.52, 0.05, '#a86f3a');
      t.box(s * 0.29, 0.04, -0.2, 0.05, 0.52, 0.05, '#a86f3a');
      t.tube(
        [
          [s * 0.29, 0.09, -0.4],
          [s * 0.29, 0.025, -0.15],
          [s * 0.29, 0.025, 0.15],
          [s * 0.29, 0.09, 0.4],
        ],
        0.022,
        '#a86f3a',
        { k: 6 },
      );
    }
    W.rocker = part(t);
    W.g.add(W.rocker);
  }
  // the lamp over the table, the television and the tangle of plugs
  {
    const t = new Block(8);
    t.wire([0, 2.7, -0.55], [0, 2.2, -0.55], 0, 0.008);
    t.cyl(0, 2.1, -0.55, 0.24, 0.05, 0.13, '#e4473a', { n: 26 });
    const g = new T.SphereGeometry(0.075, 14, 10);
    g.translate(0, 2.08, -0.55);
    t.glow(g, '#f4efe2', '#fff0c2', 0.5);
    W.lampG = part(t);
    W.g.add(W.lampG);
    W.lampAt = [X, 1.95, -0.5];
  }
  {
    const t = new Block(9);
    t.box(0, 0, 0, 0.62, 0.4, 0.07, '#23262f', { r: 0.02 });
    t.box(0, -0.02, 0, 0.2, 0.03, 0.16, '#23262f');
    W.tv = part(t);
    W.tvOn = new T.Mesh(new T.PlaneGeometry(0.55, 0.32), new T.MeshBasicMaterial({ color: '#8fd3ff' }));
    W.tvOn.position.set(0, 0.2, 0.038);
    W.tv.add(W.tvOn);
    put(W.tv, 0.36, 0.48, zb + 0.2);
    W.g.add(W.tv);
  }
  W.doorG = new T.Group();
  {
    const d = new Block(3);
    d.box(0.44, 0.01, 0, 0.88, 1.93, 0.05, '#9a5f3a');
    for (const k of [0.24, 0.7]) d.box(0.44, 1.93 * k - 0.28, 0.028, 0.6, 0.58, 0.02, '#7d4a2c', { flat: true });
    d.ball(0.79, 0.94, 0.05, 0.028, '#f0cd62');
    W.doorG.add(part(d));
    put(W.doorG, 1.06, 0, zb + 0.02);
  }
  W.g.add(W.doorG);
  W.doorT = W.doorK = 0;
  // a bare bulb by the kitchen that burns out one night
  {
    const t = new Block(44);
    t.wire([1.62, 2.7, -0.72], [1.62, 2.24, -0.72], 0, 0.008);
    t.cyl(1.62, 2.18, -0.72, 0.026, 0.022, 0.07, '#3b3f4a', { n: 14 });
    W.g.add(part(t));
    W.cfl = build('bumbilya');
    W.cfl.rotation.x = PI;
    W.cfl.position.set(1.62, 2.2, -0.72);
    W.g.add(W.cfl);
    W.cflM = new T.MeshBasicMaterial({ color: '#fff6cf', toneMapped: false });
    W.cflM0 = W.cfl.children[0].material;
    W.ilawan = (v) => {
      W.cfl.children[0].material = v ? W.cflM : W.cflM0;
    };
  }
  W.update = (dt, t) => {
    W.doorK = damp(W.doorK, W.doorT, 5, dt);
    W.doorG.rotation.y = W.doorK * 1.75;
    W.lampG.rotation.z = 0;
    if (W.tvOn.visible)
      W.tvOn.material.color.setHSL(
        0.55 + 0.08 * S(t * 1.7) + 0.06 * S(t * 4.1),
        0.75,
        0.66 + 0.1 * S(t * 7.3) * S(t * 2.1),
      );
  };
  W.reset = () => {
    W.doorT = W.doorK = 0;
    put(W.table, 0, 0, -0.35);
    W.table.visible = true;
    W.chairs.forEach((c) => (c.visible = true));
    W.rocker.visible = true;
    put(W.chairs[0], -0.95, 0, -0.75, 0.9);
    put(W.chairs[1], 0.98, 0, -0.8, -0.9);
    put(W.rocker, -1.75, 0, -0.95, 0.75);
    W.tv.visible = true;
    W.tvOn.visible = false;
    W.cfl.visible = true;
    W.ilawan(true);
    W.curt.forEach((c) => (c.visible = true));
  };
  W.reset();
  return W;
}
