// Mga gamit sa kuwento: sirang supot, drum ng kompost, kahon ng espesyal na basura, bayong, kalaykay at iba pa.
// Each one stands on y = 0, unless a hand holds it; then its origin is where the hand is.
import * as T from 'three';
import { toon, lerp } from './mat.js';
import { Block, rng } from './kit.js';
import { rbox, limb, turned, at } from './geo.js';
import { canvasTex } from './cast.js';
import { build } from './items.js';
import { Puffs, Flames } from './fire.js';
import { garbageTruck } from './cars.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  two = { side: T.DoubleSide };
const M = (g, c, o = {}) => {
  const m = new T.Mesh(g, typeof c === 'string' ? toon({ color: c, rim: 0.9, ...o }) : c);
  m.castShadow = m.receiveShadow = true;
  return m;
};
const G = (...a) => {
  const g = new T.Group();
  g.add(...a);
  return g;
};
const part = (b) => {
  const g = b.build({});
  g.traverse((o) => {
    o.matrixAutoUpdate = true;
  });
  return g;
};
const pos = (m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => {
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.setScalar(s);
  return m;
};
const tube = (p, r, n = 24, k = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map((q) => V(...q))), n, r, k);
const crumple = (g, k, seed = 1) => {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      q = 1 + k * (S(x * 31 + seed) * C(y * 27 + seed * 2) + 0.6 * S(z * 37 + x * 19 + seed * 3));
    p.setXYZ(i, x * q, y, z * q);
  }
  g.computeVertexNormals();
  return g;
};
const junk = (g, l) => {
  for (const [id, x, y, z, rx, ry, rz, s] of l) g.add(pos(build(id), x, y, z, rx ?? 0, ry ?? 0, rz ?? 0, s ?? 1));
  return g;
};
export const plate = (text, w, h, o = {}) => {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    toon({
      map: canvasTex(o.px ?? 512, Math.round(((o.px ?? 512) * h) / w), (g, W, H) => {
        g.fillStyle = o.bg ?? '#fffdf4';
        g.fillRect(0, 0, W, H);
        if (o.line) {
          g.strokeStyle = o.line;
          g.lineWidth = H * 0.07;
          g.strokeRect(H * 0.035, H * 0.035, W - H * 0.07, H - H * 0.07);
        }
        const L = [].concat(text),
          k = o.s ?? 0.66;
        g.fillStyle = o.fg ?? '#22262f';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        L.forEach((t, i) => {
          g.font =
            (o.hand ? '700 ' : '400 ') +
            Math.round((H / L.length) * k) +
            'px ' +
            (o.hand ? '"Playpen Sans", sans-serif' : '"Bowlby One", sans-serif');
          g.fillText(
            t,
            W / 2,
            H * ((i + 0.5) / L.length) * (L.length > 1 ? 0.88 : 1) + H * (L.length > 1 ? 0.07 : 0.03),
            W * (o.fit ?? 0.88),
          );
        });
      }),
      rim: 0.2,
      side: o.side,
    }),
  );
  m.receiveShadow = true;
  return m;
};
export const flies = (g, n, r, y) => {
  const l = [];
  for (let i = 0; i < n; i++) {
    const f = G(M(new T.SphereGeometry(0.0085, 8, 6), '#1b1d23'));
    for (const s of [-1, 1]) {
      const w = new T.Mesh(
        new T.CircleGeometry(0.0085, 8),
        new T.MeshBasicMaterial({ color: '#dfe9f2', transparent: true, opacity: 0.7, side: T.DoubleSide }),
      );
      w.position.set(s * 0.007, 0.007, 0);
      w.rotation.set(-1.0, 0, s * 0.5);
      f.add(w);
    }
    g.add(f);
    l.push(f);
  }
  return (t) =>
    l.forEach((f, i) => {
      const a = t * (1.5 + 0.3 * i) + i * 2.3;
      f.position.set(
        C(a) * r * (0.8 + 0.3 * S(t * 2.1 + i)),
        y + 0.07 * S(t * 3.3 + i * 1.7) + 0.06 * i,
        S(a * 1.2) * r * 0.7 + 0.05,
      );
      f.rotation.y = -a;
    });
};
// a black bag, tied at the top
const sack = (c, o = {}) => {
  const g = new T.Group(),
    m = toon({ color: c, rim: 2.0 }),
    b = turned(
      [
        [0, 0],
        [0.15, 0.006],
        [0.19, 0.08],
        [0.178, 0.18],
        [0.11, 0.275],
        [0.03, 0.312],
        [0.024, 0.326],
      ],
      { seg: 38, smoothN: 34 },
    );
  crumple(b, 0.045, o.seed ?? 3);
  b.scale(1.04, 1, 0.92);
  g.add(M(b, m));
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + 0.3,
      e = M(new T.ConeGeometry(0.026, 0.095, 5), m);
    e.scale.set(1, 1, 0.4);
    pos(e, C(a) * 0.026, 0.352, S(a) * 0.026, S(a) * 0.55, -a, -C(a) * 0.55);
    e.scale.set(1, 1, 0.45);
    g.add(e);
  }
  g.add(pos(M(new T.TorusGeometry(0.026, 0.01, 7, 16).rotateX(PI / 2), o.tie ?? '#e0b04a'), 0, 0.318, 0));
  return g;
};
const shards = (n, seed, w, d, c = '#cfeef5', o = 0.72) => {
  const g = new T.Group(),
    r = rng(seed),
    m = toon({ color: c, transparent: true, opacity: o, rim: 2.6, side: T.DoubleSide });
  for (let i = 0; i < n; i++) {
    const s = new T.Shape(),
      k = 0.018 + r() * 0.036;
    for (let j = 0; j < 4; j++) {
      const a = (j * PI) / 2 + r() * 0.9,
        q = k * (0.5 + r() * 0.8);
      s[j ? 'lineTo' : 'moveTo'](C(a) * q, S(a) * q);
    }
    s.closePath();
    const e = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false }), m);
    e.castShadow = true;
    pos(e, (r() - 0.5) * w, 0.01 + r() * 0.008, (r() - 0.5) * d, -PI / 2 + (r() - 0.5) * 0.5, r() * 0.4, r() * 6);
    g.add(e);
  }
  return g;
};

