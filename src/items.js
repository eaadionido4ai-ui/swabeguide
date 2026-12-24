// Ang mga basura: pangalan, uri, bakit, at kung paano hawakan. Each one also builds its own small 3D model, standing on y = 0.
// Sources for the kinds: RA 9003 (sections 3 and 22), DENR bin colors, UP Institute of Biology waste guideline, DENR and NSWMC list used by the Iloilo City DRRMO.
import * as T from 'three';
import { toon, smooth, lerp } from './mat.js';
import { Block, rng } from './kit.js';
import { rbox, limb, turned, at } from './geo.js';
import { canvasTex } from './cast.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const mat = (c, o = {}) => (typeof c === 'string' ? toon({ color: c, rim: 0.9, ...o }) : c);
const M = (g, c, o) => {
  const m = new T.Mesh(g, mat(c, o));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
const G = (...a) => {
  const g = new T.Group();
  g.add(...a);
  return g;
};
const pos = (m, x, y, z, rx = 0, ry = 0, rz = 0) => {
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  return m;
};
const part = (b) => {
  const g = b.build({});
  g.traverse((o) => {
    o.matrixAutoUpdate = true;
  });
  return g;
};
const tube = (p, r, n = 24, k = 8, closed = false) =>
  new T.TubeGeometry(
    new T.CatmullRomCurve3(
      p.map((q) => V(...q)),
      closed,
    ),
    n,
    r,
    k,
  );
const cyl = (r2, r1, h, n = 24, open = false) => {
  const g = new T.CylinderGeometry(r2, r1, h, n, 1, open);
  g.translate(0, h / 2, 0);
  return g;
};
const ball = (r, n = 16, m = 12) => new T.SphereGeometry(r, n, m);
const two = { side: T.DoubleSide };
// a printed label wrapped around a round thing
const wrap = (r, h, y, draw, o = {}) => {
  const m = new T.Mesh(
    new T.CylinderGeometry(o.r2 ?? r, r, h, 36, 1, true, o.a0 ?? 0, o.a ?? PI * 2),
    toon({ map: canvasTex(o.w ?? 512, o.h ?? 200, draw), rim: 0.3 }),
  );
  m.position.y = y + h / 2;
  if (o.n) m.rotation.y = -PI / o.n;
  m.castShadow = true;
  return m;
};
const face = (w, h, draw, o = {}) => {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    toon({
      map: canvasTex(o.w ?? 256, o.h ?? Math.round((256 * h) / w), draw),
      rim: 0.1,
      transparent: !!o.tr,
      side: o.side,
    }),
  );
  m.receiveShadow = true;
  return m;
};
const word = (g, t, x, y, px, c, w, f = '400 {}px "Bowlby One", sans-serif') => {
  g.fillStyle = c;
  g.font = f.replace('{}', px);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(t, x, y, w);
};
const leafG = (l, w, bend = 0.25, fold = 0.16) => {
  const g = new T.PlaneGeometry(1, 1, 10, 6),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5,
      v = p.getY(i) * 2,
      k = S(Math.min(1, u * 1.02) * PI) ** 0.75 * (1 - 0.35 * u);
    p.setXYZ(i, u * l, bend * l * u * u + Math.abs(v) * k * w * fold, v * k * w * 0.5);
  }
  g.computeVertexNormals();
  return g;
};
const crumple = (g, k, seed = 1) => {
  const p = g.attributes.position,
    r = (x, y, z) => S(x * 41 + seed) * C(y * 37 + seed * 2) + S(z * 53 + x * 29 + seed * 3) * 0.6;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      q = 1 + k * r(x, y, z);
    p.setXYZ(i, x * q, y * q, z * q);
  }
  g.computeVertexNormals();
  return g;
};
const clear = (c, o = 0.55) => toon({ color: c, transparent: true, opacity: o, rim: 2.2 });

