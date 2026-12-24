// Classmates, parents and neighbors in the background. Each is one small, simple figure that sways a little.
import * as T from 'three';
import { smooth, lerp } from './mat.js';
import { Block, rng } from './kit.js';
import { at, limb, turned, headPoint } from './geo.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  UP = V(0, 1, 0);
const SK = ['#cf9970', '#b67c50', '#a86d44', '#c58a5f', '#d9a67c'],
  TP = ['#2e6fd0', '#ffc93c', '#3fbf7a', '#e8577e', '#f4f1e8', '#8262b0', '#f2793a', '#5fb7e8', '#2a9d8f', '#e4473a'],
  BT = ['#35609f', '#3a3f58', '#c8a468', '#2f8f6b', '#5c4d3f', '#33384f'],
  HR = ['#231a1b', '#2b1d18', '#1d1a22'];
const HEAD = { w: 1, h: 0.96, d: 0.95, jaw: 0.06, cheek: 0.08, chin: 0.01 };
const between = (a, b, r1, r2) => {
  const d = b.clone().sub(a),
    L = d.length(),
    g = limb(r1, r2, L, 10);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize()));
  g.translate(a.x, a.y, a.z);
  return g;
};
export function doll(o = {}) {
  // pose: stand, cover, chair, sit, duck
  const r = rng((o.seed ?? 1) * 97 + 5),
    A = !!o.adult,
    pk = (l) => l[Math.floor(r() * l.length)],
    b = new Block(o.seed ?? 1),
    P = o.pose ?? 'stand';
  const D = A
    ? { ph: 0.69, tl: 0.45, sw: 0.155, hr: 0.212, ar: 0.045, lr: 0.058 }
    : { ph: 0.45, tl: 0.3, sw: 0.112, hr: 0.244, ar: 0.038, lr: 0.047 };
  const skin = o.skin ?? pk(SK),
    top = o.top ?? pk(TP),
    bot = o.bottom ?? pk(BT),
    hc = o.hair ?? pk(HR),
    girl = o.girl ?? r() < 0.5,
    put = (g, c) => b.add(g, c, { flat: true, j: 0 }),
    shoe = pk(['#f4f1e8', '#3a3f58', '#e4473a', '#2b59c3']);
  const py = { stand: D.ph, cover: D.ph, chair: 0.4, sit: 0.11, duck: 0.2 }[P],
    pz = P === 'duck' ? -0.1 : 0,
    lean = { stand: 0.02, cover: 0.06, chair: 0.05, sit: 0.1, duck: 1.12 }[P];
  const up = (g) => at(g, 0, py, pz, lean, 0, 0),
    M = new T.Matrix4().makeRotationX(lean).setPosition(0, py, pz),
    w = (x, y, z) => V(x, y, z).applyMatrix4(M);
  put(
    up(
      turned(
        [
          [0, -0.2],
          [0.94, -0.17],
          [1.2, 0.07],
          [1.16, 0.4],
          [1.1, 0.66],
          [0.92, 0.84],
          [0.4, 1],
        ].map(([a, y]) => [a * D.sw, y * D.tl]),
        { sx: 1.05, sz: 0.88, seg: 16, smoothN: 14 },
      ),
    ),
    top,
  );
  {
    const g = new T.SphereGeometry(D.sw * 1.14, 14, 10);
    g.scale(1.05, 0.8, 0.9);
    g.translate(0, -D.tl * 0.06, 0);
    put(up(g), bot);
  }
  const hy = D.tl + D.hr * 0.88,
    nod = P === 'duck' ? -0.35 : P === 'sit' ? -0.08 : 0,
    H = (g) => {
      at(g, 0, 0, 0, nod, 0, 0);
      g.translate(0, hy, 0);
      return up(g);
    };
  {
    const g = new T.SphereGeometry(1, 24, 18),
      p = g.attributes.position,
      v = V(),
      q = V();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      headPoint(v, HEAD, q);
      p.setXYZ(i, q.x * D.hr, q.y * D.hr, q.z * D.hr);
    }
    g.computeVertexNormals();
    put(H(g), skin);
  }
  {
    const g = new T.SphereGeometry(1, 34, 24),
      p = g.attributes.position,
      v = V(),
      q = V(),
      long = girl ? 1 : 0;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const az = Math.atan2(v.x, v.z),
        el = Math.asin(Math.max(-1, Math.min(1, v.y))),
        a = Math.abs(az);
      headPoint(v, HEAD, q);
      const face = smooth(0.08, -0.08, el - (0.5 - 0.1 * a * a + 0.05 * C(az * 7))) * smooth(0.08, -0.08, a - 1.06);
      let k = lerp(1.07, 0.84, face);
      k = lerp(k, 0.9, smooth(-0.1 - long * 0.45, -0.34 - long * 0.5, el));
      p.setXYZ(i, q.x * D.hr * k, q.y * D.hr * k, q.z * D.hr * k);
    }
    g.computeVertexNormals();
    put(H(g), hc);
    if (girl)
      for (const s of r() < 0.5 ? [-1, 1] : [0]) {
        const t = new T.SphereGeometry(D.hr * 0.36, 12, 9);
        t.scale(0.8, 1.35, 0.8);
        t.translate(s * D.hr * 1.02, s ? -D.hr * 0.1 : -D.hr * 0.25, s ? -D.hr * 0.12 : -D.hr * 1.1);
        put(H(t), hc);
      }
  }
  for (const s of [-1, 1]) {
    const f = (az, el, k) => V(S(az) * C(el), S(el), C(az) * C(el)).multiplyScalar(D.hr * k);
    const e = new T.SphereGeometry(D.hr * 0.155, 12, 10);
    e.scale(0.84, 1.18, 0.34);
    e.rotateY(s * 0.34);
    const q = f(s * 0.35, -0.04, 0.975);
    e.translate(q.x, q.y * 0.96, q.z * 0.96);
    put(H(e), '#2c1a14');
    const h = new T.SphereGeometry(D.hr * 0.05, 7, 6),
      z = f(s * 0.35 - 0.055, 0.045, 1.015);
    h.translate(z.x, z.y, z.z * 0.985);
    put(H(h), '#ffffff');
    const bw = limb(D.hr * 0.02, D.hr * 0.016, D.hr * 0.2, 6);
    {
      const tilt = s * (o.mood === 'worried' ? -0.34 : -0.1);
      bw.translate(0, -D.hr * 0.1, 0);
      bw.rotateZ(PI / 2 + tilt);
    }
    const u = f(s * 0.35, 0.29, 0.99);
    bw.translate(u.x, u.y * 0.97, u.z * 0.965);
    put(H(bw), hc);
  }
  {
    const m = new T.TorusGeometry(D.hr * 0.12, D.hr * 0.018, 6, 12, PI * 0.8);
    m.rotateZ(PI + PI * 0.1);
    if (o.mood === 'worried') m.rotateZ(PI);
    m.rotateX(0.35);
    m.translate(0, -D.hr * (o.mood === 'worried' ? 0.52 : 0.4), D.hr * 0.865);
    put(H(m), '#7a352c');
  }
  const arm = (s, e, h) => {
    const a = w(s * D.sw * 1.02, D.tl * 0.8, 0);
    put(between(a, e, D.ar, D.ar * 0.9), skin);
    put(between(e, h, D.ar * 0.9, D.ar * 0.78), skin);
    const c = new T.SphereGeometry(D.ar * 1.22, 10, 8);
    c.translate(h.x, h.y, h.z);
    put(c, skin);
    const sl = a.clone().lerp(e, 0.48);
    put(between(a, sl, D.ar * 1.45, D.ar * 1.5), top);
  };
  const leg = (s, h, k, f) => {
    put(between(h, k, D.lr * 1.02, D.lr * 0.9), P === 'stand' && A ? bot : skin);
    put(between(k, f, D.lr * 0.88, D.lr * 0.66), A ? bot : skin);
    put(between(h, h.clone().lerp(k, A ? 1 : 0.62), D.lr * 1.42, D.lr * (A ? 1.2 : 1.46)), bot);
    const q = new T.SphereGeometry(0.5, 12, 9);
    q.scale(D.lr * 1.9, D.lr * 1.5, D.lr * 3.7);
    q.translate(f.x, Math.max(0.028, f.y), f.z + D.lr * 0.75);
    put(q, shoe);
  };
  const sw = D.sw,
    ph = D.ph,
    al = A ? 0.25 : 0.152;
  for (const s of [-1, 1]) {
    if (P === 'stand') {
      arm(s, V(s * (sw + 0.06), ph + D.tl * 0.8 - al, 0.01), V(s * (sw + 0.07), ph + D.tl * 0.8 - al * 1.95, 0.05));
      leg(s, V(s * sw * 0.55, ph * 0.96, 0), V(s * sw * 0.58, ph * 0.52, 0.015), V(s * sw * 0.6, 0.05, 0));
    } else if (P === 'cover') {
      const t = w(0, hy + D.hr * 0.98, -0.02);
      arm(s, V(s * (D.hr * 1.1), ph + D.tl * 0.95, 0.1), V(s * D.hr * 0.4, t.y, t.z));
      leg(s, V(s * sw * 0.55, ph * 0.96, 0), V(s * sw * 0.58, ph * 0.52, 0.015), V(s * sw * 0.6, 0.05, 0));
    } else if (P === 'chair') {
      arm(s, V(s * (sw + 0.05), py + D.tl * 0.42, 0.06), V(s * sw * 0.75, py + D.tl * 0.46, 0.24));
      leg(s, V(s * sw * 0.6, py - 0.01, 0.03), V(s * sw * 0.72, py, 0.235), V(s * sw * 0.72, 0.05, 0.25));
    } else if (P === 'sit') {
      arm(s, V(s * (sw + 0.07), py + D.tl * 0.4, 0.12), V(s * 0.045, py + 0.15, 0.29));
      leg(s, V(s * sw * 0.6, py, 0.04), V(s * sw * 0.8, py + 0.22, 0.22), V(s * sw * 0.8, 0.05, 0.33));
    } else {
      const t = w(0, hy + D.hr * 0.75, -D.hr * 0.55);
      arm(s, V(s * (D.hr * 0.98), t.y - 0.14, t.z - 0.1), V(s * D.hr * 0.34, t.y + 0.03, t.z));
      leg(s, V(s * sw * 0.62, py, pz + 0.02), V(s * sw * 0.95, 0.075, pz + 0.19), V(s * sw * 0.85, 0.05, pz - 0.1));
    }
  }
  const G = new T.Group(),
    m = b.build({});
  m.traverse((q) => {
    q.matrixAutoUpdate = true;
  });
  G.add(m);
  G.scale.setScalar(o.s ?? 1);
  return G;
}
export function crowd(list) {
  // [x, z, turn, options]
  const g = new T.Group();
  for (const [x, z, ry, o] of list) {
    const d = doll(o);
    d.position.set(x, o.y ?? 0, z);
    d.rotation.y = ry;
    d.userData.y = ry;
    g.add(d);
  }
  g.userData.move = (t, k = 1) =>
    g.children.forEach((d, i) => {
      d.rotation.z = 0.016 * k * S(t * (1.0 + 0.13 * (i % 5)) + i * 1.9);
      d.rotation.y = d.userData.y + 0.05 * S(t * 0.43 + i * 2.3);
      d.scale.y = d.scale.x * (1 + 0.007 * S(t * 2.2 + i * 1.3));
    });
  return g;
}
