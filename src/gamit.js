// Mga gamit sa barangay: ang ordinansa, ang talaan ng kita, plaslayt, kariton, laso, at ang mga gustong sumali sa komite.
// Each one stands on y = 0, unless a hand holds it; then its origin is where the hand is.
import * as T from 'three';
import { toon, lerp, smooth } from './mat.js';
import { Block, rng } from './kit.js';
import { rbox, turned, limb } from './geo.js';
import { canvasTex } from './cast.js';
import { M, G, part, pos, tube, plate } from './eco.js';
import { isahin } from './barangay.js';
import { doll } from './crowd.js';
import { drawIcon, kulay } from './bins.js';
import { build } from './items.js';
import { drawProy } from './proyekto.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos,
  two = { side: T.DoubleSide };
const sheet = (w, h, px, py, draw, o = {}) => {
  const m = new T.Mesh(new T.PlaneGeometry(w, h), toon({ map: canvasTex(px, py, draw), rim: 0.15, side: o.side }));
  m.receiveShadow = !o.linaw;
  return m;
}; // linaw: no shadow of the roof falls on it, so that it can be read
const text = (g, t, x, y, px, c, w, hand) => {
  g.fillStyle = c;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = (hand ? '700 ' : '400 ') + px + 'px ' + (hand ? '"Playpen Sans", sans-serif' : '"Bowlby One", sans-serif');
  g.fillText(t, x, y, w);
};
const card = (g, k, x, y, s) => {
  const u = kulay(k);
  g.fillStyle = u.c;
  g.beginPath();
  g.roundRect(x - s / 2, y - s / 2, s, s, s * 0.18);
  g.fill();
  drawIcon(g, k, x, y, s * 0.76, '#fffdf4', u.c);
};
const easel = (w, h, y, c = '#a8693f') => {
  const b = new Block(3);
  for (const s of [-1, 1])
    b.tube(
      [
        [s * (w * 0.36), y + h / 2 + 0.05, -0.02],
        [s * (w * 0.41), y - h / 2, 0.0],
        [s * (w * 0.46), 0, 0.07],
      ],
      0.017,
      c,
      { k: 7, n: 6 },
    );
  b.tube(
    [
      [0, y + h / 2 + 0.05, -0.03],
      [0, y - h / 2, -0.2],
      [0, 0, -0.38],
    ],
    0.016,
    c,
    { k: 7, n: 6 },
  );
  b.box(0, y - h / 2 - 0.045, 0.02, w * 0.94, 0.04, 0.09, c);
  return part(b);
};

// ---- people at the first meeting. Each is a small, simple figure with one thing that tells who it is
const dagdag = (g, o) => {
    const h = new T.Group();
    h.position.set(0, 1.326, 0.012);
    o(h);
    g.add(h);
    return g;
  },
  HR = 0.212;
const tao = (o, f) => {
  const g = new T.Group();
  g.add(doll({ adult: true, ...o }));
  if (f) dagdag(g, (h) => f(h, g));
  return g;
};