// ---------------------------------------------------------------- nabubulok
const B = {
  saging() {
    const g = new T.Group(),
      y = '#ffd12e',
      d = '#f3b81c',
      w = '#fff2c4';
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + 0.45,
        L = i % 2 ? 0.225 : 0.25,
        s = new T.PlaneGeometry(1, 1, 12, 5),
        p = s.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const u = p.getX(j) + 0.5,
          v = p.getY(j) * 2,
          wd = lerp(0.04, 0.058, S(u * PI)) * (1 - 0.72 * smooth(0.72, 1, u)),
          h = 0.205 * (1 - u) ** 1.5 + 0.055 * S(u * PI) + 0.012;
        p.setXYZ(j, u * L, h - Math.abs(v) ** 2 * 0.02, v * wd);
      }
      s.computeVertexNormals();
      const out = M(s, y, two),
        inn = s.clone();
      inn.translate(0, -0.0045, 0);
      const f = M(inn, w, two),
        q = G(out, f);
      const t = M(ball(0.013, 8, 6), '#7a5230');
      t.position.set(L * 0.99, 0.013, 0);
      q.add(t);
      q.rotation.y = a;
      g.add(q);
    }
    const st = M(limb(0.022, 0.014, 0.06, 10), d);
    st.position.y = 0.2;
    st.rotation.z = 0.22;
    const tp = M(limb(0.014, 0.012, 0.012, 8), '#7a5230');
    tp.position.set(-0.013, 0.262, 0);
    g.add(st, tp);
    return g;
  },
  gulay() {
    const g = new T.Group();
    for (const [x, z, r, c, k] of [
      [-0.05, 0.0, 0.2, '#4fa64a', 0.24],
      [0.06, 0.05, 1.5, '#7cc455', 0.2],
      [0.02, -0.07, 3.4, '#5cb14c', 0.21],
      [-0.02, 0.07, 4.6, '#93d163', 0.17],
    ]) {
      const l = M(leafG(k, k * 0.72, 0.42, 0.22), c, two);
      pos(l, x * 0.4, 0.05, z * 0.4, 0, r, 0);
      g.add(l);
    }
    const curl = (x, y, z, c, s, ry) => {
      const p = [];
      for (let i = 0; i <= 26; i++) {
        const a = i * 0.55;
        p.push([C(a) * 0.036 * s, i * 0.0052 * s, S(a) * 0.036 * s]);
      }
      const m = M(tube(p, 0.0092 * s, 60, 6), c);
      pos(m, x, y, z, 1.35, ry, 0.2);
      g.add(m);
    };
    curl(0.09, 0.05, 0.06, '#ff8a2e', 1.25, 0.4);
    curl(-0.11, 0.05, 0.08, '#ff9a3d', 1.1, 2.2);
    const ct = M(limb(0.034, 0.014, 0.085, 12), '#ff8a2e');
    pos(ct, 0.04, 0.1, 0.06, 0.9, 0, 1.1);
    g.add(ct);
    const hat = M(new T.ConeGeometry(0.03, 0.07, 6), '#4fa64a');
    pos(hat, 0.105, 0.135, 0.12, 0, 0, -1.2);
    g.add(hat);
    const base = M(new T.SphereGeometry(0.11, 18, 10), '#a9d977');
    base.scale.set(1.2, 0.42, 1.0);
    base.position.y = 0.035;
    g.add(base);
    return g;
  },
  itlog() {
    const g = new T.Group(),
      half = (s, x, z, rx, rz) => {
        const a = new T.SphereGeometry(0.085, 26, 14, 0, PI * 2, 0, PI * 0.56),
          p = a.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const y = p.getY(i);
          if (y < 0.012) p.setY(i, y + 0.02 * S(Math.atan2(p.getX(i), p.getZ(i)) * 9 + s));
          p.setY(i, p.getY(i) * 1.18);
        }
        a.computeVertexNormals();
        const o = M(a, '#f2c79a', two),
          n = a.clone().scale(0.955, 0.955, 0.955),
          q = G(o, M(n, '#fffaf0', two));
        pos(q, x, 0.085, z, rx, 0, rz);
        return q;
      };
    g.add(half(0, -0.085, 0, PI + 0.35, 0.3), half(2, 0.095, 0.03, 0.55, -0.55));
    for (let i = 0; i < 4; i++) {
      const c = M(new T.CircleGeometry(0.018 + 0.004 * i, 5), '#f2c79a', two);
      pos(c, -0.02 + 0.05 * S(i * 3), 0.006 + i * 0.002, 0.11 - i * 0.035, -PI / 2 + 0.2, 0, i);
      g.add(c);
    }
    return g;
  },
  dahon() {
    const g = new T.Group(),
      cs = ['#c98536', '#a9662a', '#d9a24a', '#b5742f', '#8f5a2a', '#cf9340'];
    for (let i = 0; i < 17; i++) {
      const a = i * 2.4,
        r = 0.075 * Math.sqrt((17 - i) / 17),
        l = 0.15 + 0.022 * (i % 3),
        b = i % 2 ? 0.34 : 0.16,
        m = M(leafG(l, l * 0.66, b, 0.26), cs[i % 6], two);
      pos(
        m,
        C(a) * r - 0.4 * l * C(a * 1.7),
        0.01 + i * 0.0085,
        S(a) * r + 0.4 * l * S(a * 1.7),
        0.35 * S(i * 5),
        a * 1.7,
        0.3 * C(i * 3),
      );
      g.add(m);
      m.add(
        M(
          tube(
            [
              [0, 0.004, 0],
              [l * 0.5, l * b * 0.25 + 0.004, 0],
              [l, l * b + 0.004, 0],
            ],
            0.0032,
            8,
            5,
          ),
          '#7a4a22',
        ),
      );
    }
    return g;
  },
  tinik() {
    const g = new T.Group(),
      w = '#fbf4e2',
      d = '#e4d8be',
      y = 0.12;
    g.add(pos(M(limb(0.013, 0.009, 0.3, 8), w), 0.13, y, 0, 0, 0, PI / 2));
    for (let i = 0; i < 6; i++) {
      const x = 0.085 - i * 0.043,
        h = 0.085 - i * 0.01;
      g.add(
        pos(M(limb(0.0075, 0.004, h, 6), w), x, y, 0, 0, 0, 0.32),
        pos(M(limb(0.0075, 0.004, h, 6), w), x, y, 0, 0, 0, PI - 0.32),
      );
    }
    const sh = new T.Shape();
    sh.moveTo(0.1, 0.075);
    sh.quadraticCurveTo(0.235, 0.055, 0.262, 0);
    sh.quadraticCurveTo(0.235, -0.055, 0.1, -0.075);
    sh.quadraticCurveTo(0.135, 0, 0.1, 0.075);
    const hd = new T.ExtrudeGeometry(sh, {
      depth: 0.034,
      bevelEnabled: true,
      bevelSize: 0.01,
      bevelThickness: 0.01,
      bevelSegments: 2,
    });
    hd.translate(0, y, -0.017);
    g.add(M(hd, w));
    g.add(pos(M(new T.CylinderGeometry(0.018, 0.018, 0.062, 16).rotateX(PI / 2), '#3b3f4a'), 0.182, y + 0.018, 0));
    const t = new T.Shape();
    t.moveTo(-0.165, 0);
    t.lineTo(-0.262, 0.08);
    t.lineTo(-0.228, 0);
    t.lineTo(-0.262, -0.08);
    t.closePath();
    const tl = new T.ExtrudeGeometry(t, {
      depth: 0.014,
      bevelEnabled: true,
      bevelSize: 0.006,
      bevelThickness: 0.005,
      bevelSegments: 1,
    });
    tl.translate(0, y, -0.007);
    g.add(M(tl, d));
    return g;
  },
  kanin() {
    const b = new Block(7),
      r = rng(9),
      g = new T.Group();
    for (const [a, l] of [
      [0.0, 0.28],
      [2.0, 0.26],
      [4.2, 0.27],
    ]) {
      const q = M(leafG(l, 0.2, 0.1, 0.05), a ? '#3f9a4c' : '#58b351', two);
      pos(q, -C(a) * 0.09, 0.012, S(a) * 0.09, 0, a, 0);
      g.add(q);
    }
    b.ball(0, 0.03, 0, 0.108, '#fffdf4', { s: [1.15, 0.62, 1.0], n: 22, m: 14, lo: 0.92 });
    for (let i = 0; i < 70; i++) {
      const a = r() * 6.28,
        e = r() * 1.35,
        R = 0.108,
        x = C(a) * C(e) * R * 1.15,
        y = 0.03 + S(e) * R * 0.62,
        z = S(a) * C(e) * R,
        q = new T.SphereGeometry(0.0125, 6, 5);
      q.scale(1.5, 0.8, 0.8);
      at(q, x, y, z, r() * 3, r() * 3, r() * 3);
      b.add(q, '#ffffff', { flat: true, j: 0.04 });
    }
    b.ball(0.052, 0.082, 0.05, 0.032, '#b5532f', { s: [1.3, 0.7, 1] });
    b.ball(0.012, 0.09, 0.072, 0.024, '#9a3f22', { s: [1.2, 0.8, 1] });
    b.ball(-0.052, 0.08, 0.06, 0.02, '#4fa64a', { s: [1.6, 0.5, 0.8] });
    g.add(part(b));
    return g;
  },
  mangga() {
    const g = new T.Group(),
      sd = new T.SphereGeometry(0.5, 26, 18),
      p = sd.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        k = 1 + 0.05 * S(x * 40 + p.getY(i) * 30);
      p.setXYZ(i, x * 0.235, p.getY(i) * 0.125 * k, p.getZ(i) * 0.075 * k);
    }
    sd.computeVertexNormals();
    g.add(pos(M(sd, '#f6d27c'), -0.035, 0.07, 0.02, 0.25, 0.35, 0.18));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2,
        h = M(limb(0.0035, 0.0015, 0.03, 5), '#e0b04a');
      pos(h, -0.035 + C(a) * 0.105, 0.07 + S(a) * 0.055, 0.025, 0.4, 0, a - PI / 2);
      g.add(h);
    }
    const pl = (x, z, ry, s) => {
      const q = new T.SphereGeometry(0.105 * s, 20, 12, 0, PI * 2, 0, PI * 0.42);
      q.scale(1.35, 0.72, 0.85);
      const o = M(q, '#ffb01f', two),
        n = M(q.clone().scale(0.94, 0.9, 0.94), '#ffe07a', two),
        k = G(o, n);
      pos(k, x, 0.018, z, 0.15, ry, -0.25);
      return k;
    };
    g.add(pl(0.115, -0.03, 0.6, 1), pl(0.055, 0.115, 2.4, 0.85));
    return g;
  },
  mais() {
    const b = new Block(5),
      g = new T.Group();
    b.cyl(0, 0, 0, 0.04, 0.03, 0.23, '#f3e0b0', { n: 18 });
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * PI * 2,
          on = j < 2 || (j < 8 ? S(i * 2.1 + j) > 0.55 : S(i * 1.3 + j * 2) > -0.4);
        const R = lerp(0.04, 0.031, j / 12);
        if (on) b.ball(C(a) * R, 0.012 + j * 0.0185, S(a) * R, 0.0115, '#ffc93c', { n: 6, m: 5, flat: true });
        else b.ball(C(a) * R * 0.94, 0.012 + j * 0.0185, S(a) * R * 0.94, 0.007, '#e2c78c', { n: 5, m: 4, flat: true });
      }
    const c = part(b);
    pos(c, -0.115, 0.05, 0, 0, 0, -PI / 2 + 0.1);
    g.add(c);
    for (const [ry, l, k] of [
      [2.7, 0.21, '#a9cf6a'],
      [3.5, 0.23, '#8fbf52'],
      [3.1, 0.18, '#c3dd8a'],
    ]) {
      const m = M(leafG(l, 0.085, 0.24, 0.5), k, two);
      pos(m, -0.1, 0.03, 0, 0, ry, 0);
      g.add(m);
    }
    return g;
  },
  bunot() {
    const g = new T.Group(),
      hs = new T.SphereGeometry(0.14, 30, 16, 0, PI * 2, 0, PI * 0.52);
    crumple(hs, 0.018, 4);
    const o = G(M(hs, '#9a6a3a', two));
    const rim = M(new T.TorusGeometry(0.118, 0.022, 10, 34).rotateX(PI / 2), '#b98a52');
    rim.position.y = -0.004;
    const inn = M(new T.SphereGeometry(0.1, 26, 14, 0, PI * 2, 0, PI * 0.5), '#6b4325', two),
      wh = M(new T.TorusGeometry(0.096, 0.009, 8, 32).rotateX(PI / 2), '#fffaf0');
    wh.position.y = -0.012;
    o.add(rim, inn, wh);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        e = 0.25 + (i % 5) * 0.22,
        R = 0.138,
        f = M(limb(0.0036, 0.001, 0.05, 5), i % 2 ? '#c49a5e' : '#8a5c30');
      f.position.set(C(a) * C(e) * R, S(e) * R, S(a) * C(e) * R);
      f.rotation.set(S(i) * 1.2, a, 0.9 + 0.5 * S(i * 3));
      o.add(f);
    }
    pos(o, 0, 0.128, 0, PI - 0.62, 0.3, 0);
    g.add(o);
    return g;
  },
  damo() {
    const g = new T.Group(),
      r = rng(6),
      cs = ['#5fb04a', '#7cc455', '#4a9a40', '#9bd46a'];
    for (let i = 0; i < 64; i++) {
      const l = 0.1 + r() * 0.12,
        q = new T.ConeGeometry(0.0095, l, 4);
      q.scale(1, 1, 0.45);
      q.translate(0, l / 2, 0);
      const m = M(q, cs[i % 4]);
      pos(m, (r() - 0.5) * 0.15, r() * 0.075, (r() - 0.5) * 0.12, (r() - 0.5) * 2.7, r() * 6, (r() - 0.5) * 2.7);
      g.add(m);
    }
    const h = M(new T.SphereGeometry(0.1, 16, 10), '#6fb84f');
    h.scale.set(1.15, 0.5, 1);
    h.position.y = 0.045;
    g.add(h);
    return g;
  },
};
// ---------------------------------------------------------------- nareresiklo
const R = {
  bote() {
    const g = new T.Group();
    g.add(
      M(
        turned(
          [
            [0, 0],
            [0.046, 0.004],
            [0.052, 0.025],
            [0.047, 0.055],
            [0.052, 0.09],
            [0.048, 0.125],
            [0.052, 0.16],
            [0.049, 0.195],
            [0.028, 0.243],
            [0.0185, 0.258],
            [0.0185, 0.282],
          ],
          { seg: 28, smoothN: 40 },
        ),
        clear('#8fdcf7', 0.62),
      ),
    );
    const w = M(
      turned(
        [
          [0, 0.006],
          [0.043, 0.008],
          [0.044, 0.05],
          [0.04, 0.062],
          [0, 0.062],
        ],
        { seg: 22 },
      ),
      clear('#5cbfe8', 0.55),
    );
    g.add(w);
    g.add(
      wrap(
        0.053,
        0.056,
        0.098,
        (c, W, H) => {
          c.fillStyle = '#1f74d6';
          c.fillRect(0, 0, W, H);
          c.fillStyle = '#fff';
          for (let i = 0; i < 3; i++) {
            word(c, 'TUBIG', W * (0.17 + i / 3), H * 0.48, 78, '#fff', W * 0.29);
          }
          c.fillStyle = '#9fe0ff';
          c.fillRect(0, H * 0.82, W, H * 0.09);
        },
        { n: 3, w: 768, h: 150 },
      ),
    );
    const cp = M(cyl(0.022, 0.022, 0.024, 18), '#1f74d6');
    cp.position.y = 0.276;
    g.add(cp);
    return g;
  },
  dyaryo() {
    const g = new T.Group(),
      b = new Block(4);
    for (let i = 0; i < 7; i++)
      b.box(0.003 * S(i * 3), i * 0.0125, 0, 0.255, 0.0115, 0.185, i % 2 ? '#ece6d8' : '#f7f2e6', {
        ry: 0.03 * S(i * 5),
        flat: true,
        j: 0.05,
      });
    g.add(part(b));
    const f = face(
      0.252,
      0.182,
      (c, W, H) => {
        c.fillStyle = '#faf6ea';
        c.fillRect(0, 0, W, H);
        word(c, 'BALITA', W / 2, H * 0.15, 66, '#22262f', W * 0.9);
        c.fillStyle = '#22262f';
        c.fillRect(W * 0.05, H * 0.27, W * 0.9, 5);
        c.fillStyle = '#9fb3c4';
        c.fillRect(W * 0.05, H * 0.34, W * 0.42, H * 0.34);
        c.fillStyle = '#6f9c5a';
        c.beginPath();
        c.moveTo(W * 0.05, H * 0.68);
        c.lineTo(W * 0.2, H * 0.46);
        c.lineTo(W * 0.3, H * 0.58);
        c.lineTo(W * 0.38, H * 0.5);
        c.lineTo(W * 0.47, H * 0.68);
        c.fill();
        c.fillStyle = '#7d828c';
        for (let i = 0; i < 9; i++) c.fillRect(W * 0.52, H * (0.35 + i * 0.066), W * (i % 4 === 3 ? 0.28 : 0.42), 6);
        for (let i = 0; i < 4; i++) c.fillRect(W * 0.05, H * (0.74 + i * 0.062), W * 0.42, 6);
      },
      { w: 420, h: 304 },
    );
    pos(f, 0, 0.0885, 0, -PI / 2, 0, 0.03);
    g.add(f);
    for (const q of [
      [0.262, 0.094, 0.012, 0],
      [0.012, 0.094, 0.192, 0],
    ]) {
      const s = M(new T.BoxGeometry(q[0], q[1], q[2]), '#c98a4c');
      s.position.y = 0.0445;
      g.add(s);
    }
    const kn = M(new T.TorusGeometry(0.017, 0.005, 6, 14), '#c98a4c');
    pos(kn, 0.016, 0.098, 0, 1.1, 0.5, 0);
    const k2 = kn.clone();
    pos(k2, -0.016, 0.098, 0, 1.1, -0.5, 0);
    g.add(kn, k2);
    g.rotation.x = 0;
    return g;
  },
  karton() {
    const g = new T.Group(),
      c = '#cf9d62',
      d = '#b98549',
      w = 0.25,
      h = 0.17,
      q = 0.19,
      t = 0.006,
      b = new Block(3);
    b.box(0, 0, 0, w, t, q, d, { flat: true });
    for (const s of [-1, 1]) {
      b.box((s * w) / 2, 0, 0, t, h, q, c, { flat: true });
      b.box(0, 0, (s * q) / 2, w, h, t, s > 0 ? c : d, { flat: true });
    }
    g.add(part(b));
    for (const s of [-1, 1]) {
      const f = M(new T.BoxGeometry(0.1, t, q), c);
      f.geometry.translate(s * 0.05, 0, 0);
      pos(f, (s * w) / 2, h, 0, 0, 0, s * -0.55);
      g.add(f);
      const e = M(new T.BoxGeometry(w, t, 0.085), s > 0 ? '#d9ab72' : d);
      e.geometry.translate(0, 0, s * 0.0425);
      pos(e, 0, h, (s * q) / 2, s * 0.62, 0, 0);
      g.add(e);
    }
    const a = face(
      0.1,
      0.075,
      (x, W, H) => {
        x.strokeStyle = '#8a5a2c';
        x.lineWidth = 15;
        x.lineCap = x.lineJoin = 'round';
        for (const u of [0.28, 0.72]) {
          x.beginPath();
          x.moveTo(W * u, H * 0.86);
          x.lineTo(W * u, H * 0.18);
          x.moveTo(W * (u - 0.13), H * 0.38);
          x.lineTo(W * u, H * 0.16);
          x.lineTo(W * (u + 0.13), H * 0.38);
          x.stroke();
        }
      },
      { tr: true },
    );
    a.position.set(0.055, 0.085, q / 2 + 0.0045);
    g.add(a);
    const tp = M(new T.BoxGeometry(0.036, h * 0.98, 0.002), '#e9cf9e');
    tp.position.set(-0.06, h / 2, q / 2 + 0.004);
    g.add(tp);
    return g;
  },
  lata() {
    const g = new T.Group();
    g.add(M(cyl(0.058, 0.058, 0.13, 32), '#cfd6dd'));
    g.add(
      wrap(
        0.0592,
        0.104,
        0.013,
        (c, W, H) => {
          c.fillStyle = '#d8301f';
          c.fillRect(0, 0, W, H);
          c.fillStyle = '#ffd23c';
          c.fillRect(0, H * 0.7, W, H * 0.3);
          for (let i = 0; i < 2; i++) {
            const x = W * (0.25 + i * 0.5);
            word(c, 'SARDINAS', x, H * 0.24, 62, '#fff', W * 0.42);
            c.fillStyle = '#e9f1f6';
            c.beginPath();
            c.ellipse(x - 8, H * 0.52, 72, 25, 0, 0, 7);
            c.fill();
            c.beginPath();
            c.moveTo(x + 52, H * 0.52);
            c.lineTo(x + 100, H * 0.4);
            c.lineTo(x + 100, H * 0.64);
            c.closePath();
            c.fill();
            c.fillStyle = '#22303c';
            c.beginPath();
            c.arc(x - 50, H * 0.5, 6, 0, 7);
            c.fill();
          }
        },
        { n: 2, w: 768, h: 230 },
      ),
    );
    for (const y of [0.004, 0.126]) {
      const r = M(new T.TorusGeometry(0.0575, 0.0042, 7, 34).rotateX(PI / 2), '#e4e9ee');
      r.position.y = y;
      g.add(r);
    }
    const in0 = M(new T.CircleGeometry(0.053, 28).rotateX(-PI / 2), '#7a8590');
    in0.position.y = 0.1315;
    const lid = M(cyl(0.053, 0.053, 0.004, 28), '#e4e9ee');
    lid.geometry.translate(0, 0, 0.053);
    pos(lid, 0, 0.13, -0.054, -1.05, 0, 0);
    g.add(in0, lid);
    return g;
  },
  garapon() {
    const g = new T.Group();
    g.add(
      M(
        turned(
          [
            [0, 0],
            [0.06, 0.003],
            [0.068, 0.018],
            [0.069, 0.07],
            [0.068, 0.12],
            [0.056, 0.146],
            [0.05, 0.152],
            [0.05, 0.166],
          ],
          { seg: 32, smoothN: 40 },
        ),
        clear('#bfeaf2', 0.5),
      ),
    );
    g.add(
      M(
        turned(
          [
            [0, 0.006],
            [0.056, 0.008],
            [0.06, 0.02],
            [0.06, 0.03],
            [0, 0.034],
          ],
          { seg: 24 },
        ),
        clear('#c76b2e', 0.75),
      ),
    );
    const l = M(cyl(0.056, 0.056, 0.026, 30), '#e4473a');
    l.position.y = 0.16;
    const t = M(cyl(0.05, 0.055, 0.005, 30), '#f26a5c');
    t.position.y = 0.186;
    g.add(l, t);
    g.add(
      wrap(
        0.0702,
        0.058,
        0.055,
        (c, W, H) => {
          c.fillStyle = '#fff3cf';
          c.fillRect(0, 0, W, H);
          c.strokeStyle = '#c76b2e';
          c.lineWidth = 10;
          c.strokeRect(8, 8, W - 16, H - 16);
          word(c, 'PALAMAN', W / 2, H * 0.52, 62, '#c4461f', W * 0.84);
        },
        { w: 400, h: 150, a: 2.2, a0: -1.1 },
      ),
    );
    return g;
  },
  soda() {
    const g = new T.Group();
    const b = turned(
        [
          [0, 0],
          [0.034, 0.002],
          [0.045, 0.014],
          [0.045, 0.06],
          [0.04, 0.076],
          [0.045, 0.092],
          [0.045, 0.138],
          [0.036, 0.152],
          [0.034, 0.154],
        ],
        { seg: 30, smoothN: 50 },
      ),
      p = b.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y > 0.045 && y < 0.11) p.setX(i, p.getX(i) + 0.01 * S(((y - 0.045) / 0.065) * PI));
    }
    b.computeVertexNormals();
    g.add(M(b, '#ff7a1a'));
    g.add(
      wrap(
        0.0458,
        0.034,
        0.1,
        (c, W, H) => {
          c.fillStyle = '#ff7a1a';
          c.fillRect(0, 0, W, H);
          for (let i = 0; i < 3; i++) word(c, 'SODA', W * (0.17 + i / 3), H * 0.54, 74, '#fff', W * 0.28);
        },
        { n: 3, w: 640, h: 110 },
      ),
    );
    g.add(
      wrap(
        0.0458,
        0.034,
        0.018,
        (c, W, H) => {
          c.fillStyle = '#ff7a1a';
          c.fillRect(0, 0, W, H);
          c.fillStyle = '#ffd23c';
          for (let i = 0; i < 14; i++) {
            c.beginPath();
            c.arc((i * W) / 14 + 20, H * (0.4 + 0.24 * S(i * 2)), 11 + (i % 3) * 4, 0, 7);
            c.fill();
          }
        },
        { n: 3, w: 640, h: 110 },
      ),
    );
    const t = M(cyl(0.034, 0.036, 0.004, 26), '#dfe6ec');
    t.position.y = 0.152;
    const h = M(new T.CylinderGeometry(0.012, 0.012, 0.003, 14), '#3b424d');
    h.scale.set(1, 1, 1.5);
    h.position.set(0, 0.1575, 0.016);
    const tb = M(new T.TorusGeometry(0.009, 0.003, 6, 14).rotateX(PI / 2), '#aab4be');
    tb.position.set(0, 0.16, -0.008);
    g.add(t, h, tb);
    return g;
  },
  papel() {
    const g = new T.Group();
    for (let i = 0; i < 4; i++) {
      const s = new T.PlaneGeometry(0.2, 0.27, 10, 10),
        p = s.attributes.position;
      for (let j = 0; j < p.count; j++)
        p.setZ(j, 0.014 * S(p.getX(j) * 16 + i) + 0.02 * smooth(0.02, 0.135, p.getY(j)) * smooth(0, 0.1, p.getX(j)));
      s.computeVertexNormals();
      const m = new T.Mesh(
        s,
        toon({
          map:
            i === 3
              ? canvasTex(300, 405, (c, W, H) => {
                  c.fillStyle = '#fffdf6';
                  c.fillRect(0, 0, W, H);
                  c.strokeStyle = '#bcd2ec';
                  c.lineWidth = 3;
                  for (let y = 60; y < H; y += 34) {
                    c.beginPath();
                    c.moveTo(0, y);
                    c.lineTo(W, y);
                    c.stroke();
                  }
                  c.strokeStyle = '#f09a9a';
                  c.beginPath();
                  c.moveTo(46, 0);
                  c.lineTo(46, H);
                  c.stroke();
                  c.strokeStyle = '#27468f';
                  c.lineWidth = 5;
                  c.lineCap = 'round';
                  for (let k = 0; k < 8; k++) {
                    c.beginPath();
                    for (let x = 58; x < 270 - (k % 3) * 40; x += 5)
                      c.lineTo(x, 50 + k * 34 + 8 * S(x * 0.33 + k) * C(x * 0.11));
                    c.stroke();
                  }
                })
              : null,
          color: i === 3 ? '#ffffff' : ['#efe9da', '#f7f2e6', '#fffdf6'][i],
          side: T.DoubleSide,
          rim: 0.1,
        }),
      );
      m.castShadow = m.receiveShadow = true;
      pos(m, (i - 1.5) * 0.01, 0.012 + i * 0.01, 0, -PI / 2, 0, (i - 1.5) * 0.13);
      g.add(m);
    }
    return g;
  },
  toyo() {
    const g = new T.Group();
    g.add(
      M(
        turned(
          [
            [0, 0],
            [0.04, 0.003],
            [0.045, 0.014],
            [0.045, 0.145],
            [0.038, 0.172],
            [0.018, 0.205],
            [0.016, 0.24],
          ],
          { seg: 28, smoothN: 40 },
        ),
        toon({ color: '#5a2c17', rim: 2.4 }),
      ),
    );
    g.add(
      wrap(
        0.0462,
        0.078,
        0.042,
        (c, W, H) => {
          c.fillStyle = '#ffd23c';
          c.fillRect(0, 0, W, H);
          c.fillStyle = '#d8301f';
          c.fillRect(0, 0, W, H * 0.16);
          c.fillRect(0, H * 0.84, W, H * 0.16);
          for (let i = 0; i < 2; i++) word(c, 'TOYO', W * (0.25 + i * 0.5), H * 0.52, 104, '#8d1d10', W * 0.42);
        },
        { n: 2, w: 512, h: 190 },
      ),
    );
    const c = M(cyl(0.019, 0.019, 0.026, 18), '#d8301f');
    c.position.y = 0.236;
    g.add(c);
    return g;
  },
  kaldero() {
    const g = new T.Group(),
      m = '#b9c2cb';
    const p0 = turned(
        [
          [0, 0],
          [0.088, 0.002],
          [0.108, 0.024],
          [0.112, 0.09],
          [0.108, 0.124],
          [0.122, 0.13],
        ],
        { seg: 34, smoothN: 34 },
      ),
      p = p0.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        d = Math.hypot(x - 0.075, y - 0.062, z - 0.085);
      if (d < 0.05) {
        const k = 0.02 * (1 - d / 0.05);
        p.setXYZ(i, x - k, y, z - k);
      }
    }
    p0.computeVertexNormals();
    g.add(M(p0, m, two));
    for (const s of [-1, 1])
      g.add(pos(M(new T.TorusGeometry(0.026, 0.0085, 8, 16, PI), '#98a3ad'), s * 0.117, 0.1, 0, 0, 0, (s * -PI) / 2));
    const l = M(
      turned(
        [
          [0.118, 0],
          [0.108, 0.018],
          [0.05, 0.038],
          [0, 0.042],
        ],
        { seg: 32 },
      ),
      '#d3dae0',
      two,
    );
    const kn = M(ball(0.017, 12, 10), '#3b424d');
    kn.position.y = 0.054;
    const L = G(l, kn);
    pos(L, -0.03, 0.136, 0.0, 0, 0, 0.2);
    g.add(L);
    const h = M(new T.CircleGeometry(0.013, 12), '#22262f');
    pos(h, 0.022, 0.05, 0.1135, 0, 0.2, 0);
    g.add(h);
    return g;
  },
  kuwaderno() {
    const g = new T.Group(),
      b = new Block(6);
    b.box(0, 0.004, 0, 0.18, 0.02, 0.235, '#fffaf0', { flat: true });
    b.box(0, 0, 0, 0.19, 0.005, 0.245, '#2f7fd0', { flat: true });
    g.add(part(b));
    const c = face(
      0.19,
      0.245,
      (x, W, H) => {
        x.fillStyle = '#2f7fd0';
        x.fillRect(0, 0, W, H);
        x.fillStyle = '#ffd23c';
        for (let i = 0; i < 5; i++) x.fillRect(0, H * 0.76 + i * 15, W, 7);
        x.fillStyle = '#fffdf6';
        x.fillRect(W * 0.17, H * 0.2, W * 0.66, H * 0.3);
        word(x, 'NOTEBOOK', W / 2, H * 0.29, 33, '#1b2a4a', W * 0.58);
        x.fillStyle = '#9fb0c4';
        x.fillRect(W * 0.24, H * 0.38, W * 0.52, 4);
        x.fillRect(W * 0.24, H * 0.44, W * 0.52, 4);
      },
      { w: 320, h: 412 },
    );
    pos(c, 0, 0.0255, 0, -PI / 2, 0, 0);
    g.add(c);
    for (let i = 0; i < 11; i++) {
      const r = M(new T.TorusGeometry(0.0125, 0.0022, 6, 14).rotateY(0), '#9aa5af');
      pos(r, -0.095, 0.013, -0.105 + i * 0.021);
      g.add(r);
    }
    return g;
  },
};
// ---------------------------------------------------------------- residual
const pouch = (w, h, d, col, draw, o = {}) => {
  const g = new T.Group(),
    s = new T.PlaneGeometry(w, h, 18, 18),
    f = (sg) => {
      const q = s.clone(),
        p = q.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = (p.getX(i) / w) * 2,
          v = (p.getY(i) / h) * 2,
          e = Math.max(0, 1 - Math.abs(u) ** 3) * Math.max(0, 1 - Math.abs(v) ** (o.open && v > 0 ? 40 : 4));
        p.setZ(i, sg * d * e ** 0.55 * (1 + 0.1 * S(u * 7 + v * 5 + sg)) + 0.004 * S(u * 23) * (1 - e));
        if (o.wave) p.setY(i, p.getY(i) + 0.004 * S(u * 30) * smooth(0.9, 1, Math.abs(v)));
      }
      q.computeVertexNormals();
      return q;
    };
  const a = new T.Mesh(f(1), toon({ map: canvasTex(320, Math.round((320 * h) / w), draw), rim: 0.8 })),
    b = M(f(-1), col, { side: T.BackSide });
  a.castShadow = true;
  const i1 = M(f(0.94), '#cfd6dd', { side: T.BackSide }),
    i2 = M(f(-0.94), '#e6ebf0');
  g.add(a, b, i1, i2);
  g.children.forEach((m) => {
    m.position.y = h / 2;
  });
  return g;
};
const X = {
  tsitsirya() {
    const g = pouch(
      0.2,
      0.27,
      0.044,
      '#7a3fb5',
      (c, W, H) => {
        const k = c.createLinearGradient(0, 0, 0, H);
        k.addColorStop(0, '#8f4fd0');
        k.addColorStop(1, '#5f2a96');
        c.fillStyle = k;
        c.fillRect(0, 0, W, H);
        c.fillStyle = '#d9c4f2';
        c.fillRect(0, 0, W, H * 0.055);
        c.fillRect(0, H * 0.945, W, H * 0.055);
        c.fillStyle = '#ffd23c';
        c.beginPath();
        c.ellipse(W / 2, H * 0.36, W * 0.42, H * 0.15, -0.14, 0, 7);
        c.fill();
        c.save();
        c.translate(W / 2, H * 0.365);
        c.rotate(-0.14);
        word(c, 'KROPEK', 0, 0, 60, '#c4281a', W * 0.74);
        c.restore();
        for (const [x, y, r] of [
          [0.32, 0.68, 34],
          [0.6, 0.64, 40],
          [0.48, 0.8, 36],
          [0.74, 0.8, 28],
        ]) {
          c.fillStyle = '#ffb347';
          c.beginPath();
          c.ellipse(W * x, H * y, r, r * 0.72, x * 4, 0, 7);
          c.fill();
          c.strokeStyle = '#d98a1c';
          c.lineWidth = 4;
          c.stroke();
        }
      },
      { open: true, wave: true },
    );
    return g;
  },
  kendi() {
    const g = new T.Group(),
      c1 = '#e8407a',
      c2 = '#ffd0df';
    const m = new T.CylinderGeometry(0.048, 0.048, 0.09, 14, 6, true).rotateZ(PI / 2);
    crumple(m, 0.12, 5);
    m.scale(1, 0.62, 1);
    g.add(pos(M(m, c1, two), 0, 0.055, 0));
    for (const s of [-1, 1]) {
      const f = new T.CylinderGeometry(0.066, 0.01, 0.08, 16, 3, true),
        p = f.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getZ(i), p.getX(i));
        p.setY(i, p.getY(i) + 0.008 * S(a * 8));
        const k = 1 + 0.16 * S(a * 8);
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k * 0.55);
      }
      f.computeVertexNormals();
      f.rotateZ((-s * PI) / 2);
      g.add(pos(M(f, c1, two), s * 0.085, 0.055, 0));
      const n = M(new T.TorusGeometry(0.017, 0.007, 8, 16).rotateY(PI / 2), c2);
      pos(n, s * 0.05, 0.055, 0);
      g.add(n);
    }
    for (let i = 0; i < 3; i++) {
      const r = M(new T.TorusGeometry(0.0475, 0.0055, 6, 22).rotateY(PI / 2), c2);
      r.scale.set(1, 0.64, 1.02);
      pos(r, -0.026 + i * 0.026, 0.055, 0, 0, 0, 0.12);
      g.add(r);
    }
    return g;
  },
  sachet() {
    const g = pouch(0.135, 0.185, 0.013, '#12a59a', (c, W, H) => {
      c.fillStyle = '#12a59a';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#bff0ea';
      c.fillRect(0, 0, W, H * 0.07);
      c.fillRect(0, H * 0.93, W, H * 0.07);
      word(c, 'SHAMPOO', W / 2, H * 0.24, 54, '#fff', W * 0.84);
      c.fillStyle = '#e8fffb';
      for (const [x, y, r] of [
        [0.34, 0.6, 50],
        [0.62, 0.52, 40],
        [0.6, 0.74, 32],
        [0.32, 0.8, 22],
        [0.8, 0.66, 18],
      ]) {
        c.beginPath();
        c.arc(W * x, H * y, r, 0, 7);
        c.fill();
      }
      c.fillStyle = '#12a59a';
      for (const [x, y, r] of [
        [0.31, 0.57, 10],
        [0.6, 0.49, 8],
      ]) {
        c.beginPath();
        c.arc(W * x, H * y, r, 0, 7);
        c.fill();
      }
    });
    const t = M(new T.CircleGeometry(0.03, 3), '#e6ebf0', two);
    pos(t, 0.056, 0.172, 0.012, 0, 0.4, 0.6);
    g.add(t);
    const d = M(ball(0.012, 12, 8), '#bff0ea');
    d.scale.set(1.5, 0.45, 1);
    d.position.set(0.075, 0.006, 0.03);
    g.add(d);
    return g;
  },
  diaper() {
    const g = new T.Group(),
      sh = new T.Shape();
    sh.moveTo(-0.135, 0.205);
    sh.lineTo(0.135, 0.205);
    sh.quadraticCurveTo(0.142, 0.15, 0.118, 0.128);
    sh.bezierCurveTo(0.06, 0.115, 0.052, 0.04, 0.07, 0.006);
    sh.quadraticCurveTo(0, -0.012, -0.07, 0.006);
    sh.bezierCurveTo(-0.052, 0.04, -0.06, 0.115, -0.118, 0.128);
    sh.quadraticCurveTo(-0.142, 0.15, -0.135, 0.205);
    const e = new T.ExtrudeGeometry(sh, {
      depth: 0.03,
      bevelEnabled: true,
      bevelSize: 0.016,
      bevelThickness: 0.018,
      bevelSegments: 4,
      curveSegments: 18,
    });
    e.translate(0, 0.016, -0.015);
    g.add(M(e, '#fbfdff'));
    g.add(pos(M(rbox(0.262, 0.03, 0.078, 0.012, 3), '#bfe3f7'), 0, 0.206, 0));
    for (const s of [-1, 1]) {
      g.add(pos(M(rbox(0.07, 0.036, 0.012, 0.005), '#5fb7e8'), s * 0.14, 0.18, 0.034, 0, s * 0.35, s * -0.2));
      for (let i = 0; i < 4; i++)
        g.add(
          pos(
            M(limb(0.0036, 0.0036, 0.03, 6), '#d3e2ee'),
            s * (0.066 + 0.01 * i * i * 0.6),
            0.045 + i * 0.028,
            0.0335,
            0,
            0,
            s * (1.2 - i * 0.12),
          ),
        );
    }
    const st = (x, y, c) => {
      const q = new T.Shape();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * PI * 2 + PI / 2,
          r = i % 2 ? 0.0075 : 0.0165;
        q[i ? 'lineTo' : 'moveTo'](C(a) * r, S(a) * r);
      }
      g.add(pos(M(new T.ShapeGeometry(q), c), x, y, 0.0345));
    };
    st(-0.04, 0.16, '#ffb01f');
    st(0.044, 0.15, '#5fb7e8');
    st(0.0, 0.11, '#ff8fb0');
    return g;
  },
  styro() {
    const g = new T.Group(),
      w = '#fbfbf7',
      d = '#e7e7df';
    const box = (h) => {
      const q = turned(
        [
          [0.0, 0],
          [0.095, 0],
          [0.108, 0.01],
          [0.128, h],
          [0.136, h + 0.004],
        ],
        { seg: 4, smoothN: 26 },
      );
      q.rotateY(PI / 4);
      const p = q.attributes.position;
      for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * 1.15);
      q.computeVertexNormals();
      return q;
    };
    const lo = M(box(0.046), w, two);
    g.add(lo);
    const L = G(M(box(0.04).rotateX(PI), w, two));
    L.children[0].position.set(0, 0.046, 0.098);
    pos(L, 0, 0.05, -0.098, -1.2, 0, 0);
    g.add(L);
    const st = M(new T.SphereGeometry(0.052, 14, 8), '#b5652f');
    st.scale.set(1.2, 0.14, 0.9);
    st.position.set(0.02, 0.008, 0.0);
    const s2 = st.clone();
    s2.scale.set(0.5, 0.12, 0.6);
    s2.position.set(-0.055, 0.008, 0.035);
    g.add(st, s2);
    for (let i = 0; i < 5; i++) {
      const r = M(ball(0.0065, 6, 5), '#fffdf4');
      r.position.set(-0.05 + 0.03 * i, 0.014, 0.03 * S(i * 4));
      g.add(r);
    }
    const ln = M(new T.BoxGeometry(0.004, 0.03, 0.13), d);
    ln.position.set(-0.004, 0.022, 0.0);
    g.add(ln);
    return g;
  },
  straw() {
    const g = new T.Group();
    const one = (c, x, z, ry, rz) => {
      const q = new T.Group(),
        a = [
          [0, 0, 0],
          [0, 0.15, 0],
          [0.006, 0.17, 0],
          [0.058, 0.212, 0],
        ];
      q.add(M(tube(a, 0.0105, 44, 12), '#fffdf6'));
      for (let i = 0; i < 12; i++) {
        const r = M(new T.TorusGeometry(0.0108, 0.0022, 6, 16).rotateX(PI / 2), c);
        pos(r, 0, 0.008 + i * 0.0125, 0, 0.4, 0, 0.35);
        q.add(r);
      }
      for (let i = 0; i < 4; i++) {
        const r = M(new T.TorusGeometry(0.012, 0.002, 6, 16).rotateX(PI / 2), c);
        pos(r, 0.0015 + i * 0.004, 0.152 + i * 0.006, 0, 0, 0, -0.25 * i);
        q.add(r);
      }
      pos(q, x, 0.012, z, 0, ry, rz);
      return q;
    };
    g.add(
      one('#e4473a', -0.045, 0.01, 0.3, 0.42),
      one('#1f74d6', 0.035, -0.01, 0.0, -0.1),
      one('#2a9d5c', 0.0, 0.025, 2.6, 0.2),
    );
    return g;
  },
  basopapel() {
    const g = new T.Group();
    g.add(M(new T.CylinderGeometry(0.056, 0.04, 0.135, 32, 1, true).translate(0, 0.0675, 0), '#fffdf6', two));
    const bt = M(cyl(0.04, 0.04, 0.004, 26), '#efe9da');
    const rm = M(new T.TorusGeometry(0.056, 0.005, 8, 34).rotateX(PI / 2), '#fffdf6');
    rm.position.y = 0.135;
    const cf = M(cyl(0.053, 0.053, 0.002, 26), '#9a5a2c');
    cf.position.y = 0.03;
    cf.scale.setScalar(0.8);
    g.add(bt, rm, cf);
    g.add(
      wrap(
        0.0445,
        0.066,
        0.036,
        (c, W, H) => {
          c.fillStyle = '#ef7d3a';
          c.fillRect(0, 0, W, H);
          for (let i = 0; i < 2; i++) {
            word(c, 'SOPAS', W * (0.25 + i * 0.5), H * 0.4, 78, '#fff', W * 0.4);
            c.strokeStyle = '#ffe3c2';
            c.lineWidth = 8;
            for (let k = -1; k < 2; k++) {
              c.beginPath();
              for (let y = 0; y < 34; y += 3) c.lineTo(W * (0.25 + i * 0.5) + k * 34 + 7 * S(y * 0.25), H * 0.92 - y);
              c.stroke();
            }
          }
        },
        { n: 2, w: 560, h: 190, r2: 0.0528 },
      ),
    );
    const s = M(
      tube(
        [
          [0.02, 0.02, 0],
          [0.05, 0.14, 0.01],
          [0.066, 0.19, 0.012],
        ],
        0.004,
        12,
        6,
      ),
      '#c98a4c',
    );
    g.add(s);
    return g;
  },
  tasa() {
    const g = new T.Group(),
      c = '#f4f7fb',
      a = new T.CylinderGeometry(0.06, 0.05, 0.1, 40, 8, true),
      p = a.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const an = Math.atan2(p.getX(i), p.getZ(i)),
        y = p.getY(i),
        cut = 0.045 - 0.075 * smooth(0.85, 0.1, Math.abs(an - 0.55)) + 0.012 * S(an * 13);
      if (y > cut) p.setY(i, cut);
    }
    a.computeVertexNormals();
    g.add(pos(M(a, c, two), 0, 0.05, 0));
    g.add(M(cyl(0.05, 0.05, 0.006, 30), c));
    g.add(pos(M(new T.TorusGeometry(0.03, 0.0085, 10, 22, PI * 1.05), c), -0.058, 0.05, 0, 0, 0, PI / 2));
    {
      const r = M(new T.CylinderGeometry(0.0548, 0.053, 0.014, 40, 1, true), '#2f7fd0', two);
      r.position.y = 0.026;
      g.add(r);
    }
    const sh = (x, z, ry, s) => {
      const q = new T.Shape();
      q.moveTo(-0.03, 0);
      q.lineTo(0.026, -0.006);
      q.lineTo(0.034, 0.024);
      q.lineTo(0.004, 0.044);
      q.lineTo(-0.022, 0.03);
      q.closePath();
      const e = new T.ExtrudeGeometry(q, { depth: 0.007, bevelEnabled: false });
      const m = M(e, c);
      m.scale.setScalar(s);
      pos(m, x, 0.004, z, -PI / 2 + 0.12, 0, ry);
      return m;
    };
    g.add(sh(0.092, 0.03, 0.4, 1.1), sh(0.06, 0.085, 2.2, 0.8), sh(0.112, -0.03, 3.6, 0.6));
    return g;
  },
  tetra() {
    const g = new T.Group(),
      w = 0.088,
      h = 0.145,
      d = 0.056;
    g.add(pos(M(rbox(w, h, d, 0.004, 2), '#ffb01f'), 0, h / 2, 0));
    const f = (dr) => (c, W, H) => {
      c.fillStyle = '#ffb01f';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#2f9e5b';
      c.fillRect(0, 0, W, H * 0.16);
      dr?.(c, W, H);
    };
    const a = face(
      w * 0.98,
      h * 0.98,
      f((c, W, H) => {
        word(c, 'JUICE', W / 2, H * 0.29, 68, '#fff', W * 0.88);
        c.fillStyle = '#ffd84a';
        c.beginPath();
        c.ellipse(W * 0.5, H * 0.63, W * 0.3, H * 0.155, -0.5, 0, 7);
        c.fill();
        c.strokeStyle = '#e88a12';
        c.lineWidth = 7;
        c.stroke();
        c.fillStyle = '#3f9a4c';
        c.beginPath();
        c.ellipse(W * 0.74, H * 0.47, W * 0.14, H * 0.045, -0.7, 0, 7);
        c.fill();
      }),
    );
    a.position.set(0, h / 2, d / 2 + 0.0012);
    g.add(a);
    const s = face(d * 0.96, h * 0.98, f());
    pos(s, w / 2 + 0.0012, h / 2, 0, 0, PI / 2, 0);
    const t = s.clone();
    pos(t, -w / 2 - 0.0012, h / 2, 0, 0, -PI / 2, 0);
    g.add(s, t);
    const top = M(new T.BoxGeometry(w * 0.98, 0.002, d * 0.98), '#2f9e5b');
    top.position.y = h + 0.001;
    g.add(top);
    const st = M(
      tube(
        [
          [0.022, h - 0.02, 0.006],
          [0.024, h + 0.045, 0.006],
          [0.03, h + 0.052, 0.008],
          [0.056, h + 0.068, 0.012],
        ],
        0.0052,
        26,
        8,
      ),
      '#fffdf6',
    );
    g.add(st);
    return g;
  },
  supot() {
    const g = new T.Group(),
      a = turned(
        [
          [0, 0],
          [0.09, 0.008],
          [0.118, 0.06],
          [0.112, 0.12],
          [0.07, 0.165],
          [0.05, 0.18],
        ],
        { seg: 34, smoothN: 26 },
      );
    crumple(a, 0.055, 9);
    a.scale(1.1, 1, 0.85);
    g.add(M(a, toon({ color: '#e9f2f4', transparent: true, opacity: 0.86, side: T.DoubleSide, rim: 2 })));
    for (const s of [-1, 1]) {
      const h = M(
        new T.TorusGeometry(0.046, 0.012, 8, 20, PI * 1.05),
        toon({ color: '#f4fafb', transparent: true, opacity: 0.92, rim: 2 }),
      );
      h.scale.set(1, 1.3, 0.5);
      pos(h, s * 0.044, 0.172, 0, 0, s * 0.5, s * 0.22);
      g.add(h);
    }
    const sm = [
      ['#a9703a', 0.055, 0.075, 0.084],
      ['#8a5a2c', -0.045, 0.055, 0.09],
      ['#c98a4c', 0.01, 0.105, 0.092],
    ];
    for (const [c, x, y, z] of sm) {
      const m = M(new T.SphereGeometry(0.018, 10, 8), c);
      m.scale.set(1.5, 0.8, 0.25);
      m.position.set(x, y, z);
      g.add(m);
    }
    return g;
  },
  sipilyo() {
    const g = new T.Group();
    const h = tube(
      [
        [-0.135, 0.018, 0],
        [-0.05, 0.02, 0],
        [0.03, 0.024, 0],
        [0.085, 0.02, 0],
        [0.135, 0.022, 0],
      ],
      0.0115,
      40,
      10,
    );
    h.scale(1, 0.75, 1);
    g.add(M(h, '#2f9fd8'));
    const hd = M(rbox(0.064, 0.012, 0.024, 0.005), '#2f9fd8');
    hd.position.set(0.112, 0.022, 0);
    g.add(hd);
    const r = rng(3);
    for (let i = 0; i < 8; i++)
      for (let k = 0; k < 3; k++) {
        const b = M(limb(0.0038, 0.003, 0.032, 5), i % 3 === 1 ? '#5fc3ee' : '#fdfdf8');
        pos(
          b,
          0.086 + i * 0.0075,
          0.026,
          (k - 1) * 0.0075,
          (k - 1) * 0.55 + (r() - 0.5) * 0.5,
          0,
          (i - 3.5) * -0.16 + (r() - 0.5) * 0.5,
        );
        g.add(b);
      }
    const gp = M(rbox(0.09, 0.014, 0.018, 0.006), '#fffdf6');
    gp.position.set(-0.075, 0.024, 0);
    g.add(gp);
    g.scale.setScalar(1.05);
    return g;
  },
  basahan() {
    const g = new T.Group(),
      cs = ['#e4473a', '#ffc93c', '#2f7fd0', '#3fae5a', '#e8577e', '#fff3df'];
    for (let i = 6; i > 0; i--) {
      const q = new T.CylinderGeometry(0.0235 * i, 0.0245 * i, 0.016 + 0.003 * (6 - i), 34, 1);
      const p = q.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const a = Math.atan2(p.getX(j), p.getZ(j));
        if (i === 6) {
          const k = 1 + 0.07 * S(a * 9) + 0.05 * S(a * 23);
          p.setX(j, p.getX(j) * k);
          p.setZ(j, p.getZ(j) * k);
        }
        p.setY(j, p.getY(j) + 0.016 * S(p.getX(j) * 24) + 0.012 * S(p.getZ(j) * 30));
      }
      q.computeVertexNormals();
      g.add(pos(M(q, cs[i - 1]), 0, 0.022 + (6 - i) * 0.002, 0));
    }
    for (let i = 0; i < 20; i++) {
      const a = i * 0.314,
        t = M(limb(0.0042, 0.0025, 0.034, 5), cs[i % 6]);
      pos(t, C(a) * 0.14, 0.014, S(a) * 0.14, 0, -a, -PI / 2 + 0.35 * S(i * 3));
      g.add(t);
    }
    for (const [x, z, r] of [
      [0.062, 0.05, 0.02],
      [-0.07, -0.02, 0.015],
    ]) {
      const h = M(new T.CircleGeometry(r, 9).rotateX(-PI / 2), '#4a3a30');
      h.position.set(x, 0.046, z);
      g.add(h);
    }
    return g;
  },
};
// ---------------------------------------------------------------- espesyal
const E = {
  baterya() {
    const g = new T.Group();
    const one = (x, z, ry, up, rust) => {
      const q = new T.Group();
      q.add(M(cyl(0.03, 0.03, 0.125, 26), '#22262f'));
      const t = M(cyl(0.0305, 0.0305, 0.04, 26), '#f2a81c');
      t.position.y = 0.086;
      const c = M(cyl(0.011, 0.011, 0.012, 16), '#d7dde4');
      c.position.y = 0.125;
      const e = M(cyl(0.028, 0.028, 0.002, 22), '#c9d1d8');
      e.position.y = 0.125;
      q.add(t, c, e);
      q.add(
        wrap(
          0.0308,
          0.05,
          0.028,
          (x2, W, H) => {
            x2.fillStyle = '#22262f';
            x2.fillRect(0, 0, W, H);
            for (let i = 0; i < 2; i++) {
              const X0 = W * (0.25 + i * 0.5);
              x2.fillStyle = '#ffd23c';
              x2.beginPath();
              x2.moveTo(X0 + 14, H * 0.08);
              x2.lineTo(X0 - 30, H * 0.56);
              x2.lineTo(X0 - 2, H * 0.56);
              x2.lineTo(X0 - 14, H * 0.94);
              x2.lineTo(X0 + 32, H * 0.42);
              x2.lineTo(X0 + 4, H * 0.42);
              x2.closePath();
              x2.fill();
            }
          },
          { n: 2, w: 420, h: 150 },
        ),
      );
      if (rust) {
        for (let i = 0; i < 7; i++) {
          const m = M(ball(0.01 + 0.004 * S(i * 4), 8, 6), i % 2 ? '#7fd6a2' : '#c9f0d4');
          m.position.set(C(i * 1.1) * 0.02, 0.124 + 0.004 * S(i * 7), S(i * 1.1) * 0.02);
          q.add(m);
        }
      }
      if (up) pos(q, x, 0, z, 0, ry, 0);
      else pos(q, x, 0.03, z, 0, ry, PI / 2);
      return q;
    };
    g.add(one(-0.04, 0, 0.3, true, true), one(0.11, 0.045, -0.35, false, false));
    g.position.x = 0;
    return g;
  },
  bumbilya() {
    const g = new T.Group(),
      w = toon({ color: '#eef3f4', rim: 2.0 }),
      p = [];
    for (let i = 0; i <= 90; i++) {
      const u = i / 90,
        a = u * PI * 7;
      const r = 0.05 * S(PI * (0.14 + 0.72 * u)) ** 0.6;
      p.push([C(a) * r, 0.112 + u * 0.118, S(a) * r]);
    }
    g.add(M(tube(p, 0.0135, 200, 9), w));
    g.add(
      M(
        turned(
          [
            [0, 0.05],
            [0.022, 0.05],
            [0.036, 0.064],
            [0.046, 0.092],
            [0.046, 0.108],
            [0, 0.112],
          ],
          { seg: 28 },
        ),
        '#fbfdff',
      ),
    );
    const s = M(cyl(0.021, 0.019, 0.044, 20), '#b9c2cb');
    s.position.y = 0.008;
    g.add(s);
    for (let i = 0; i < 4; i++) {
      const r = M(new T.TorusGeometry(0.0215, 0.0032, 6, 22).rotateX(PI / 2), '#8f98a3');
      pos(r, 0, 0.014 + i * 0.0105, 0, 0.07, 0, 0);
      g.add(r);
    }
    const t = M(cyl(0.01, 0.008, 0.01, 14), '#22262f');
    g.add(t);
    for (const [x, y, z] of [
      [0.028, 0.222, 0.024],
      [-0.03, 0.216, 0.02],
      [0, 0.12, 0.05],
    ]) {
      const k = M(ball(0.014, 10, 8), toon({ color: '#6b6f7a', transparent: true, opacity: 0.65 }));
      k.position.set(x, y, z);
      g.add(k);
    }
    return g;
  },
  ilaw() {
    const g = new T.Group(),
      L = 0.46;
    const tb = M(cyl(0.024, 0.024, L, 22), toon({ color: '#f1f6f7', rim: 2 }));
    const q = G(tb);
    for (const y of [0, L]) {
      const c = M(cyl(0.0255, 0.0255, 0.032, 22), '#b9c2cb');
      c.position.y = y - (y ? 0.022 : 0.01);
      q.add(c);
      const d = M(cyl(0.0246, 0.0246, 0.05, 22), toon({ color: '#4b4f5a', transparent: true, opacity: 0.7 }));
      d.position.y = y ? L - 0.072 : 0.022;
      q.add(d);
      for (const s of [-1, 1]) {
        const n = M(cyl(0.003, 0.003, 0.016, 8), '#e4c25a');
        n.position.set(s * 0.009, y ? L + 0.01 : -0.026, 0);
        q.add(n);
      }
    }
    pos(q, (-L / 2) * C(0.62), 0.03, 0, 0, 0, -PI / 2 + 0.62);
    g.add(q);
    return g;
  },
  pintura() {
    const g = new T.Group();
    g.add(M(cyl(0.084, 0.084, 0.15, 34), '#d7dde4'));
    g.add(
      wrap(
        0.0852,
        0.11,
        0.018,
        (c, W, H) => {
          c.fillStyle = '#fffdf6';
          c.fillRect(0, 0, W, H);
          c.fillStyle = '#2f7fd0';
          c.fillRect(0, H * 0.6, W, H * 0.4);
          for (let i = 0; i < 2; i++) {
            word(c, 'PINTURA', W * (0.25 + i * 0.5), H * 0.32, 74, '#1b2a4a', W * 0.42);
            c.fillStyle = '#ffd23c';
            c.beginPath();
            c.arc(W * (0.25 + i * 0.5), H * 0.8, 24, 0, 7);
            c.fill();
          }
        },
        { n: 2, w: 768, h: 230 },
      ),
    );
    const r = M(new T.TorusGeometry(0.08, 0.0075, 8, 38).rotateX(PI / 2), '#e4e9ee');
    r.position.y = 0.151;
    const p = M(cyl(0.074, 0.074, 0.004, 30), '#2f7fd0');
    p.position.y = 0.146;
    g.add(r, p);
    for (const [a, l] of [
      [0.95, 0.05],
      [1.15, 0.08],
      [1.36, 0.045],
      [1.58, 0.066],
    ]) {
      const d = M(limb(0.0085, 0.0105, l, 8), '#2f7fd0');
      pos(d, S(a) * 0.087, 0.15, C(a) * 0.087, PI, 0, 0);
      g.add(d);
    }
    const l = G(M(cyl(0.08, 0.08, 0.008, 32), '#cfd6dd'));
    const bl = M(new T.SphereGeometry(0.05, 14, 8), '#2f7fd0');
    bl.scale.set(1.1, 0.1, 0.8);
    bl.position.y = 0.01;
    l.add(bl);
    pos(l, 0.105, 0.07, -0.05, 0.35, 0, -1.15);
    g.add(l);
    const h = M(new T.TorusGeometry(0.092, 0.0036, 6, 30, PI), '#9aa5af');
    pos(h, 0, 0.12, 0, 0.85, 0, 0);
    g.add(h);
    return g;
  },
  spray() {
    const g = new T.Group();
    g.add(M(cyl(0.043, 0.043, 0.2, 30), '#d8301f'));
    g.add(
      wrap(
        0.044,
        0.14,
        0.026,
        (c, W, H) => {
          c.fillStyle = '#d8301f';
          c.fillRect(0, 0, W, H);
          c.fillStyle = '#fffdf6';
          c.fillRect(0, H * 0.3, W, H * 0.46);
          for (let i = 0; i < 2; i++) {
            const x = W * (0.25 + i * 0.5);
            word(c, 'SPRAY', x, H * 0.16, 62, '#fff', W * 0.4);
            const y = H * 0.53;
            c.strokeStyle = '#22262f';
            c.lineWidth = 6;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(x - 24, y);
            c.lineTo(x + 26, y - 5);
            for (const k of [-1, 0, 1]) {
              c.moveTo(x + k * 13, y);
              c.lineTo(x + k * 20 - 8, y + 26);
              c.moveTo(x + k * 13, y);
              c.lineTo(x + k * 18 + 8, y - 26);
            }
            c.moveTo(x - 24, y);
            c.lineTo(x - 42, y + 12);
            c.stroke();
            c.strokeStyle = '#e4473a';
            c.lineWidth = 10;
            c.beginPath();
            c.arc(x, y, 44, 0, 7);
            c.moveTo(x - 31, y - 31);
            c.lineTo(x + 31, y + 31);
            c.stroke();
          }
        },
        { n: 2, w: 512, h: 268 },
      ),
    );
    const s = M(
      turned(
        [
          [0.043, 0.198],
          [0.041, 0.212],
          [0.022, 0.226],
          [0.018, 0.23],
          [0.018, 0.236],
        ],
        { seg: 28 },
      ),
      '#d7dde4',
    );
    const n = M(rbox(0.03, 0.03, 0.03, 0.006), '#fffdf6');
    n.position.set(0, 0.252, 0);
    const h = M(new T.CylinderGeometry(0.005, 0.005, 0.012, 10).rotateX(PI / 2), '#22262f');
    h.position.set(0, 0.254, 0.018);
    g.add(s, n, h);
    return g;
  },
  cellphone() {
    const g = new T.Group(),
      q = new T.Group();
    q.add(M(rbox(0.11, 0.215, 0.017, 0.008, 3), '#23262f'));
    const s = face(
      0.098,
      0.19,
      (c, W, H) => {
        c.fillStyle = '#33415a';
        c.fillRect(0, 0, W, H);
        c.strokeStyle = '#dfe9f2';
        c.lineWidth = 3;
        const o = [W * 0.7, H * 0.26];
        for (let i = 0; i < 13; i++) {
          const a = i * 0.49,
            l = 90 + 130 * Math.abs(S(i * 3.1));
          c.beginPath();
          c.moveTo(...o);
          c.lineTo(o[0] + C(a) * l * 0.5 + 8 * S(i), o[1] + S(a) * l * 0.5);
          c.lineTo(o[0] + C(a + 0.1) * l, o[1] + S(a + 0.1) * l);
          c.stroke();
        }
        for (const r of [22, 48, 84]) {
          c.beginPath();
          for (let i = 0; i <= 13; i++) {
            const a = i * 0.49,
              k = r * (1 + 0.22 * S(i * 5));
            c.lineTo(o[0] + C(a) * k, o[1] + S(a) * k);
          }
          c.stroke();
        }
      },
      { w: 256, h: 496 },
    );
    s.position.set(0, 0.004, 0.0092);
    q.add(s);
    const b = M(new T.CylinderGeometry(0.007, 0.007, 0.002, 14).rotateX(PI / 2), '#5b6470');
    b.position.set(0, -0.099, 0.0092);
    q.add(b);
    pos(q, 0, 0.112, 0, -0.16, 0, 0.1);
    g.add(q);
    return g;
  },
  charger() {
    const g = new T.Group(),
      k = '#fbfdff';
    g.add(pos(M(rbox(0.074, 0.09, 0.046, 0.012, 3), k), -0.06, 0.06, 0));
    for (const s of [-1, 1])
      g.add(pos(M(new T.BoxGeometry(0.008, 0.03, 0.014), '#b9c2cb'), -0.06 + s * 0.015, 0.119, 0));
    const br = M(new T.BoxGeometry(0.034, 0.018, 0.004), '#5b6470');
    pos(br, -0.06, 0.04, 0.0232);
    g.add(br);
    g.add(
      M(
        tube(
          [
            [-0.06, 0.018, 0.0],
            [-0.055, 0.01, 0.06],
            [0.02, 0.01, 0.085],
            [0.085, 0.01, 0.045],
            [0.06, 0.01, -0.04],
            [0.01, 0.012, -0.02],
            [0.035, 0.014, 0.03],
            [0.085, 0.03, 0.02],
          ],
          0.0065,
          70,
          8,
        ),
        k,
      ),
    );
    g.add(
      M(
        tube(
          [
            [0.085, 0.03, 0.02],
            [0.105, 0.052, 0.018],
          ],
          0.0065,
          6,
          8,
        ),
        k,
      ),
    );
    for (const [c, x, y, z] of [
      ['#e4473a', 0.125, 0.082, 0.01],
      ['#2f7fd0', 0.13, 0.07, 0.028],
      ['#3fae5a', 0.118, 0.086, 0.03],
    ])
      g.add(
        M(
          tube(
            [
              [0.105, 0.052, 0.018],
              [(0.105 + x) / 2 + 0.004, (0.052 + y) / 2, (0.018 + z) / 2],
              [x, y, z],
            ],
            0.0026,
            8,
            6,
          ),
          c,
        ),
      );
    const sp = new T.Shape();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * PI * 2,
        r = i % 2 ? 0.014 : 0.032;
      sp[i ? 'lineTo' : 'moveTo'](C(a) * r, S(a) * r);
    }
    const z = new T.Mesh(
      new T.ShapeGeometry(sp),
      new T.MeshBasicMaterial({ color: '#ffd23c', side: T.DoubleSide, toneMapped: false }),
    );
    pos(z, 0.14, 0.1, 0.024);
    g.add(z);
    return g;
  },
  gulong() {
    const g = new T.Group(),
      q = new T.Group();
    q.add(M(new T.TorusGeometry(0.108, 0.044, 16, 44), '#2b2e36'));
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * PI * 2,
        t = M(new T.BoxGeometry(0.017, 0.012, 0.064), '#1b1d23');
      pos(t, C(a) * 0.15, S(a) * 0.15, 0, 0, 0, a + PI / 2);
      g.userData;
      q.add(t);
    }
    const r = M(new T.TorusGeometry(0.084, 0.006, 8, 36), '#4a4f5a');
    r.position.z = 0.036;
    q.add(r);
    const wt = M(new T.TorusGeometry(0.126, 0.0035, 6, 40), '#8f98a3');
    wt.position.z = 0.0405;
    q.add(wt);
    const cr = M(new T.BoxGeometry(0.05, 0.006, 0.004), '#0f1013');
    pos(cr, 0.08, 0.07, 0.041, 0, 0, 0.6);
    q.add(cr);
    pos(q, 0, 0.155, 0, 0, -0.28, 0);
    g.add(q);
    return g;
  },
  remote() {
    const g = new T.Group(),
      q = new T.Group();
    q.add(M(rbox(0.074, 0.215, 0.026, 0.012, 3), '#2b2e36'));
    const b = (x, y, c, r = 0.0085) => {
      const m = M(new T.CylinderGeometry(r, r, 0.008, 14).rotateX(PI / 2), c);
      m.position.set(x, y, 0.0145);
      q.add(m);
    };
    b(-0.02, 0.084, '#e4473a', 0.01);
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 3; k++)
        b(-0.021 + k * 0.021, 0.052 - i * 0.022, i === 0 && k === 1 ? '#ffd23c' : '#d7dde4', 0.0072);
    b(0, -0.05, '#5fb7e8', 0.016);
    const hole = M(new T.BoxGeometry(0.044, 0.05, 0.004), '#15171c');
    hole.position.set(0, -0.082, 0.0135);
    q.add(hole);
    const sp = [];
    for (let i = 0; i <= 40; i++) sp.push([C(i * 0.95) * 0.007, i * 0.0011, S(i * 0.95) * 0.007]);
    const s = M(tube(sp, 0.0014, 90, 5), '#c9d1d8');
    pos(s, 0.006, -0.096, 0.02, 1.1, 0, 0);
    q.add(s);
    const ck = M(
      tube(
        [
          [-0.036, 0.02, 0.014],
          [-0.012, 0.03, 0.0142],
          [0.008, 0.014, 0.0142],
          [0.036, 0.026, 0.014],
        ],
        0.0016,
        14,
        5,
      ),
      '#f4f7fb',
    );
    q.add(ck);
    pos(q, 0, 0.112, 0, -0.14, 0, -0.14);
    g.add(q);
    return g;
  },
  langis() {
    const g = new T.Group(),
      y = '#f2c21c',
      b = new Block(3);
    g.add(pos(M(rbox(0.135, 0.165, 0.07, 0.016, 3), y), 0, 0.083, 0));
    const nk = M(cyl(0.02, 0.024, 0.03, 18), y);
    nk.position.set(0.036, 0.162, 0);
    const cp = M(cyl(0.023, 0.023, 0.024, 18), '#d8301f');
    cp.position.set(0.036, 0.186, 0);
    g.add(nk, cp);
    g.add(pos(M(new T.TorusGeometry(0.03, 0.0095, 8, 18, PI), y), -0.03, 0.162, 0));
    const l = face(0.108, 0.08, (c, W, H) => {
      c.fillStyle = '#22262f';
      c.fillRect(0, 0, W, H);
      word(c, 'LANGIS', W / 2, H * 0.36, 52, '#ffd23c', W * 0.86);
      c.fillStyle = '#fff';
      c.font = '700 26px "Playpen Sans", sans-serif';
      c.textAlign = 'center';
      c.fillText('ng motor', W / 2, H * 0.76);
    });
    l.position.set(0, 0.08, 0.0357);
    g.add(l);
    const dr = M(limb(0.008, 0.012, 0.06, 8), '#2a1d16');
    pos(dr, 0.05, 0.166, 0.03, PI, 0, 0);
    const d2 = M(ball(0.034, 16, 10), '#2a1d16');
    d2.scale.set(1.5, 0.12, 1);
    d2.position.set(0.085, 0.004, 0.045);
    g.add(dr, d2);
    void b;
    return g;
  },
};
const BUILD = { ...B, ...R, ...X, ...E };