export const ECO = {
  // the family's one and only trash can, full to the top
  basurahan() {
    const g = new T.Group(),
      u = g.userData;
    g.add(
      M(
        turned(
          [
            [0, 0],
            [0.16, 0.003],
            [0.172, 0.03],
            [0.205, 0.47],
            [0.222, 0.486],
          ],
          { seg: 36, smoothN: 28 },
        ),
        '#7f9aa8',
        two,
      ),
    );
    for (const y of [0.15, 0.3])
      g.add(pos(M(new T.TorusGeometry(0.176 + y * 0.066, 0.006, 7, 40).rotateX(PI / 2), '#6b8593'), 0, y, 0));
    const pile = new T.Group();
    pile.add(
      pos(M(crumple(new T.SphereGeometry(0.196, 26, 14, 0, PI * 2, 0, PI / 2), 0.05, 6), '#5b5f6b'), 0, 0.455, 0),
    );
    junk(pile, [
      ['tsitsirya', 0.06, 0.56, 0.105, -0.5, 0.2, -0.35],
      ['saging', -0.075, 0.605, 0.06, 0.3, 0.5, 0.2, 0.95],
      ['bote', -0.13, 0.56, -0.04, 0.3, 0, 0.85],
      ['lata', 0.12, 0.61, -0.04, 0.3, 0.2, -0.6],
      ['dyaryo', 0.0, 0.615, -0.105, 0.5, 0.3, 0.2, 0.9],
      ['styro', 0.005, 0.69, 0.0, 0.1, 0.4, 0.15, 0.85],
      ['kendi', -0.15, 0.55, 0.11, 0, 0.6, 0.5, 0.9],
      ['sachet', 0.155, 0.56, 0.09, -0.4, 0.5, -0.8, 0.9],
    ]);
    g.add(pile);
    const fall = junk(new T.Group(), [
      ['tetra', 0.3, 0.03, 0.12, PI / 2, 0, 0.6, 0.95],
      ['basopapel', -0.3, 0.046, 0.14, 0, 0.5, 1.5, 0.95],
      ['baterya', 0.22, 0.0, 0.26, 0, 0.8, 0, 0.8],
    ]);
    g.add(fall);
    const fly = flies(g, 4, 0.26, 0.86);
    u.full = (v) => {
      pile.visible = fall.visible = v;
    };
    u.tick = (dt, t) => {
      if (pile.visible) fly(t);
    };
    return g;
  },
  itim() {
    return sack('#2b2f3a');
  },
  puti() {
    return sack('#e8eef0', { seed: 8, tie: '#e4473a' });
  },
  // a bag stuffed with everything, and what is left when it tears
  punit() {
    const g = new T.Group(),
      m = toon({ color: '#2b2f3a', rim: 2, side: T.DoubleSide }),
      b = new T.SphereGeometry(0.21, 30, 16, 0.5, 5.2, 0.35, 1.5);
    crumple(b, 0.07, 5);
    b.scale(1.2, 0.62, 1.0);
    g.add(pos(M(b, m), -0.08, 0.075, -0.05, 0.5, 0.2, 0));
    g.add(pos(M(crumple(new T.CircleGeometry(0.26, 26), 0.1, 9), m), -0.02, 0.012, 0.02, -PI / 2));
    junk(g, [
      ['saging', 0.12, 0.02, 0.16, 0, 0.4, 0],
      ['bote', 0.3, 0.05, 0.02, PI / 2, 0, 0.9],
      ['tsitsirya', -0.2, 0.035, 0.24, -1.35, 0, 0.5],
      ['lata', 0.02, 0.058, 0.32, PI / 2, 0, 0.4],
      ['dyaryo', -0.36, 0.005, 0.06, 0, 0.7, 0, 0.9],
      ['itlog', 0.36, 0.01, 0.24, 0, 0.5, 0, 0.9],
      ['sachet', 0.22, 0.008, 0.36, -1.45, 0, 0.8],
      ['tetra', -0.12, 0.03, 0.42, PI / 2, 0, -0.7],
      ['baterya', -0.4, 0, 0.3, 0, 1.1, 0, 0.8],
    ]);
    return g;
  },
  // the compost drum: an old plastic drum with holes, on two blocks
  drum() {
    const g = new T.Group(),
      u = g.userData,
      b = new Block(4);
    for (const s of [-1, 1]) b.box(s * 0.13, 0, 0, 0.12, 0.09, 0.4, '#b9b2a6');
    g.add(part(b));
    g.add(
      M(
        (() => {
          const q = turned(
            [
              [0.0, 0.09],
              [0.215, 0.092],
              [0.236, 0.13],
              [0.242, 0.4],
              [0.236, 0.68],
              [0.224, 0.706],
            ],
            { seg: 40, smoothN: 30 },
          );
          return q;
        })(),
        '#2f9e5b',
        two,
      ),
    );
    for (const y of [0.24, 0.56])
      g.add(pos(M(new T.TorusGeometry(0.243, 0.011, 8, 44).rotateX(PI / 2), '#247f48'), 0, y, 0));
    for (let i = 0; i < 18; i++) {
      const a = ((i % 9) / 9) * PI * 1.3 - 0.95 + (i > 8 ? 0.2 : 0),
        h = new T.Mesh(new T.CircleGeometry(0.014, 12), new T.MeshBasicMaterial({ color: '#143d25' }));
      h.position.set(S(a) * 0.2435, i > 8 ? 0.33 : 0.46, C(a) * 0.2435);
      h.rotation.y = a;
      g.add(h);
    }
    const top = new T.Group();
    top.add(
      pos(M(crumple(new T.SphereGeometry(0.214, 26, 10, 0, PI * 2, 0, PI / 2), 0.03, 4), '#5a3b26'), 0, 0.655, 0),
    );
    top.children[0].scale.set(1, 0.28, 1);
    junk(top, [
      ['dahon', 0.02, 0.7, 0.03, 0, 0, 0, 0.72],
      ['itlog', -0.09, 0.7, 0.08, 0, 0.4, 0, 0.62],
      ['gulay', 0.1, 0.69, -0.06, 0, 1.2, 0, 0.55],
    ]);
    g.add(top);
    const L = new T.Group();
    L.add(
      M(
        turned(
          [
            [0.24, 0],
            [0.246, 0.012],
            [0.236, 0.04],
            [0.06, 0.062],
            [0, 0.064],
          ],
          { seg: 40, smoothN: 24 },
        ),
        '#247f48',
        two,
      ),
      pos(M(rbox(0.12, 0.028, 0.03, 0.012), '#2f9e5b'), 0, 0.078, 0),
    );
    g.add(L);
    {
      const p = plate('COMPOST', 0.26, 0.082, { bg: '#fffdf4', fg: '#1d7a37', s: 0.7 });
      pos(p, 0, 0.405, 0.2475);
      const c = p.geometry.attributes.position;
      p.geometry = new T.CylinderGeometry(0.2465, 0.2465, 0.084, 20, 1, true, -0.54, 1.08);
      p.position.set(0, 0.4, 0);
      void c;
      g.add(p);
    }
    u.lid = (v) => {
      L.visible = true;
      L.position.set(...(v ? [0, 0.706, 0] : [0.34, 0.235, 0.05]));
      L.rotation.set(0, 0, v ? 0 : -1.25);
    };
    u.lid(true);
    return g;
  },
  // finished compost in a pail
  lupa() {
    const g = new T.Group();
    g.add(
      M(
        turned(
          [
            [0, 0],
            [0.092, 0.002],
            [0.098, 0.012],
            [0.125, 0.2],
          ],
          { seg: 28 },
        ),
        '#e4a23a',
        two,
      ),
    );
    const s = M(crumple(new T.SphereGeometry(0.114, 22, 10, 0, PI * 2, 0, PI / 2), 0.05, 3), '#4a2f1e');
    s.scale.y = 0.42;
    g.add(pos(s, 0, 0.175, 0));
    s.scale.set(1, 0.42, 1);
    g.add(pos(M(new T.TorusGeometry(0.126, 0.007, 7, 30).rotateX(PI / 2), '#c4831f'), 0, 0.2, 0));
    return g;
  },
  // a small pile set on fire. k(0) puts it out
  siga() {
    const g = new T.Group(),
      u = g.userData,
      b = new Block(31),
      r = rng(8);
    for (let i = 0; i < 34; i++) {
      const a = r() * 6.28,
        q = Math.sqrt(r()) * 0.34,
        l = new T.PlaneGeometry(0.13, 0.065).rotateX(-PI / 2 + (r() - 0.5) * 0.9);
      at(l, C(a) * q, 0.03 + (0.34 - q) * 0.42 * r(), S(a) * q * 0.8, 0, r() * 6, 0);
      b.add(l, ['#b98f3e', '#a9662a', '#8f5a2a', '#c98536'][i % 4], { flat: true });
    }
    b.ball(0, 0, 0, 0.27, '#5a4632', { s: [1.1, 0.42, 0.9] });
    const p = part(b);
    p.traverse((o) => {
      if (o.material) {
        o.material = o.material.clone?.() ?? o.material;
        o.material.side = T.DoubleSide;
      }
    });
    g.add(p);
    junk(g, [
      ['tsitsirya', 0.16, 0.07, 0.16, -0.9, 0.2, 0.4, 0.9],
      ['bote', -0.2, 0.1, 0.1, 0.4, 0, 1.2, 0.9],
      ['styro', 0.02, 0.1, -0.12, 0.2, 0.5, 0, 0.9],
      ['supot', -0.04, 0.08, 0.18, -0.6, 0, 0.2, 0.75],
    ]);
    const f = new Flames([
        [-0.1, 0.03, 0.06, 0.34, 0.42],
        [0.12, 0.03, 0.02, 0.36, 0.52],
        [0.0, 0.05, 0.12, 0.26, 0.32],
      ]),
      s = new Puffs(
        [{ p: [0.02, 0.42, 0], v: [-0.2, 0.46, 0.03], s: [0.16, 0.92], life: 4.6, n: 18, w: [0.12, 0.05, 0.06] }],
        { c1: '#4a4650', c2: '#918b94', glow: '#40200c' },
      );
    g.add(f.o, s.o);
    u.k = (v, now) => {
      f.set(v, now);
      s.set(v ? 0.35 + 0.65 * v : 0, now);
    };
    u.tick = (dt) => {
      f.update(dt);
      s.update(dt);
    };
    u.k(0, true);
    return g;
  },
  // the labeled box for special waste. sara(1) closes it
  kahon() {
    const g = new T.Group(),
      u = g.userData,
      c = '#cf9d62',
      d = '#b98549',
      w = 0.4,
      h = 0.24,
      q = 0.28,
      t = 0.008,
      b = new Block(3);
    b.box(0, 0, 0, w, t, q, d, { flat: true });
    for (const s of [-1, 1]) {
      b.box((s * w) / 2, 0, 0, t, h, q, c, { flat: true });
      b.box(0, 0, (s * q) / 2, w, h, t, s > 0 ? c : d, { flat: true });
    }
    g.add(part(b));
    const f = [];
    for (const s of [-1, 1]) {
      const m = M(new T.BoxGeometry(w / 2, t, q), c);
      m.geometry.translate((-s * w) / 4, 0, 0);
      m.position.set((s * w) / 2, h, 0);
      g.add(m);
      f.push([m, s]);
    }
    u.sara = (v) => {
      for (const [m, s] of f) m.rotation.z = lerp(s * -2.35, 0, v);
    };
    u.sara(0);
    g.add(
      pos(
        plate(['SPECIAL', 'WASTE'], 0.31, 0.13, { bg: '#fffdf4', fg: '#c42a1c', line: '#c42a1c', s: 0.74 }),
        0,
        0.125,
        q / 2 + 0.006,
      ),
    );
    u.laman = junk(new T.Group(), [
      ['baterya', 0.09, 0.1, 0.02, 0, 0.3, 0, 0.9],
      ['charger', -0.1, 0.12, 0.0, 0, 0, 0, 0.8],
    ]);
    g.add(u.laman);
    u.laman.visible = false;
    return g;
  },
  // broken glass wrapped in newspaper, taped and labeled
  balot() {
    const g = new T.Group(),
      b = rbox(0.3, 0.13, 0.2, 0.055, 5);
    crumple(b, 0.05, 7);
    const t = canvasTex(256, 256, (c, W, H) => {
      c.fillStyle = '#f3eee0';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#8a8f98';
      for (let y = 8; y < H; y += 11) for (let x = 6; x < W; x += 66) c.fillRect(x, y, 40 + 16 * S(y * 3 + x), 4);
      c.fillStyle = '#3b3f4a';
      c.fillRect(8, 90, 110, 14);
      c.fillRect(140, 176, 96, 14);
    });
    g.add(pos(M(b, toon({ map: t, rim: 0.6 })), 0, 0.068, 0));
    for (const x of [-0.085, 0.085]) {
      const q = M(rbox(0.026, 0.14, 0.212, 0.012, 3), '#e0c48a');
      g.add(pos(q, x, 0.068, 0));
    }
    g.add(
      pos(
        plate(['BASAG NA', 'SALAMIN'], 0.17, 0.08, { fg: '#c42a1c', line: '#c42a1c', s: 0.76 }),
        0,
        0.078,
        0.1075,
        -0.06,
        0,
        -0.03,
      ),
    );
    return g;
  },
  baso() {
    const g = new T.Group();
    g.add(
      M(
        turned(
          [
            [0, 0.004],
            [0.03, 0.004],
            [0.034, 0.012],
            [0.04, 0.112],
          ],
          { seg: 24 },
        ),
        toon({ color: '#cfeef5', transparent: true, opacity: 0.55, rim: 2.6, side: T.DoubleSide }),
      ),
    );
    return g;
  },
  bubog() {
    return shards(17, 6, 0.46, 0.34);
  },
  bubogmini() {
    return shards(8, 11, 0.2, 0.14);
  },
  // the long lamp, whole and broken
  tubo() {
    const g = new T.Group(),
      L = 0.92;
    const q = new T.CylinderGeometry(0.017, 0.017, L, 20);
    g.add(M(q, toon({ color: '#f1f6f7', rim: 2 })));
    for (const s of [-1, 1]) {
      g.add(pos(M(new T.CylinderGeometry(0.0185, 0.0185, 0.035, 20), '#b9c2cb'), 0, s * (L / 2 - 0.01), 0));
      g.add(
        pos(
          M(new T.CylinderGeometry(0.0175, 0.0175, 0.05, 20), '#5b5f6b', { transparent: true, opacity: 0.6 }),
          0,
          s * (L / 2 - 0.05),
          0,
        ),
      );
    }
    return g;
  },
  tubobasag() {
    const g = shards(15, 21, 0.62, 0.3, '#f6fafb', 0.95);
    const m = toon({ color: '#f1f6f7', rim: 2, side: T.DoubleSide });
    g.add(pos(M(new T.CylinderGeometry(0.017, 0.017, 0.3, 18, 1, true), m), -0.2, 0.018, 0.02, 0, 0.3, PI / 2));
    g.add(pos(M(new T.CylinderGeometry(0.0185, 0.0185, 0.035, 18), '#b9c2cb'), -0.345, 0.019, 0.066, 0, 0.3, PI / 2));
    const d = new T.Mesh(
      new T.CircleGeometry(0.24, 26).rotateX(-PI / 2),
      new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, depthWrite: false }),
    );
    d.scale.z = 0.6;
    d.position.y = 0.007;
    g.add(d);
    return g;
  },
  cflbasag() {
    const g = shards(12, 15, 0.3, 0.22, '#f6fafb', 0.95);
    g.add(pos(M(new T.CylinderGeometry(0.021, 0.046, 0.07, 20), '#fbfdff'), 0.06, 0.04, 0.02, 0, 0, 1.35));
    const d = new T.Mesh(
      new T.CircleGeometry(0.17, 24).rotateX(-PI / 2),
      new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, depthWrite: false }),
    );
    d.scale.z = 0.7;
    d.position.y = 0.007;
    g.add(d);
    return g;
  },
  // a woven bag for the market. laman(1) fills it with vegetables. The origin is at its handles
  bayong() {
    const g = new T.Group(),
      u = g.userData,
      in0 = new T.Group();
    in0.position.y = -0.46;
    g.add(in0);
    const t = canvasTex(256, 128, (c) => {
      const k = ['#d9a441', '#f0c977', '#e4473a', '#2a9d8f'];
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 16; x++) {
          const q = (x + y) % 2;
          c.fillStyle =
            y === 2 || y === 5 ? (q ? k[2] : k[1]) : y === 3 || y === 4 ? (q ? k[3] : k[1]) : q ? k[0] : k[1];
          c.fillRect(x * 16, y * 16, 16, 16);
          c.fillStyle = 'rgba(90,50,20,.20)';
          c.fillRect(x * 16 + (q ? 13 : 0), y * 16 + (q ? 0 : 13), q ? 3 : 16, q ? 16 : 3);
        }
    });
    t.wrapS = T.RepeatWrapping;
    t.repeat.set(2, 1);
    const b = new T.CylinderGeometry(0.175, 0.15, 0.26, 4, 6, true);
    b.rotateY(PI / 4);
    {
      const p = b.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 0.62);
      b.computeVertexNormals();
    }
    in0.add(pos(M(b, toon({ map: t, side: T.DoubleSide, rim: 0.7 })), 0, 0.132, 0));
    in0.add(pos(M(rbox(0.215, 0.012, 0.134, 0.004), '#b98549'), 0, 0.006, 0));
    for (const s of [-1, 1])
      in0.add(
        M(
          tube(
            [
              [-0.07, 0.23, s * 0.074],
              [-0.062, 0.36, s * 0.04],
              [-0.028, 0.455, s * 0.01],
              [0.028, 0.455, s * 0.01],
              [0.062, 0.36, s * 0.04],
              [0.07, 0.23, s * 0.074],
            ],
            0.0095,
            34,
            8,
          ),
          '#b9774a',
        ),
      );
    const L = new T.Group();
    {
      const k = new Block(5);
      for (const [x, z, a] of [
        [-0.06, 0.0, 0.25],
        [-0.02, -0.02, 0.05],
        [0.0, 0.02, -0.12],
      ]) {
        k.cyl(x, 0.2, z, 0.017, 0.012, 0.2, '#f4f7e8', { rz: a, n: 10 });
        k.leaf(x - a * 0.24, 0.43, z, 0.045, '#4fa64a', { d: 1, sw: 0.1 });
      }
      k.ball(0.075, 0.275, 0.01, 0.046, '#e4473a');
      k.ball(0.045, 0.268, -0.03, 0.044, '#ff8a2e');
      k.ball(0.085, 0.262, -0.035, 0.04, '#e4473a');
      k.cyl(0.03, 0.21, 0.035, 0.022, 0.018, 0.17, '#7a4a9a', { rz: -0.5, n: 12 });
      L.add(part(k));
    }
    in0.add(L);
    u.laman = (v) => {
      L.visible = !!v;
    };
    u.laman(1);
    return g;
  },
  // market goods in many thin plastic bags. The origin is where the handles meet
  plastikan() {
    const g = new T.Group(),
      m = (c) => toon({ color: c, transparent: true, opacity: 0.72, rim: 2, side: T.DoubleSide });
    for (const [x, z, k, c, i] of [
      [-0.075, 0.02, 1.0, '#ff9ab8', '#e4473a'],
      [0.075, 0.03, 0.92, '#a8dcf5', '#ff8a2e'],
      [0.0, -0.05, 1.08, '#fff3a8', '#4fa64a'],
      [0.02, 0.09, 0.8, '#c9f0d4', '#7a4a9a'],
    ]) {
      const q = new T.Group(),
        b = turned(
          [
            [0, 0],
            [0.066, 0.006],
            [0.086, 0.06],
            [0.07, 0.13],
            [0.022, 0.185],
          ],
          { seg: 24, smoothN: 18 },
        );
      crumple(b, 0.06, x * 40 + 3);
      q.add(M(b, m(c)));
      for (let j = 0; j < 3; j++)
        q.add(pos(M(new T.SphereGeometry(0.036, 12, 9), i), (j - 1) * 0.034, 0.045 + (j % 2) * 0.04, 0.01));
      q.add(
        M(
          tube(
            [
              [0, 0.18, 0],
              [-x * 0.4, 0.27, -z * 0.4],
              [-x, 0.36, -z],
            ],
            0.0075,
            12,
            6,
          ),
          m(c),
        ),
      );
      pos(q, x, -0.36 * k, z, 0, 0, 0, k);
      g.add(q);
    }
    return g;
  },
  supotmalinis() {
    const g = new T.Group(),
      m = toon({ color: '#ffffff', transparent: true, opacity: 0.75, rim: 2, side: T.DoubleSide }),
      b = new T.PlaneGeometry(0.18, 0.22, 10, 10),
      p = b.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.016 * S(p.getX(i) * 40) + 0.012 * C(p.getY(i) * 32));
    b.computeVertexNormals();
    g.add(pos(M(b, m), 0, -0.17, 0));
    for (const s of [-1, 1])
      g.add(
        M(
          tube(
            [
              [s * 0.07, -0.06, 0],
              [s * 0.058, 0.0, 0],
              [s * 0.03, 0.02, 0],
              [s * 0.012, -0.055, 0],
            ],
            0.008,
            14,
            6,
          ),
          m,
        ),
      );
    return g;
  },
  // brooms, a dustpan, a long rake. Origins are where a hand holds them
  walis() {
    const b = new Block(3);
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4,
        r = Math.sqrt(i / 46);
      b.tube(
        [
          [C(a) * 0.012, 0.1, S(a) * 0.012],
          [C(a) * 0.02 * r, -0.12, S(a) * 0.02 * r],
          [C(a) * 0.075 * r, -0.62, S(a) * 0.05 * r],
        ],
        0.003,
        i % 3 ? '#b98a52' : '#9a6b3a',
        { k: 4, n: 4, flat: true },
      );
    }
    b.cyl(0, -0.02, 0, 0.022, 0.022, 0.1, '#e4473a', { n: 14 });
    return part(b);
  },
  pandakot() {
    const g = new T.Group(),
      b = new Block(3);
    b.box(0, 0, 0, 0.28, 0.012, 0.22, '#2f7fd0');
    b.box(0, 0, -0.105, 0.28, 0.075, 0.012, '#2566ad');
    for (const s of [-1, 1]) b.box(s * 0.134, 0, -0.02, 0.012, 0.055, 0.17, '#2566ad');
    b.tube(
      [
        [0, 0.04, -0.105],
        [0, 0.26, -0.16],
        [0, 0.56, -0.18],
      ],
      0.012,
      '#c9d1d8',
      { k: 8, n: 12 },
    );
    g.add(part(b));
    return g;
  },
  kalaykay() {
    const b = new Block(3);
    b.tube(
      [
        [0, 0.55, 0],
        [0, 0, 0],
        [0, -0.95, 0],
      ],
      0.014,
      '#c98a4c',
      { k: 8, n: 4 },
    );
    b.box(0, -0.97, 0, 0.34, 0.028, 0.028, '#5b6470');
    for (let i = 0; i < 8; i++)
      b.tube(
        [
          [-0.154 + i * 0.044, -0.95, 0],
          [-0.154 + i * 0.044, -0.99, 0.045],
          [-0.154 + i * 0.044, -1.06, 0.06],
        ],
        0.006,
        '#5b6470',
        { k: 5, n: 6 },
      );
    return part(b);
  },
  brotsa() {
    const g = new T.Group();
    g.add(pos(M(limb(0.013, 0.01, 0.13, 10), '#c98a4c'), 0, 0.0, 0));
    g.add(pos(M(rbox(0.052, 0.03, 0.02, 0.005), '#c9d1d8'), 0, -0.018, 0));
    g.add(pos(M(rbox(0.05, 0.055, 0.018, 0.008), '#2fa84f'), 0, -0.056, 0));
    return g;
  },
  // the collection truck
  trak: () => garbageTruck(),
  trakm: () => garbageTruck({ muni: true }),
  kampana() {
    const g = new T.Group();
    g.add(
      M(
        turned(
          [
            [0.06, 0],
            [0.056, 0.014],
            [0.036, 0.05],
            [0.024, 0.075],
            [0, 0.08],
          ],
          { seg: 24 },
        ),
        '#f0c33c',
        two,
      ),
    );
    g.add(pos(M(limb(0.012, 0.01, 0.08, 10), '#8a5436'), 0, 0.078, 0));
    g.add(pos(M(new T.SphereGeometry(0.014, 10, 8), '#8f98a3'), 0, 0.004, 0));
    return g;
  },
  // snacks: with and without waste
  baunan() {
    const out = new T.Group(),
      g = new T.Group();
    out.add(g);
    g.add(pos(M(rbox(0.2, 0.052, 0.14, 0.02, 3), '#2f9fd8'), 0, 0.026, 0));
    g.add(pos(M(rbox(0.176, 0.01, 0.118, 0.004), '#fffdf4'), 0, 0.05, 0));
    const n0 = g.children.length;
    g.add(pos(M(new T.SphereGeometry(0.044, 16, 10), '#fffdf4'), -0.04, 0.052, 0));
    g.children.at(-1).scale.set(1, 0.6, 1);
    g.add(pos(M(new T.CylinderGeometry(0.03, 0.03, 0.01, 18), '#fffaf0'), 0.04, 0.06, 0.022));
    g.add(pos(M(new T.SphereGeometry(0.014, 12, 8), '#ffb01f'), 0.04, 0.066, 0.022));
    g.children.at(-1).scale.set(1, 0.6, 1);
    for (let i = 0; i < 3; i++)
      g.add(pos(M(new T.CylinderGeometry(0.013, 0.013, 0.008, 12), '#58b351'), 0.02 + i * 0.026, 0.058, -0.03, 0.2));
    const ulam = g.children.slice(n0);
    out.userData.laman = (v) => ulam.forEach((m) => (m.visible = !!v));
    const l = M(rbox(0.2, 0.014, 0.14, 0.007), '#2b83b8');
    g.add(pos(l, 0, 0.125, -0.074, -1.35));
    return out;
  },
  tumbler() {
    const g = new T.Group();
    g.add(
      M(
        turned(
          [
            [0, 0],
            [0.034, 0.003],
            [0.037, 0.018],
            [0.037, 0.15],
            [0.028, 0.166],
          ],
          { seg: 24, smoothN: 26 },
        ),
        '#ffb01f',
      ),
    );
    g.add(pos(M(new T.CylinderGeometry(0.025, 0.029, 0.034, 20), '#2b3a55'), 0, 0.18, 0));
    g.add(pos(M(new T.TorusGeometry(0.018, 0.0055, 7, 18), '#2b3a55'), 0, 0.208, 0));
    g.add(pos(M(new T.CylinderGeometry(0.0376, 0.0376, 0.03, 24, 1, true), '#fffdf4'), 0, 0.09, 0));
    return g;
  },
  palamig() {
    const g = new T.Group();
    g.add(
      M(
        turned(
          [
            [0, 0.002],
            [0.03, 0.002],
            [0.034, 0.01],
            [0.044, 0.118],
          ],
          { seg: 24 },
        ),
        toon({ color: '#eaf7fb', transparent: true, opacity: 0.5, rim: 2.4, side: T.DoubleSide }),
      ),
    );
    g.add(
      M(
        turned(
          [
            [0, 0.004],
            [0.028, 0.005],
            [0.04, 0.094],
            [0, 0.095],
          ],
          { seg: 20 },
        ),
        toon({ color: '#ff5a7d', transparent: true, opacity: 0.9, rim: 1.4 }),
      ),
    );
    {
      const q = g.children.at(-1);
      g.userData.laman = (v) => (q.visible = !!v);
    }
    g.add(
      M(
        tube(
          [
            [0.004, 0.02, 0],
            [0.016, 0.12, 0],
            [0.022, 0.19, 0],
            [0.05, 0.215, 0],
          ],
          0.0055,
          20,
          8,
        ),
        '#fffdf4',
      ),
    );
    return g;
  },
  // a long bench for the school grounds
  bangko() {
    const b = new Block(12);
    b.box(0, 0.285, 0, 1.3, 0.045, 0.3, '#c98a4c', { r: 0.012 });
    for (const x of [-0.52, 0.52]) {
      b.box(x, 0, 0, 0.07, 0.285, 0.24, '#8a5436');
    }
    b.box(0, 0.12, 0, 1.0, 0.05, 0.04, '#a8693f');
    return part(b);
  },
  palamigan() {
    const g = new T.Group(),
      b = new Block(6);
    b.box(0, 0, 0, 1.05, 0.62, 0.46, '#ffc93c', { lo: 0.9 });
    b.box(0, 0.62, 0, 1.14, 0.045, 0.54, '#fffdf4');
    for (const s of [-1, 1]) b.cyl(s * 0.5, 0.66, -0.2, 0.018, 0.018, 0.92, '#c9d1d8', { n: 10 });
    for (let i = 0; i < 8; i++) {
      const q = new T.BoxGeometry(0.152, 0.022, 0.66);
      q.rotateX(0.22);
      q.translate(-0.532 + i * 0.152, 1.6, 0.02);
      b.add(q, i % 2 ? '#fffdf4' : '#e4473a', { flat: true });
    }
    for (const [x, c] of [
      [-0.3, '#ff5a7d'],
      [0.0, '#ffb01f'],
      [0.3, '#7bc86c'],
    ]) {
      b.cyl(x, 0.665, -0.04, 0.105, 0.105, 0.24, c, { n: 22 });
      b.cyl(x, 0.905, -0.04, 0.112, 0.112, 0.022, '#fffdf4', { n: 22 });
    }
    for (let i = 0; i < 5; i++) b.cyl(-0.42 + i * 0.03, 0.665, 0.19, 0.02, 0.026, 0.07, '#eaf7fb', { n: 12 });
    g.add(part(b));
    g.add(pos(plate('PALAMIG', 0.86, 0.22, { bg: '#e4473a', fg: '#fffdf4', s: 0.74 }), 0, 0.33, 0.2325));
    return g;
  },
  // plants in cut bottles; and a seedling that grows
  pasobote() {
    const g = new T.Group();
    for (const [x, z, c, k] of [
      [-0.12, 0, '#4fa64a', 1],
      [0.02, 0.03, '#7cc455', 1.12],
      [0.15, -0.01, '#4fa64a', 0.92],
    ]) {
      g.add(
        pos(
          M(
            turned(
              [
                [0, 0],
                [0.046, 0.004],
                [0.052, 0.022],
                [0.048, 0.055],
                [0.052, 0.088],
                [0.05, 0.112],
              ],
              { seg: 22 },
            ),
            toon({ color: '#8fdcf7', transparent: true, opacity: 0.62, rim: 2, side: T.DoubleSide }),
          ),
          x,
          0,
          z,
        ),
        pos(M(new T.CylinderGeometry(0.046, 0.042, 0.085, 20), '#5a3b26'), x, 0.05, z),
      );
      for (let i = 0; i < 5; i++) {
        const a = i * 1.257 + x * 9,
          l = M(new T.SphereGeometry(0.5, 12, 8), c);
        l.scale.set(0.03, 0.105 * k, 0.012);
        const q = new T.Group();
        l.position.y = 0.05 * k;
        q.add(l);
        pos(q, x, 0.088, z, 0.55 * S(a), 0, 0.55 * C(a));
        g.add(q);
      }
    }
    return g;
  },
  punla() {
    const g = new T.Group(),
      u = g.userData,
      p = new T.Group();
    g.add(
      M(
        turned(
          [
            [0, 0],
            [0.085, 0.003],
            [0.105, 0.16],
            [0.116, 0.165],
            [0.116, 0.185],
          ],
          { seg: 26 },
        ),
        '#c8593f',
        two,
      ),
      pos(M(new T.CylinderGeometry(0.102, 0.1, 0.02, 24), '#4a2f1e'), 0, 0.16, 0),
    );
    const st = M(limb(0.01, 0.007, 0.26, 8), '#5fae4a');
    p.add(st);
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? 1 : -1,
        l = M(new T.SphereGeometry(0.5, 14, 9), i % 2 ? '#7cc455' : '#5cb14c');
      l.scale.set(0.115 - i * 0.009, 0.014, 0.06 - i * 0.004);
      const q = new T.Group();
      l.position.x = s * 0.055;
      q.add(l);
      pos(q, 0, 0.075 + i * 0.036, 0, 0, i * 0.9, s * 0.45);
      p.add(q);
    }
    pos(p, 0, 0.165, 0);
    g.add(p);
    u.grow = (v) => {
      p.visible = v > 0.01;
      p.scale.setScalar(Math.max(0.01, v));
    };
    u.tick = (dt, t) => {
      p.rotation.z = 0.05 * S(t * 1.6);
    };
    u.grow(1);
    return g;
  },
  // Palit-Basura: sacks, a scale and a card for the points
  sakobote() {
    const g = new T.Group();
    g.add(
      M(
        crumple(
          turned(
            [
              [0, 0],
              [0.165, 0.006],
              [0.19, 0.08],
              [0.18, 0.3],
              [0.186, 0.36],
            ],
            { seg: 32, smoothN: 24 },
          ),
          0.03,
          5,
        ),
        '#e9dcc0',
        two,
      ),
    );
    g.add(pos(M(new T.CylinderGeometry(0.168, 0.168, 0.02, 24), '#8a7a5c'), 0, 0.29, 0));
    junk(g, [
      ['bote', -0.07, 0.27, 0.05, 0.3, 0, 0.35],
      ['bote', 0.07, 0.28, 0.04, 0.2, 1, -0.4],
      ['bote', 0.01, 0.3, -0.07, -0.3, 2, 0.1],
      ['toyo', 0.0, 0.26, 0.1, 0.4, 0, 0.0, 0.9],
    ]);
    return g;
  },
  sakopapel() {
    const g = new T.Group();
    g.add(
      M(
        crumple(
          turned(
            [
              [0, 0],
              [0.165, 0.006],
              [0.19, 0.08],
              [0.18, 0.3],
              [0.186, 0.36],
            ],
            { seg: 32, smoothN: 24 },
          ),
          0.03,
          9,
        ),
        '#d9c49a',
        two,
      ),
    );
    g.add(pos(M(new T.CylinderGeometry(0.168, 0.168, 0.02, 24), '#8a7a5c'), 0, 0.29, 0));
    junk(g, [
      ['dyaryo', -0.05, 0.33, 0.03, 0.3, 0.3, 0.25, 0.9],
      ['papel', 0.08, 0.36, 0.02, 0.2, 0, -0.3, 0.8],
      ['kuwaderno', 0.02, 0.33, -0.08, -0.4, 0.5, 0.2, 0.9],
    ]);
    return g;
  },
  timbangan() {
    const g = new T.Group(),
      u = g.userData,
      b = new Block(5);
    b.box(0, 0, 0, 0.32, 0.055, 0.26, '#2f7f8f', { r: 0.014 });
    b.box(0, 0.05, -0.02, 0.22, 0.23, 0.15, '#37a0b4', { r: 0.03 });
    b.cyl(0, 0.28, -0.02, 0.026, 0.026, 0.045, '#8f98a3', { n: 14 });
    b.box(0, 0.325, -0.02, 0.36, 0.022, 0.28, '#e8eef0', { r: 0.009 });
    g.add(part(b));
    const f = M(
      new T.CircleGeometry(0.083, 30),
      toon({
        map: canvasTex(200, 200, (c, W) => {
          c.fillStyle = '#fffdf4';
          c.beginPath();
          c.arc(W / 2, W / 2, W / 2, 0, 7);
          c.fill();
          c.strokeStyle = '#22262f';
          c.lineWidth = 7;
          c.beginPath();
          c.arc(W / 2, W / 2, W / 2 - 5, 0, 7);
          c.stroke();
          c.lineWidth = 5;
          for (let i = 0; i < 12; i++) {
            const a = (i * PI) / 6;
            c.beginPath();
            c.moveTo(W / 2 + C(a) * 78, W / 2 + S(a) * 78);
            c.lineTo(W / 2 + C(a) * 64, W / 2 + S(a) * 64);
            c.stroke();
          }
          c.fillStyle = '#22262f';
          c.font = '700 34px "Playpen Sans", sans-serif';
          c.textAlign = 'center';
          c.fillText('kg', W / 2, 158);
        }),
        rim: 0.2,
      }),
    );
    g.add(pos(f, 0, 0.165, 0.0572));
    const h = M(new T.BoxGeometry(0.006, 0.062, 0.003), '#e23d28');
    h.geometry.translate(0, 0.026, 0);
    g.add(pos(h, 0, 0.165, 0.06));
    u.v = 0;
    u.to = 0;
    u.kg = (v) => {
      u.to = v;
    };
    u.tick = (dt, t) => {
      u.v += (u.to - u.v) * Math.min(1, dt * 4);
      h.rotation.z = -u.v * 5.2 - 0.05 * S(t * 14) * Math.abs(u.to - u.v);
    };
    return g;
  },
  tarheta() {
    const g = new T.Group();
    g.add(
      plate(['PALIT-BASURA', '★ ★ ★ ☆ ☆'], 0.2, 0.13, {
        bg: '#fffdf4',
        fg: '#1d7a37',
        line: '#1d7a37',
        s: 0.5,
        side: T.DoubleSide,
      }),
    );
    return g;
  },
  tarp() {
    const g = new T.Group();
    for (const s of [-1, 1])
      g.add(pos(M(new T.CylinderGeometry(0.018, 0.018, 2.14, 10), '#c98a4c'), s * 0.86, 1.07, -0.01));
    g.add(
      pos(
        plate(['ARAW NG PALIT-BASURA', 'Project ng YES-O'], 1.66, 0.62, {
          bg: '#1d7a37',
          fg: '#fffdf4',
          line: '#ffc93c',
          s: 0.72,
          px: 900,
        }),
        0,
        1.8,
        0,
      ),
    );
    return g;
  },
  // what a dirty bottle does to a sack of paper
  katas() {
    const g = new T.Group(),
      s = new T.Shape();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * PI * 2,
        q = 0.24 * (1 + 0.2 * S(a * 3 + 1) + 0.1 * S(a * 5));
      s[i ? 'lineTo' : 'moveTo'](C(a) * q, S(a) * q * 0.62);
    }
    const m = new T.Mesh(
      new T.ShapeGeometry(s, 8).rotateX(-PI / 2),
      toon({ color: '#c2410c', transparent: true, opacity: 0.78, rim: 2.4 }),
    );
    m.position.y = 0.012;
    m.material.depthWrite = false;
    m.renderOrder = 1;
    g.add(m);
    return g;
  },
  langgam() {
    const g = new T.Group(),
      u = g.userData,
      l = [];
    for (let i = 0; i < 15; i++) {
      const a = new T.Group();
      for (const [x, r] of [
        [-0.008, 0.0062],
        [0, 0.0044],
        [0.007, 0.0052],
      ])
        a.add(pos(M(new T.SphereGeometry(r, 7, 5), '#5a2418'), x, 0.006, 0));
      g.add(a);
      l.push(a);
    }
    u.tick = (dt, t) =>
      l.forEach((a, i) => {
        const k = (i / 15 + t * 0.045) % 1,
          x = -0.55 + k * 1.1,
          z = 0.05 * S(k * 9);
        a.position.set(x, 0.003 * Math.abs(S(t * 16 + i)), z);
        a.rotation.y = -0.45 * C(k * 9);
      });
    return g;
  },
  // loose litter on the ground, and what clogs the grate
  kalat() {
    return junk(new T.Group(), [
      ['tsitsirya', -0.62, 0.02, 0.1, -1.35, 0, 0.5],
      ['kendi', 0.12, 0, 0.32, 0, 0.7, 0, 0.9],
      ['basopapel', 0.62, 0.045, -0.02, 0, 0.4, 1.5],
      ['straw', -0.18, 0.0, -0.14, -1.45, 0.3, 0.2, 0.9],
      ['tetra', 0.32, 0.03, -0.2, PI / 2, 0, 0.7],
      ['supot', -0.98, 0.0, -0.16, 0, 0, 0.0, 0.9],
      ['sachet', 0.94, 0.008, 0.24, -1.45, 0, 0.8],
      ['bote', -0.36, 0.05, 0.36, PI / 2, 0, 1.1],
    ]);
  },
  bara() {
    const g = junk(new T.Group(), [
      ['tsitsirya', -0.24, 0.05, 0.03, -1.1, 0.2, 0.5],
      ['supot', 0.02, 0.0, 0.02, 0.2, 0, 0.0, 0.85],
      ['basopapel', 0.22, 0.05, 0.05, 0, 0.4, 1.4],
      ['straw', -0.08, 0.02, 0.1, -1.2, 0.3, 0.2, 0.9],
      ['kendi', 0.3, 0.03, -0.06, 0, 0.7, 0.3, 0.9],
      ['bote', -0.36, 0.055, -0.04, PI / 2, 0, 1.3],
      ['tetra', 0.12, 0.05, -0.08, PI / 2, 0, 0.7, 0.9],
    ]);
    g.add(pos(build('dahon'), 0.05, 0.02, 0.0, 0, 0, 0, 1.1));
    return g;
  },
  sanga() {
    const b = new Block(9);
    b.tube(
      [
        [-0.34, 0.03, 0],
        [-0.1, 0.06, 0.03],
        [0.14, 0.05, -0.02],
        [0.36, 0.09, 0.01],
      ],
      0.018,
      '#7c5a44',
      { k: 7 },
    );
    b.tube(
      [
        [0.04, 0.05, 0],
        [0.14, 0.1, 0.07],
        [0.2, 0.13, 0.13],
      ],
      0.009,
      '#7c5a44',
      { k: 6 },
    );
    for (const [x, y, z, r] of [
      [0.22, 0.14, 0.14, 0.07],
      [0.38, 0.1, 0.02, 0.08],
      [-0.26, 0.07, 0.05, 0.05],
    ])
      b.leaf(x, y, z, r, '#6fa548', { d: 1, sw: 0.2 });
    return part(b);
  },
  // a crate for SWEET to stand on, so that she can look over the bins
  kahoy() {
    const b = new Block(8);
    for (const y of [0.02, 0.16, 0.3]) {
      b.box(0, y, 0.2, 0.84, 0.115, 0.022, '#d9a860', { flat: true, j: 0.12 });
      b.box(0, y, -0.2, 0.84, 0.115, 0.022, '#c98a4c', { flat: true, j: 0.12 });
      for (const s of [-1, 1]) b.box(s * 0.41, y, 0, 0.022, 0.115, 0.4, '#c98a4c', { flat: true, j: 0.12 });
    }
    for (const x of [-0.39, 0.39]) for (const z of [-0.18, 0.18]) b.box(x, 0, z, 0.05, 0.42, 0.05, '#a8693f');
    for (let i = 0; i < 4; i++) b.box(0, 0.42, -0.165 + i * 0.11, 0.88, 0.022, 0.1, '#e3b877', { flat: true, j: 0.1 });
    return part(b);
  },
  // what waste can turn into: rice from Plastic Palit Bigas, tickets from the Basuraffle
  bigas() {
    const g = new T.Group(),
      b = turned(
        [
          [0, 0],
          [0.12, 0.004],
          [0.15, 0.05],
          [0.15, 0.25],
          [0.11, 0.32],
          [0.05, 0.345],
          [0.075, 0.385],
        ],
        { seg: 30, smoothN: 34 },
      );
    crumple(b, 0.03, 4);
    b.scale(1.05, 1, 0.72);
    g.add(M(b, '#fffdf4', two));
    g.add(pos(M(new T.TorusGeometry(0.05, 0.01, 7, 20).rotateX(PI / 2), '#e4473a'), 0, 0.345, 0));
    const p = plate('BIGAS', 0.19, 0.085, { bg: '#fffdf4', fg: '#1d7a37', line: '#1d7a37', s: 0.72 });
    g.add(pos(p, 0, 0.165, 0.1165));
    return g;
  },
  tiket() {
    const g = new T.Group();
    for (let i = 0; i < 3; i++)
      g.add(
        pos(
          plate(['BASURAFFLE', 'Ticket ' + (207 + i)], 0.17, 0.082, {
            bg: ['#ffc93d', '#8bdc5c', '#8fd0f5'][i],
            fg: '#10322a',
            line: '#10322a',
            s: 0.6,
            side: T.DoubleSide,
          }),
          (i - 1) * 0.055,
          0.006 * i,
          0.004 * i,
          0,
          0,
          (1 - i) * 0.34,
        ),
      );
    return g;
  },
  // drops of water: for rinsing things clean
  tubig() {
    const g = new T.Group(),
      u = g.userData,
      m = toon({ color: '#5cc3ff', transparent: true, opacity: 0.85, rim: 2.6 }),
      l = [];
    for (let i = 0; i < 16; i++) {
      const d = M(new T.SphereGeometry(0.014, 8, 7), m);
      d.scale.y = 1.7;
      d.castShadow = false;
      g.add(d);
      l.push(d);
    }
    u.on = true;
    u.tick = (dt, t) =>
      l.forEach((d, i) => {
        const k = (t * 1.5 + i * 0.137) % 1,
          a = i * 2.4;
        d.visible = u.on;
        d.position.set(C(a) * 0.12 * (0.5 + k), 0.34 - 0.62 * k * k, S(a) * 0.08 * (0.5 + k));
      });
    return g;
  },
};
export { M, G, part, pos, junk, tube, crumple, sack };