export const GAMIT = {
  // the new ordinance, on a stand
  ordinansa() {
    const g = new T.Group();
    g.add(easel(1.02, 0.78, 1.14));
    g.add(pos(M(rbox(1.08, 0.84, 0.026, 0.012), '#2456b8'), 0, 1.14, 0.012));
    g.add(
      pos(
        sheet(1.0, 0.76, 800, 608, (c, w, h) => {
          c.fillStyle = '#fffdf4';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#2456b8';
          c.fillRect(0, 0, w, 178);
          text(c, 'ORDINANSA', w / 2, 96, 112, '#fffdf4', w - 60);
          text(c, 'Ihiwalay ang basura', w / 2, 252, 66, '#22262f', w - 70, true);
          ['b', 'r', 't', 's'].forEach((k, i) => card(c, k, 121 + i * 186, 438, 158));
        }),
        0,
        1.14,
        0.028,
      ),
    );
    return g;
  },
  // the pickup schedule that is handed out from house to house
  iskedyul() {
    const g = new T.Group();
    g.add(M(rbox(0.36, 0.46, 0.008, 0.003), '#fffdf4'));
    g.add(
      pos(
        sheet(0.35, 0.45, 420, 540, (c, w, h) => {
          c.fillStyle = '#fffdf4';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#1d7a37';
          c.fillRect(0, 0, w, 122);
          text(c, 'HAKOT', w / 2, 66, 84, '#fffdf4', w - 40);
          [
            ['b', 'Lunes'],
            ['r', 'Huwebes'],
          ].forEach(([k, t], i) => {
            card(c, k, 96, 232 + i * 196, 136);
            text(c, t, 288, 236 + i * 196, 62, '#22262f', 236, true);
          });
          card(c, 'may', 156, 484, 78);
        }),
        0,
        0,
        0.0046,
      ),
    );
    return g;
  },
  // what came in and what went out, for everyone to see
  talaan() {
    const g = new T.Group();
    g.add(easel(1.12, 0.86, 1.16));
    g.add(pos(M(rbox(1.18, 0.92, 0.03, 0.012), '#a8693f'), 0, 1.16, 0.012));
    g.add(
      pos(
        sheet(1.08, 0.82, 864, 656, (c, w, h) => {
          c.fillStyle = '#2f5f4c';
          c.fillRect(0, 0, w, h);
          const r = rng(3);
          for (let i = 0; i < 18; i++) {
            c.strokeStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`;
            c.lineWidth = 14 + r() * 40;
            c.beginPath();
            c.moveTo(r() * w, r() * h);
            c.lineTo(r() * w, r() * h);
            c.stroke();
          }
          text(c, 'KITA NG MRF', w / 2, 82, 84, '#ffe27a', w - 60);
          c.strokeStyle = '#fdfdf4';
          c.lineWidth = 6;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(60, 148);
          c.lineTo(w - 60, 146);
          c.stroke();
          [
            ['Pasok', 'P1,300', '#8fe08a'],
            ['Labas', 'P800', '#ff9f8f'],
            ['Natira', 'P500', '#fdfdf4'],
          ].forEach(([a, n, k], i) => {
            c.font = '700 88px "Playpen Sans", sans-serif';
            c.fillStyle = k;
            c.textBaseline = 'middle';
            c.textAlign = 'left';
            c.fillText(a, 76, 238 + i * 150, 330);
            c.textAlign = 'right';
            c.fillText(n, w - 76, 238 + i * 150, 390);
            if (i === 1) {
              c.beginPath();
              c.moveTo(440, 460);
              c.lineTo(w - 70, 458);
              c.stroke();
            }
          });
        }),
        0,
        1.16,
        0.03,
      ),
    );
    return g;
  },
  // a flashlight; it points along z
  plaslayt() {
    const g = new T.Group(),
      k = '#e23d28';
    g.add(pos(M(new T.CylinderGeometry(0.022, 0.022, 0.15, 18).rotateX(PI / 2), k), 0, 0, 0));
    g.add(pos(M(new T.CylinderGeometry(0.042, 0.024, 0.055, 22).rotateX(PI / 2), '#2b3342'), 0, 0, 0.098));
    g.add(pos(M(new T.CylinderGeometry(0.024, 0.024, 0.02, 18).rotateX(PI / 2), '#2b3342'), 0, 0, -0.08));
    g.add(pos(M(rbox(0.014, 0.01, 0.03, 0.004), '#fffaf0'), 0, 0.023, 0.01));
    const l = new T.Mesh(
      new T.CircleGeometry(0.037, 24),
      new T.MeshBasicMaterial({ color: '#8f98a3', toneMapped: false }),
    );
    l.position.z = 0.127;
    g.add(l);
    g.userData.lit = (v) => l.material.color.set(v ? '#fff4c8' : '#8f98a3');
    return g;
  },
  // milk tea: one cup to hold, and what sixty of them leave behind
  milktea() {
    const g = new T.Group();
    g.add(
      pos(
        M(
          turned(
            [
              [0, 0.002],
              [0.031, 0.002],
              [0.035, 0.01],
              [0.046, 0.128],
            ],
            { seg: 22 },
          ),
          toon({ color: '#eaf4f8', transparent: true, opacity: 0.45, rim: 2.2, side: T.DoubleSide }),
        ),
        0,
        -0.06,
        0,
      ),
    );
    g.add(
      pos(
        M(
          turned(
            [
              [0, 0.004],
              [0.029, 0.005],
              [0.042, 0.108],
              [0, 0.109],
            ],
            { seg: 20 },
          ),
          '#c99a6b',
        ),
        0,
        -0.06,
        0,
      ),
    );
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        q = 0.026 * Math.sqrt((i + 0.6) / 9);
      g.add(
        pos(
          M(new T.SphereGeometry(0.0075, 8, 6), '#2a1a14'),
          C(a) * 0.032,
          -0.048 + (i % 2) * 0.012,
          S(a) * 0.032 + q * 0.1,
        ),
      );
    }
    g.add(pos(M(new T.CylinderGeometry(0.048, 0.048, 0.01, 24), '#e8577e'), 0, 0.07, 0));
    g.add(pos(M(new T.CylinderGeometry(0.0065, 0.0065, 0.17, 10), '#8262b0'), 0.01, 0.08, 0, 0, 0, -0.12));
    return isahin(g, 1.2);
  },
  basos() {
    const g = new T.Group(),
      r = rng(12),
      cup = new T.CylinderGeometry(0.046, 0.033, 0.128, 14, 1, true),
      lid = new T.CylinderGeometry(0.048, 0.048, 0.01, 16),
      st = new T.CylinderGeometry(0.0065, 0.0065, 0.17, 6),
      mc = [toon({ color: '#eef3f0', ...two }), toon({ color: '#dfe9ec', ...two }), toon({ color: '#f3e4d2', ...two })],
      ml = ['#e8577e', '#8262b0', '#2a9d8f'].map((c) => toon({ color: c }));
    for (let i = 0; i < 60; i++) {
      const a = i * 2.399,
        u = Math.sqrt((i + 0.5) / 60),
        q = 0.62 * u,
        y = 0.05 + 0.24 * Math.max(0, 1 - u * 1.35) * r(),
        c = new T.Group();
      c.add(new T.Mesh(cup, mc[i % 3]));
      if (i % 5) c.add(pos(new T.Mesh(lid, ml[i % 3]), 0, 0.068, 0));
      if (i % 3) c.add(pos(new T.Mesh(st, ml[(i + 1) % 3]), 0.01, 0.085, 0, 0, 0, -0.12));
      pos(
        c,
        C(a) * q,
        y,
        S(a) * q * 0.62,
        i % 4 ? PI / 2 - 0.1 * r() : 0.12 * r(),
        r() * 6,
        r() * 6.28 * (i % 4 ? 1 : 0.04),
      );
      g.add(c);
    }
    return isahin(g, 1.0);
  },
  // what drips from a bag of mixed waste
  tagas() {
    const g = new T.Group();
    for (const [x, z, k, c, y] of [
      [0, 0, 1, '#8a5a24', 0],
      [0.02, 0.02, 0.8, '#6d4318', 0.004],
      [-0.5, 0.12, 0.38, '#8a5a24', 0.001],
      [0.46, 0.06, 0.44, '#8a5a24', 0.002],
      [0.2, 0.3, 0.26, '#6d4318', 0.005],
      [-0.24, 0.26, 0.2, '#6d4318', 0.005],
    ]) {
      const s = new T.Shape();
      for (let i = 0; i <= 44; i++) {
        const a = (i / 44) * PI * 2,
          q = 0.42 * k * (1 + 0.16 * S(a * 3 + x * 9) + 0.09 * S(a * 5 + 2));
        s[i ? 'lineTo' : 'moveTo'](C(a) * q, S(a) * q * 0.62);
      }
      const m = new T.Mesh(new T.ShapeGeometry(s, 8).rotateX(-PI / 2), toon({ color: c, rim: 0 }));
      m.receiveShadow = true;
      g.add(pos(m, x, y, z));
    }
    return g;
  },
  // the cash box of the MRF, with its lid open
  kaha() {
    const g = new T.Group(),
      b = new Block(4);
    b.box(0, 0, 0, 0.3, 0.13, 0.2, '#2a9d8f', { r: 0.012 });
    b.box(0, 0.128, 0, 0.27, 0.006, 0.17, '#1c5f57', { flat: true });
    b.box(0, 0.132, -0.115, 0.3, 0.17, 0.018, '#238577', { rx: -0.25 });
    for (let i = 0; i < 6; i++)
      b.box(
        -0.06 + 0.012 * S(i * 3),
        0.134 + i * 0.006,
        0.005 * C(i * 2),
        0.12,
        0.005,
        0.06,
        i % 2 ? '#a8d6a0' : '#d9b6d8',
        { flat: true, ry: 0.1 * S(i * 4) },
      );
    for (let i = 0; i < 11; i++)
      b.cyl(
        0.075 + 0.03 * C(i * 2.4),
        0.134 + 0.007 * (i % 4),
        0.025 * S(i * 2.4),
        0.017,
        0.017,
        0.006,
        i % 3 ? '#d7dde4' : '#f0c33c',
        { n: 14 },
      );
    g.add(part(b));
    g.add(pos(plate('KITA', 0.18, 0.068, { bg: '#fffdf4', fg: '#1d7a37', s: 0.78, px: 256 }), 0, 0.066, 0.1012));
    return g;
  },
  // a pushcart for sorted waste, from the municipal office
  kariton() {
    const g = new T.Group(),
      b = new Block(5),
      c = '#2f9e5b';
    b.box(0, 0.3, 0, 0.98, 0.05, 0.6, '#6b7280');
    for (const s of [-1, 1]) {
      b.box(0, 0.35, s * 0.285, 0.96, 0.38, 0.03, c);
      b.box(s * 0.47, 0.35, 0, 0.03, 0.38, 0.58, c);
      b.box(0, 0.73, s * 0.285, 1.0, 0.035, 0.05, '#1f7a43', { flat: true });
      b.tube(
        [
          [0.44, 0.4, s * 0.24],
          [0.72, 0.62, s * 0.24],
          [0.92, 0.78, s * 0.22],
        ],
        0.018,
        '#3a3f4a',
        { k: 7, n: 8 },
      );
      b.box(0.4, 0, s * 0.22, 0.045, 0.32, 0.045, '#3a3f4a');
    }
    b.tube(
      [
        [0.92, 0.78, -0.22],
        [0.945, 0.795, 0],
        [0.92, 0.78, 0.22],
      ],
      0.02,
      '#e23d28',
      { k: 8, n: 8 },
    );
    b.box(0, 0.36, 0, 0.03, 0.36, 0.56, '#1f7a43', { flat: true });
    for (const s of [-1, 1]) {
      b.cyl(-0.2, 0.215, s * 0.335 - 0.025, 0.205, 0.205, 0.05, '#23262f', { rx: PI / 2, n: 26 });
      b.cyl(-0.2, 0.215, s * 0.335 - 0.03, 0.13, 0.13, 0.06, '#d7dde4', { rx: PI / 2, n: 20 });
    }
    g.add(part(b));
    g.add(pos(plate('MRF', 0.44, 0.22, { bg: '#fffdf4', fg: '#1d7a37', s: 0.78, px: 256 }), 0, 0.54, 0.3012));
    return g;
  },
  // the ribbon across the new MRF. gupit(k) cuts it: 0 whole, 1 both halves on the ground
  laso() {
    const g = new T.Group(),
      u = g.userData,
      b = new Block(6);
    for (const s of [-1, 1]) {
      b.cyl(s * 1.12, 0, 0, 0.13, 0.12, 0.05, '#f0c33c', { n: 20 });
      b.cyl(s * 1.12, 0, 0, 0.026, 0.026, 0.98, '#f0c33c', { n: 12 });
      b.ball(s * 1.12, 1.0, 0, 0.045, '#e4473a');
    }
    g.add(part(b));
    const m = toon({ color: '#e23d28', rim: 1.4, side: T.DoubleSide }),
      H = [];
    for (const s of [-1, 1]) {
      const q = new T.PlaneGeometry(1.12, 0.1, 26, 1);
      q.translate(-s * 0.56, 0, 0);
      const p = q.attributes.position,
        x0 = Float32Array.from({ length: p.count }, (_, i) => p.getX(i)),
        y0 = Float32Array.from({ length: p.count }, (_, i) => p.getY(i));
      const o = new T.Mesh(q, m);
      o.castShadow = true;
      pos(o, s * 1.12, 0.92, 0);
      g.add(o);
      H.push([q, x0, y0, s]);
    }
    const bow = new T.Group();
    for (const s of [-1, 1]) {
      const l = M(new T.TorusGeometry(0.085, 0.03, 8, 22), '#e23d28');
      l.scale.set(1.25, 0.8, 0.7);
      pos(l, s * 0.1, 0.015, 0.02, 0, 0, s * 0.25);
      l.scale.set(1.2, 0.78, 0.7);
      const t = M(new T.PlaneGeometry(0.06, 0.24, 1, 6), m);
      pos(t, s * 0.055, -0.14, 0.02, 0, 0, s * 0.28);
      bow.add(l, t);
    }
    bow.add(pos(M(new T.SphereGeometry(0.045, 14, 10), '#b8321f'), 0, 0.01, 0.045));
    bow.position.set(0, 0.92, 0);
    g.add(bow);
    u.gupit = (k) => {
      bow.position.y = lerp(0.88, 0.06, smooth(0, 0.8, k));
      bow.rotation.z = 1.1 * k;
      for (const [q, x0, y0, s] of H) {
        const p = q.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const v = Math.abs(x0[i]) / 1.12,
            a = k * 1.45 * smooth(0, 0.35, v),
            sag = 0.05 * S(v * PI) * (1 - k) + 0.05 * v * (1 - k);
          p.setXYZ(i, -s * Math.abs(x0[i]) * C(a), y0[i] - sag - Math.abs(x0[i]) * S(a) * 0.78, 0.03 * S(v * 9) * k);
        }
        p.needsUpdate = true;
        q.computeVertexNormals();
      }
    };
    u.gupit(0);
    return g;
  },
  gunting() {
    const g = new T.Group();
    for (const s of [-1, 1]) {
      const h = new T.Group();
      h.add(pos(M(rbox(0.018, 0.17, 0.006, 0.002), '#d7dde4'), 0, 0.085, s * 0.004));
      h.add(pos(M(new T.TorusGeometry(0.026, 0.008, 8, 20), '#e23d28'), -s * 0.012, -0.05, 0));
      h.rotation.z = s * 0.2;
      g.add(h);
    }
    g.add(M(new T.SphereGeometry(0.009, 10, 8), '#5b6470'));
    g.rotation.order = 'YXZ';
    return g;
  },
  // a check mark over the head of someone who was picked
  tsek() {
    const g = new T.Group();
    g.add(M(new T.CylinderGeometry(0.115, 0.115, 0.026, 32).rotateX(PI / 2), '#1f9c5c'));
    g.add(pos(M(new T.TorusGeometry(0.115, 0.016, 8, 36), '#fffdf4'), 0, 0, 0));
    const k = toon({ color: '#fffdf4', rim: 0.2 }),
      a = M(rbox(0.03, 0.08, 0.016, 0.007), k),
      b = M(rbox(0.03, 0.14, 0.016, 0.007), k);
    g.add(pos(a, -0.04, -0.014, 0.02, 0, 0, 0.78), pos(b, 0.018, 0.006, 0.02, 0, 0, -0.62));
    g.userData.tick = (dt, t) => {
      g.rotation.y = 0.35 * S(t * 2.2);
    };
    return g;
  },
  // a microphone on a stand, and the waves that come out of the horns
  mikropono() {
    const b = new Block(7);
    b.cyl(0, 0, 0, 0.15, 0.14, 0.03, '#2b3342', { n: 24 });
    b.cyl(0, 0.03, 0, 0.013, 0.013, 1.18, '#8f98a3', { n: 10 });
    b.tube(
      [
        [0, 1.2, 0],
        [0, 1.24, 0.01],
        [0, 1.28, 0.05],
      ],
      0.016,
      '#2b3342',
      { k: 8, n: 6 },
    );
    const g = part(b);
    g.add(pos(M(limb(0.019, 0.027, 0.13, 14), '#2b3342'), 0, 1.26, 0.04, -0.75));
    g.add(pos(M(new T.SphereGeometry(0.042, 18, 14), '#c9d1d8'), 0, 1.372, -0.066));
    return g;
  },
  alon() {
    const g = new T.Group(),
      l = [];
    for (let i = 0; i < 3; i++) {
      const m = new T.Mesh(
        new T.TorusGeometry(1, 0.03, 6, 30, 1.5),
        new T.MeshBasicMaterial({
          color: '#fff6cf',
          transparent: true,
          opacity: 0,
          depthWrite: false,
          toneMapped: false,
        }),
      );
      m.rotation.z = -0.75;
      m.renderOrder = 6;
      g.add(m);
      l.push(m);
    }
    g.userData.tick = (dt, t) =>
      l.forEach((m, i) => {
        const u = (t * 0.9 + i / 3) % 1;
        m.scale.setScalar(0.18 + 0.62 * u);
        m.material.opacity = 0.95 * S(u * PI);
      });
    return g;
  },
  // those who came to the first meeting
  p_sk: () =>
    tao({ seed: 14, girl: false, top: '#3fbf7a', bottom: '#33384f', skin: '#b67c50', hair: '#1d1a22' }, (h, g) => {
      for (let i = 0; i < 7; i++) {
        const a = -1.1 + i * 0.37;
        h.add(
          pos(
            M(new T.SphereGeometry(0.052, 10, 8), '#1d1a22'),
            S(a) * 0.15,
            0.185 + 0.03 * C(a * 2),
            C(a) * 0.1 - 0.02,
          ),
        );
      }
      g.add(
        pos(
          sheet(0.15, 0.11, 128, 94, (c, w, H) => {
            c.fillStyle = '#3fbf7a';
            c.fillRect(0, 0, w, H);
            text(c, 'SK', w / 2, H / 2 + 4, 76, '#fffdf4', w - 8);
          }),
          0,
          0.965,
          0.172,
          -0.1,
        ),
      );
    }),
  p_tindera: () =>
    tao({ seed: 31, girl: true, top: '#e8577e', bottom: '#5b4636', skin: '#c58a5f', hair: '#2b1d18' }, (h, g) => {
      const c = M(new T.SphereGeometry(HR * 1.16, 26, 14, 0, PI * 2, 0, PI * 0.46), '#f2b632');
      c.scale.set(1, 0.98, 1);
      h.add(pos(c, 0, 0.022, -0.01, -0.16));
      for (let i = 0; i < 11; i++) {
        const a = -1.3 + (i % 6) * 0.52 + (i > 5 ? 0.26 : 0),
          e = i > 5 ? 0.92 : 0.52,
          r = HR * 1.17;
        h.add(
          pos(
            M(new T.SphereGeometry(0.014, 8, 6), '#c4461f'),
            S(a) * C(e) * r,
            0.024 + S(e) * r * 0.99,
            C(a) * C(e) * r + 0.0,
          ),
        );
      }
      for (const s of [-1, 1])
        h.add(pos(M(new T.ConeGeometry(0.035, 0.1, 8), '#d99a1f'), s * 0.04 + 0.02, 0.06, -HR * 1.16, 1.3, 0, s * 0.7));
      const a = new T.CylinderGeometry(0.182, 0.205, 0.44, 22, 1, true, -1.0, 2.0);
      a.scale(1, 1, 0.92);
      g.add(pos(M(a, '#fff4e6', two), 0, 0.8, 0));
      g.add(pos(M(rbox(0.13, 0.08, 0.012, 0.005), '#f3d9b8'), 0, 0.76, 0.188));
    }),
  p_artista: () =>
    tao({ seed: 35, girl: true, top: '#2b2f3a', bottom: '#2b2f3a', skin: '#e0b08a', hair: '#7f4c33' }, (h, g) => {
      for (const s of [-1, 1]) {
        const l = M(new T.SphereGeometry(0.068, 18, 12), '#15171d', { rim: 2.4 });
        l.scale.set(1.05, 0.82, 0.3);
        h.add(pos(l, s * 0.076, -0.008, HR * 0.925, 0, s * 0.3));
      }
      h.add(pos(M(rbox(0.05, 0.012, 0.012, 0.005), '#15171d'), 0, 0.004, HR * 0.985));
      const b = M(new T.SphereGeometry(0.15, 18, 12), '#7f4c33');
      b.scale.set(1.25, 1.5, 0.62);
      h.add(pos(b, 0, -0.16, -0.105));
      const f = M(new T.TorusGeometry(0.1, 0.036, 10, 24).rotateX(PI / 2), '#f0559a');
      f.scale.set(1.15, 1, 0.95);
      g.add(pos(f, 0, 1.105, 0.005, 0.12));
      const st = (x, y, s) => {
          const q = new T.Shape();
          for (let i = 0; i < 8; i++) {
            const a = (i * PI) / 4,
              r = i % 2 ? 0.3 : 1;
            q[i ? 'lineTo' : 'moveTo'](S(a) * r, C(a) * r);
          }
          q.closePath();
          const m = new T.Mesh(
            new T.ShapeGeometry(q),
            new T.MeshBasicMaterial({ color: '#fff3b0', toneMapped: false, side: T.DoubleSide }),
          );
          m.userData.s = s;
          return pos(m, x, y, 0.1, 0, 0, 0, s);
        },
        l = [st(0.3, 0.2, 0.055), st(-0.31, 0.05, 0.042), st(0.27, -0.16, 0.034)];
      h.add(...l);
      g.userData.tick = (dt, t) =>
        l.forEach((m, i) => m.scale.setScalar(m.userData.s * (0.55 + 0.45 * S(t * 4 + i * 2))));
    }),
  p_junkshop: () =>
    tao({ seed: 32, girl: false, top: '#71804f', bottom: '#5c4d3f', skin: '#a86d44', hair: '#4f4a4e' }, (h) => {
      const c = M(new T.SphereGeometry(HR * 1.14, 24, 12, 0, PI * 2, 0, PI * 0.42), '#d9402f');
      h.add(pos(c, 0, 0.04, -0.006, -0.08));
      const b = M(new T.CylinderGeometry(0.135, 0.135, 0.018, 24, 1, false, -PI / 2, PI), '#a52a1c');
      b.scale.set(1.05, 1, 1.0);
      h.add(pos(b, 0, 0.1, HR * 0.86, 0.16));
      for (const s of [-1, 1]) {
        const m = M(limb(0.018, 0.007, 0.062, 10), '#5b5459');
        h.add(pos(m, s * 0.004, -0.066, HR * 0.985, 0, 0, -s * (PI / 2 + 0.28)));
      }
    }),
  p_pinsan: () =>
    tao({ seed: 36, girl: false, top: '#8262b0', bottom: '#33384f', skin: '#b67c50', hair: '#231a1b' }, (h, g) => {
      const b = M(new T.TorusGeometry(HR * 1.05, 0.02, 8, 34).rotateX(PI / 2), '#3fa0e0');
      b.scale.set(1, 1.3, 0.97);
      h.add(pos(b, 0, 0.098, -0.004, -0.1));
      const s = M(new T.CylinderGeometry(0.186, 0.19, 0.055, 26, 1, true), '#f4d35e', two);
      s.scale.set(1.04, 1, 0.9);
      g.add(pos(s, 0, 0.9, 0.002));
    }),

  // ---- the waste study, and the plan that is made from it
  // a blue tarp with five small piles, one for each kind in the WACS guidelines
  lona() {
    const g = new T.Group(),
      q = new T.PlaneGeometry(3.1, 1.02, 48, 16).rotateX(-PI / 2),
      p = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      p.setY(
        i,
        0.012 + 0.006 * S(x * 7 + z * 5) + 0.004 * S(z * 17 - x * 3) + 0.01 * Math.max(0, Math.abs(z) - 0.44) * 12,
      );
    }
    q.computeVertexNormals();
    g.add(M(q, '#3f86d8', { ...two, rim: 0.3 }));
    const L = {
      b: [
        ['saging', 0, 0.01, 0.04, 0, 0.5],
        ['gulay', -0.15, 0.012, 0.13, 0, 1.2],
        ['dahon', 0.15, 0.012, 0.13, 0, 2.0],
        ['mais', 0.12, 0.035, -0.11, 0, 0.6, PI / 2],
        ['bunot', -0.12, 0, -0.12, 0, 0.8],
        ['itlog', 0.02, 0.01, 0.22, 0, 0.3],
      ],
      r: [
        ['karton', -0.02, 0, -0.1, 0, 0.35],
        ['bote', -0.18, 0.045, 0.12, PI / 2, 0, 0.7],
        ['lata', 0.15, 0, 0.06, 0, 0.4],
        ['garapon', 0.01, 0, 0.15, 0, 0.9],
        ['soda', -0.1, 0.034, 0.25, PI / 2, 0, -1.1],
      ],
      may: [
        ['tetra', -0.1, 0, -0.04, 0, 0.3],
        ['sachet', 0.08, 0.02, 0.1, -1.3, 0, 0.3],
        ['tsitsirya', 0.1, 0.022, -0.12, -1.15, 0, -0.5],
        ['basahan', -0.1, 0.01, 0.17, 0, 0.6],
        ['kendi', 0.16, 0.012, 0.22, -1.4, 0, 1.0],
      ],
      t: [
        ['diaper', -0.09, 0.01, 0.05, 0, 0.5],
        ['supot', 0.1, 0.01, -0.05, 0, 0.3],
        ['tasa', 0.06, 0.004, 0.17, 0, 0.4],
      ],
      s: [
        ['pintura', -0.08, 0, -0.06, 0, 0.5],
        ['cellphone', 0.09, 0.014, 0.11, -1.45, 0, 0.4],
        ['baterya', -0.09, 0.022, 0.18, PI / 2, 0, 0.8],
        ['bumbilya', 0.12, 0.03, -0.08, 0, 0.3, 1.3],
      ],
    };
    ['b', 'r', 'may', 't', 's'].forEach((k, i) => {
      const o = new T.Group(),
        x = -1.2 + i * 0.6;
      for (const [id, a, y, z, rx, ry, rz] of L[k]) o.add(pos(build(id), a, y, z, rx, ry, rz ?? 0, 1.18));
      pos(o, x, 0.012, -0.08);
      g.add(o);
    });
    const f = isahin(g, 1.0);
    ['b', 'r', 'may', 't', 's'].forEach((k, i) => {
      const t = sheet(
        0.2,
        0.2,
        160,
        160,
        (c, w) => {
          const u = kulay(k);
          c.fillStyle = u.c;
          c.fillRect(0, 0, w, w);
          drawIcon(c, k, w / 2, w / 2, w * 0.76, '#fffdf4', u.c);
        },
        two,
      );
      f.add(pos(t, -1.2 + i * 0.6, 0.105, 0.35, -0.3));
    });
    return f;
  },
  // what the study found: how much of each kind there is
  wacs() {
    const g = new T.Group();
    g.add(easel(1.22, 0.98, 1.2));
    g.add(pos(M(rbox(1.3, 1.04, 0.03, 0.012), '#1d7a37'), 0, 1.2, 0.012));
    g.add(
      pos(
        sheet(
          1.22,
          0.96,
          976,
          768,
          (c, w, h) => {
            c.fillStyle = '#fffdf4';
            c.fillRect(0, 0, w, h);
            c.fillStyle = '#1d7a37';
            c.fillRect(0, 0, w, 168);
            text(c, 'WACS', w / 2, 66, 108, '#ffe27a', w - 60);
            text(c, 'Waste Analysis and Characterization Study', w / 2, 138, 38, '#fffdf4', w - 50, true);
            c.fillStyle = '#e9efe4';
            c.beginPath();
            c.roundRect(14, 410, w - 28, 228, 24);
            c.fill();
            [
              ['b', 42],
              ['r', 22],
              ['may', 23],
              ['wala', 6],
              ['s', 7],
            ].forEach(([k, n], i) => {
              const y = 234 + i * 116,
                u = kulay(k);
              c.fillStyle = u.c;
              c.beginPath();
              c.roundRect(34, y - 43, 86, 86, 18);
              c.fill();
              drawIcon(c, k, 77, y, 66, '#fffdf4', u.c);
              c.textAlign = 'left';
              c.textBaseline = 'middle';
              c.fillStyle = '#22262f';
              c.font = '700 46px "Playpen Sans", sans-serif';
              c.fillText(u.name, 142, y + 2, 400);
              const x = 560,
                l = n * 5.6;
              c.fillStyle = u.c;
              c.beginPath();
              c.roundRect(x, y - 30, l, 60, 12);
              c.fill();
              c.fillStyle = '#22262f';
              c.font = '400 50px "Bowlby One", sans-serif';
              c.fillText(n + '%', x + l + 14, y + 4, 150);
            });
          },
          { linaw: true },
        ),
        0,
        1.2,
        0.03,
      ),
    );
    return g;
  },
  // the plan of the barangay: four places for projects, and what they cost. set() draws it again
  planoboard() {
    const g = new T.Group(),
      u = g.userData,
      w = 1000,
      h = 800,
      k = document.createElement('canvas');
    k.width = w;
    k.height = h;
    const c = k.getContext('2d'),
      t = new T.CanvasTexture(k);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    g.add(easel(1.26, 1.0, 1.21));
    g.add(pos(M(rbox(1.33, 1.08, 0.03, 0.012), '#553286'), 0, 1.21, 0.012));
    const m = new T.Mesh(new T.PlaneGeometry(1.25, 1.0), toon({ map: t, rim: 0.15 }));
    g.add(pos(m, 0, 1.21, 0.03));
    // l: [[id, price, right or not]]. o: { sum, pondo, lampas, pasado }
    u.set = (l = [], o = {}) => {
      c.fillStyle = '#fffdf4';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#7b4fb3';
      c.fillRect(0, 0, w, 150);
      text(c, 'SWM ACTION PLAN', w / 2, 82, 92, '#fffdf4', w - 70);
      for (let i = 0; i < 4; i++) {
        const x = 134 + i * 244,
          y = 292,
          q = l[i];
        if (!q) {
          c.strokeStyle = '#b9a6d6';
          c.lineWidth = 7;
          c.setLineDash([22, 16]);
          c.beginPath();
          c.roundRect(x - 104, y - 104, 208, 208, 34);
          c.stroke();
          c.setLineDash([]);
          text(c, String(i + 1), x, y + 4, 92, '#d9cdea', 120);
          continue;
        }
        drawProy(c, q[0], x, y, 214);
        text(c, q[1], x, y + 146, 46, '#22262f', 232, true);
        if (q[2] === false) {
          c.strokeStyle = '#c42a1c';
          c.lineWidth = 24;
          c.lineCap = 'round';
          for (const s of [-1, 1]) {
            c.beginPath();
            c.moveTo(x - 76, y - 76 * s);
            c.lineTo(x + 76, y + 76 * s);
            c.stroke();
          }
        }
      }
      if (o.pondo) {
        c.fillStyle = '#e9e2f3';
        c.beginPath();
        c.roundRect(60, 520, w - 120, 70, 24);
        c.fill();
        if (o.sum) {
          c.fillStyle = o.lampas ? '#e4473a' : '#5cb845';
          c.beginPath();
          c.roundRect(60, 520, Math.max(48, (w - 120) * Math.min(1, o.sum[1])), 70, 24);
          c.fill();
        }
        c.strokeStyle = '#553286';
        c.lineWidth = 7;
        c.beginPath();
        c.roundRect(60, 520, w - 120, 70, 24);
        c.stroke();
        text(c, o.sum ? o.sum[0] : o.pondo, w / 2, 668, 84, o.lampas ? '#c42a1c' : '#553286', w - 90);
      }
      if (o.pasado) {
        c.save();
        c.translate(w / 2, 420);
        c.rotate(-0.15);
        c.fillStyle = '#fffdf4f0';
        c.strokeStyle = '#1d7a37';
        c.lineWidth = 16;
        c.beginPath();
        c.roundRect(-300, -92, 600, 184, 30);
        c.fill();
        c.stroke();
        text(c, 'APPROVED', 0, 6, 142, '#1d7a37', 560);
        c.restore();
      }
      t.needsUpdate = true;
    };
    u.set();
    return g;
  },
};
void tube;
void G;