// ---------------------------------------------------------------- the words
// uri: b nabubulok, r nareresiklo, t residual, s espesyal. gawa: what to do first (see GAWA). null: only for sorting.
const row = (id, uri, name, why, gawa, may) => ({ id, uri, name, why, gawa, may: !!may }); // may: a residual thing that still has potential, as in the WACS guidelines of the NSWMC
export const BASURA = [
  row(
    'saging',
    'b',
    'Balat ng saging',
    'Galing sa halaman ang balat ng saging. Nabubulok ito at nagiging pataba.',
    'kompost',
  ),
  row('gulay', 'b', 'Balat ng gulay', 'Nabubulok ang balat ng gulay. Pagkain ito ng mga halaman.', 'kompost'),
  row('itlog', 'b', 'Balat ng itlog', 'Nabubulok ang balat ng itlog. Durugin ito para mas mabilis mabulok.', 'kompost'),
  row('dahon', 'b', 'Tuyong dahon', 'Nabubulok ang tuyong dahon. Huwag sunugin. Ihalo ito sa compost.', 'kompost'),
  row(
    'tinik',
    'b',
    'Tinik ng isda',
    'Nabubulok ang tinik ng isda. Takpan ito para hindi puntahan ng langaw at pusa.',
    'patulo',
  ),
  row(
    'kanin',
    'b',
    'Tirang kanin at ulam',
    'Nabubulok ang tirang pagkain. Sa susunod, kumuha lang ng kayang ubusin.',
    'patulo',
  ),
  row(
    'mangga',
    'b',
    'Buto at balat ng mangga',
    'Nabubulok ang balat at buto ng prutas, kahit matigas ang buto.',
    'kompost',
  ),
  row('mais', 'b', 'Busal ng mais', 'Galing sa halaman ang busal ng mais. Matigas ito, pero nabubulok din.', 'kompost'),
  row(
    'bunot',
    'b',
    'Bunot ng niyog',
    'Nabubulok ang bunot ng niyog. Puwede rin muna itong gawing paso ng halaman.',
    'kompost',
  ),
  row('damo', 'b', 'Pinutol na damo', 'Nabubulok ang damo. Magandang ihalo ito sa compost.', 'kompost'),
  row('bote', 'r', 'Plastic bottle', 'Recyclable ang plastic bottle. Ubusin ang laman, banlawan at yupiin.', 'banlaw'),
  row(
    'dyaryo',
    'r',
    'Lumang dyaryo',
    'Recyclable ang papel kapag tuyo at malinis. Itali ang mga ito nang magkakasama.',
    'tupi',
  ),
  row('karton', 'r', 'Karton na box', 'Recyclable ang karton. Patagin muna para tipid sa space.', 'tupi'),
  row(
    'lata',
    'r',
    'Lata ng sardinas',
    'Recyclable ang lata. Banlawan ito, at mag-ingat sa matalim na gilid.',
    'banlaw',
  ),
  row(
    'garapon',
    'r',
    'Babasaging garapon',
    'Recyclable ang babasaging garapon. Puwede rin itong gamitin ulit na lalagyan.',
    'banlaw',
  ),
  row('soda', 'r', 'Lata ng softdrinks', 'Recyclable ang aluminum na lata. Banlawan at yupiin ito.', 'banlaw'),
  row('papel', 'r', 'Papel na may sulat', 'Recyclable ang papel. Gamitin muna ang malinis na likod.', 'tupi'),
  row('toyo', 'r', 'Bote ng toyo', 'Recyclable ang babasaging bote. Banlawan at patuyuin ito.', 'banlaw'),
  row('kaldero', 'r', 'Butas na kaldero', 'Recyclable ang metal. Tinatanggap ito sa junk shop.', null),
  row('kuwaderno', 'r', 'Lumang notebook', 'Recyclable ang papel ng notebook. Alisin muna ang alambre.', null),
  row(
    'tsitsirya',
    't',
    'Wrapper ng chichirya',
    'May potential pa ang wrapper ng chichirya. Punasan, tupiin at ipunin.',
    'ipon',
    true,
  ),
  row(
    'kendi',
    't',
    'Wrapper ng candy',
    'May potential pa ang wrapper ng candy. Ipunin ito para hindi makabara sa kanal.',
    'ipon',
    true,
  ),
  row(
    'sachet',
    't',
    'Sachet ng shampoo',
    'May potential pa ang sachet. Banlawan at ipunin. Kung kaya, bumili ng mas malaking bote.',
    'ipon',
    true,
  ),
  row(
    'diaper',
    't',
    'Gamit na diaper',
    'Wala nang potential ang gamit na diaper. Balutin nang mabuti, at maghugas ng kamay.',
    'itali',
  ),
  row(
    'styro',
    't',
    'Styro na lalagyan',
    'Wala nang potential ang styro na may mantsa. Magdala na lang ng sariling baunan.',
    'itali',
  ),
  row(
    'straw',
    't',
    'Plastic na straw',
    'May potential pa ang plastic na straw. Banlawan at ipunin, o uminom nang walang straw.',
    'ipon',
    true,
  ),
  row(
    'basopapel',
    't',
    'Gamit na paper cup',
    'Mukhang papel, pero may plastic sa loob. May potential pa ito kapag nabanlawan.',
    'ipon',
    true,
  ),
  row(
    'tasa',
    't',
    'Basag na tasa',
    'Wala nang potential ang basag na tasa. Adult ang magbabalot at maglalagay ng label.',
    'tawag',
  ),
  row(
    'tetra',
    't',
    'Karton ng juice',
    'Mukhang karton, pero may plastic at foil. May potential pa ito. Banlawan, patagin at ipunin.',
    'ipon',
    true,
  ),
  row(
    'supot',
    't',
    'Maruming plastic bag',
    'Wala nang potential ang maruming plastic. Magdala ng bayong para mabawasan ito.',
    'itali',
  ),
  row(
    'sipilyo',
    't',
    'Lumang toothbrush',
    'Wala nang potential ang toothbrush. Gawin muna itong panlinis ng maliliit na sulok.',
    'itali',
  ),
  row(
    'basahan',
    't',
    'Punit na basahan',
    'Tela pa ang basahan, kaya may potential pa ito. Ipunin kasama ng mga lumang damit.',
    'ipon',
    true,
  ),
  row(
    'baterya',
    's',
    'Lumang baterya',
    'Special waste ang baterya. May chemical ito na nakakalason sa lupa at tubig.',
    'tawag',
  ),
  row(
    'bumbilya',
    's',
    'Pundidong bumbilya',
    'Special waste ang bumbilyang fluorescent. May mercury ito, kaya hindi dapat mabasag.',
    'tawag',
  ),
  row(
    'ilaw',
    's',
    'Mahabang fluorescent',
    'Special waste ito. Babasagin at may mercury, kaya adult ang hahawak.',
    'tawag',
  ),
  row(
    'pintura',
    's',
    'Lata ng pintura',
    'Special waste ang pintura. May chemical ito, kahit kaunti na lang ang laman.',
    'tawag',
  ),
  row(
    'spray',
    's',
    'Pang-spray sa lamok',
    'Special waste ang mga lata ng spray. Puwede itong sumabog kapag nainitan o nabutas.',
    'tawag',
  ),
  row(
    'cellphone',
    's',
    'Sirang cellphone',
    'Special waste ang sirang cellphone. May baterya ito at mga parts na may chemical.',
    'tawag',
  ),
  row('charger', 's', 'Sirang charger', 'Special waste ang mga sirang gamit na de-kuryente.', 'tawag'),
  row(
    'gulong',
    's',
    'Lumang gulong',
    'Special waste ang gulong. Kapag naipunan ito ng tubig, titirhan ito ng lamok.',
    'tawag',
  ),
  row(
    'remote',
    's',
    'Sirang remote control',
    'Special waste ang sirang remote. De-baterya ito at may maliliit na parts.',
    'tawag',
  ),
  row(
    'langis',
    's',
    'Gamit na engine oil',
    'Special waste ang gamit na engine oil. Huwag itong ibuhos sa kanal o sa lupa.',
    'tawag',
  ),
];
export const basura = (id) => BASURA.find((x) => x.id === id);
export const ATLAS = BASURA.map((x) => x.id); // the order of the pictures in assets/items.webp

// the four kinds, with the DENR bin colors
export const URI = {
  b: {
    id: 'b',
    name: 'Nabubulok',
    c: '#2fa84f',
    c2: '#1d7a37',
    kulay: 'Berde',
    clue: 'Galing ito sa halaman, hayop o pagkain.',
  },
  r: {
    id: 'r',
    name: 'Recyclable',
    c: '#2d7ee0',
    c2: '#1a57a8',
    kulay: 'Asul',
    clue: 'Puwede pa itong gawing bagong gamit.',
  },
  t: {
    id: 't',
    name: 'Residual',
    c: '#30343f',
    c2: '#171a21',
    kulay: 'Itim',
    clue: 'Hindi na ito nabubulok o nare-recycle.',
  },
  s: {
    id: 's',
    name: 'Special waste',
    c: '#e0382a',
    c2: '#a11f14',
    kulay: 'Pula',
    clue: 'May chemical, baterya o kuryente ito.',
  },
};
// residual waste is of two sorts: some of it can still be saved up for those who can use it
export const SUB = {
  may: {
    id: 'may',
    name: 'May potential',
    c: '#0e7f78',
    c2: '#0a5a55',
    clue: 'Malinis pa ito, o puwede pang linisin at ipunin.',
  },
  wala: {
    id: 'wala',
    name: 'Walang potential',
    c: '#30343f',
    c2: '#171a21',
    clue: 'Marumi na ito, basag, o hindi na magagamit.',
  },
};
// who takes it from the barangay's MRF
export const SAAN = { brgy: { c: '#7b4fb3', c2: '#553286' }, muni: { c: '#b85a00', c2: '#8a4200' } };
export const ORDER = ['b', 'r', 't', 's'];
// what to do before it goes into a bin
export const GAWA = {
  kompost: { name: 'Ihalo sa compost', off: ['banlaw', 'tawag', 'tupi'], yes: 'Tama! Magiging pataba ito.' },
  patulo: { name: 'Patuluin at takpan', off: ['tupi', 'banlaw', 'tawag'], yes: 'Tama! Hindi ito lalangawin.' },
  banlaw: {
    name: 'Banlawan at patuyuin',
    off: ['kompost', 'itali', 'tawag'],
    yes: 'Tama! Malinis na, at hindi lalanggamin.',
  },
  tupi: { name: 'Patagin o tupiin', off: ['kompost', 'patulo', 'tawag'], yes: 'Tama! Tipid na sa space.' },
  itali: { name: 'Ipunin at itali', off: ['kompost', 'patulo', 'tawag'], yes: 'Tama! Hindi na ito liliparin.' },
  ipon: { name: 'Linisin at ipunin', off: ['kompost', 'patulo', 'tawag'], yes: 'Tama! May tatanggap pa nito.' },
  tawag: { name: 'Tumawag ng adult', off: ['banlaw', 'tupi', 'itali'], yes: 'Tama! Hindi ito dapat hawakan ng bata.' },
};
const box = new T.Box3(),
  sz = V(),
  ct = V();
export function build(id) {
  const g = BUILD[id]();
  g.userData.item = id;
  return g;
}
// the same thing inside a frame of size k, with its middle at the origin, for sorting and for pictures
// flat things lean toward the viewer, so that their faces can be read
const HILIG = {
  papel: 1.12,
  kuwaderno: 1.02,
  basahan: 0.85,
  mangga: 0.62,
  dyaryo: 0.42,
  gulay: 0.42,
  kanin: 0.4,
  itlog: 0.3,
  dahon: 0.35,
  saging: 0.22,
  tasa: 0.28,
  charger: 0.4,
  sipilyo: 0.35,
};
export function framed(id, k = 1) {
  let g = build(id);
  const o = new T.Group();
  if (HILIG[id]) {
    const h = new T.Group();
    h.rotation.x = HILIG[id];
    h.add(g);
    g = new T.Group();
    g.add(h);
  }
  box.setFromObject(g);
  box.getSize(sz);
  box.getCenter(ct);
  const s = k / Math.max(sz.x, sz.y * 1.0, sz.z * 0.9);
  g.position.sub(ct).multiplyScalar(s);
  g.scale.multiplyScalar(s);
  o.add(g);
  o.userData.half = (sz.y * s) / 2;
  return o;
}
