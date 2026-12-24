// The people of SWABE Guide. The family, the classmates and the teacher come from HANDAventures; SWEET, Kuya Dado, Mang Tino and the people of the barangay are new.
import * as T from 'three';
import { toon, smooth, lerp } from './mat.js';
import { Human, V, mesh } from './rig.js';
import { limb, turned, rbox, hairGeo, headPoint, mergeGeometries, at } from './geo.js';

const S = Math.sin,
  C = Math.cos,
  PI = Math.PI;
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  if (o.repeat) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(...o.repeat);
  }
  return t;
}
// ---- body sizes
const KID = {
  ph: 0.425,
  tl: 0.285,
  neck: 0.012,
  hr: 0.232,
  sw: 0.104,
  shY: 0.651,
  hw: 0.058,
  ul: 0.195,
  ll: 0.185,
  ank: 0.048,
  al: 0.15,
  fl: 0.142,
  ar: 0.036,
  lr: 0.044,
  hd: 0.046,
  step: 0.36,
  speed: 1.0,
  lift: 0.085,
  fz: 0,
  off: 1.3,
};
const MAN = {
  ph: 0.72,
  tl: 0.46,
  neck: 0.03,
  hr: 0.212,
  sw: 0.168,
  shY: 1.104,
  hw: 0.084,
  ul: 0.335,
  ll: 0.325,
  ank: 0.054,
  al: 0.256,
  fl: 0.234,
  ar: 0.051,
  lr: 0.061,
  hd: 0.056,
  step: 0.56,
  speed: 1.25,
  lift: 0.08,
  stoop: 0.02,
  fz: 0,
  off: 3.1,
};
const WOMAN = {
  ph: 0.68,
  tl: 0.43,
  neck: 0.03,
  hr: 0.212,
  sw: 0.14,
  shY: 1.036,
  hw: 0.076,
  ul: 0.315,
  ll: 0.308,
  ank: 0.052,
  al: 0.238,
  fl: 0.216,
  ar: 0.042,
  lr: 0.054,
  hd: 0.05,
  step: 0.5,
  speed: 1.2,
  lift: 0.07,
  stoop: 0.015,
  fz: 0,
  off: 0.7,
};

const GRAN = {
  ph: 0.52,
  tl: 0.375,
  neck: 0.03,
  hr: 0.22,
  sw: 0.128,
  shY: 0.818,
  hw: 0.07,
  ul: 0.235,
  ll: 0.225,
  ank: 0.05,
  al: 0.186,
  fl: 0.172,
  ar: 0.043,
  lr: 0.048,
  hd: 0.05,
  step: 0.25,
  speed: 0.75,
  lift: 0.035,
  stoop: 0.21,
  waddle: 0.02,
  fz: 0,
  off: 0.2,
  toe: 0.22,
};
const KEEP = new Set(['stoop', 'waddle', 'off', 'toe']);
const size = (H, k, o = {}) => {
  const r = {};
  for (const f in H) r[f] = KEEP.has(f) ? H[f] : H[f] * k;
  return { ...r, ...o };
};

// ---- clothes. Profiles are [radius in shoulder widths, height in torso lengths].
const UP = {
  kid: [
    [0, -0.21],
    [0.96, -0.18],
    [1.21, 0.07],
    [1.17, 0.386],
    [1.125, 0.65],
    [0.94, 0.835],
    [0.56, 0.94],
    [0.35, 1],
  ],
  man: [
    [0, -0.19],
    [0.92, -0.17],
    [1.06, 0],
    [1.04, 0.3],
    [1.1, 0.6],
    [1.04, 0.82],
    [0.63, 0.936],
    [0.37, 0.985],
  ],
  woman: [
    [0, -0.26],
    [1.02, -0.24],
    [1.14, -0.1],
    [0.96, 0.22],
    [1.07, 0.56],
    [1.0, 0.81],
    [0.62, 0.935],
    [0.35, 0.99],
  ],
  gran: [
    [0, -0.13],
    [1.13, -0.12],
    [1.34, 0.08],
    [1.33, 0.35],
    [1.28, 0.59],
    [1.17, 0.78],
    [0.74, 0.923],
    [0.33, 0.997],
  ],
};
const LOW = {
  kid: [
    [0, -0.3],
    [0.91, -0.26],
    [1.23, -0.14],
    [1.22, 0],
    [1.13, 0.12],
  ],
  man: [
    [0, -0.26],
    [0.62, -0.24],
    [0.92, -0.13],
    [0.97, 0],
    [0.94, 0.07],
  ],
  woman: [
    [0, -0.28],
    [0.72, -0.25],
    [1.06, -0.13],
    [1.06, 0],
    [0.98, 0.08],
  ],
};
const prof = (c, pts, o = {}) =>
  turned(
    pts.map(([r, y]) => [r * c.H.sw, y * c.H.tl]),
    { sx: 1.05, sz: 0.88, seg: 34, ...o },
  );
const shirt = (c, kind, m, o) => {
  const g = mesh(prof(c, UP[kind], o), typeof m === 'string' ? c.cloth(m) : m);
  c.spine.add(g);
  return g;
};
const hips = (c, kind, m, o) => {
  const g = mesh(prof(c, LOW[kind], o), typeof m === 'string' ? c.cloth(m) : m);
  c.pelvis.add(g);
  return g;
};
// cloth with a printed pattern, drawn from the shape's own coordinates
const printed = (col, key, glsl, o = {}) =>
  toon({
    color: col,
    rim: 0.8,
    hook: {
      key,
      vpars: 'varying vec3 vPp;\n',
      vmain: 'vPp = position;\n',
      fpars: 'varying vec3 vPp;\n' + (o.pars ?? ''),
      fcolor: glsl,
    },
  });
const v3 = (c) => {
  const k = new T.Color(c);
  return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`;
};
const stripes = (a, b, n, w = 0.36) =>
  printed(
    a,
    'st' + b + n,
    `{ float f = fract(vPp.y*${n.toFixed(1)}); float e = fwidth(vPp.y)*${n.toFixed(1)}; diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(b)}, smoothstep(0.0,e,f)*smoothstep(${w}+e,${w},f)); }\n`,
  );
const dots = (a, b, n, r = 0.24) =>
  printed(
    a,
    'dt' + b + n,
    `{ vec2 q = vec2(atan(vPp.x,vPp.z)*0.17, vPp.y)*${n.toFixed(1)}; q.x += 0.5*floor(q.y); vec2 f = fract(q)-0.5; float d = length(f), e = fwidth(d)+0.001; diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(b)}, smoothstep(${r}+e,${r}-e,d)); }\n`,
  );
const petals = (a, b, m, n) =>
  printed(
    a,
    'pt' + b + n,
    `{ vec2 q = vec2(atan(vPp.x,vPp.z)*0.19, vPp.y)*${n.toFixed(1)}; q.x += 0.5*floor(q.y); vec2 f = fract(q)-0.5; float an = atan(f.y,f.x)+floor(q.x)*1.3, d = length(f); float rr = 0.26*(0.72+0.28*cos(an*5.0)); float e = fwidth(d)+0.001; diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(b)}, smoothstep(rr+e,rr-e,d)); diffuseColor.rgb = mix(diffuseColor.rgb, ${v3(m)}, smoothstep(0.08+e,0.08-e,d)); }\n`,
  );

const slipper = (strap, sole, len) => (s, c) => {
  const g = new T.Group(),
    k = c.H.lr / 0.055;
  const so = rbox(0.1 * k, 0.024, len, 0.012);
  so.translate(0, -0.03, len * 0.2);
  g.add(mesh(so, c.cloth(sole)));
  const ft = new T.SphereGeometry(0.5, 16, 12);
  ft.scale(0.088 * k, 0.06, len * 0.86);
  ft.translate(0, -0.002, len * 0.18);
  g.add(mesh(ft, c.skin));
  const st = new T.TorusGeometry(0.047 * k, 0.0115, 8, 14, PI);
  st.rotateX(-0.45);
  st.translate(0, -0.012, len * 0.36);
  g.add(mesh(st, c.cloth(strap)));
  return g;
};
const shoe =
  (col, sole, len, r = 1) =>
  (s, c) => {
    const g = new T.Group();
    const a = new T.SphereGeometry(0.5, 18, 14);
    a.scale(0.104 * r, 0.088 * r, len);
    a.translate(0, 0.004, len * 0.18);
    const p = a.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.028) p.setY(i, -0.028);
    a.computeVertexNormals();
    g.add(mesh(a, c.cloth(col)));
    const b = rbox(0.104 * r, 0.022, len * 0.98, 0.011);
    b.translate(0, -0.034, len * 0.18);
    g.add(mesh(b, c.cloth(sole)));
    return g;
  };

// ---- hair: a radius around the head, cut away where the face is
const inFace = (az, el, top, side, e = 0.06) => smooth(e, -e, el - top) * smooth(e, -e, Math.abs(az) - side);
const hair = (c, col, f, o = {}) => {
  const m = (c.hairM = toon({ color: col, rim: o.rim ?? 1.4 })),
    h = mesh(hairGeo(c.H.hr, c.o.head, f, o.w ?? 104, o.h ?? 66), m);
  c.head.add(h);
  return m;
};
const onHead = (c, g, x, y, z) => {
  const r = c.H.hr;
  g.position.set(x * r, y * r, z * r);
  c.head.add(g);
  return g;
};
const tuft = (c, m, list, x = 0, y = 1.0, z = -0.15) => {
  c.tuft = onHead(c, new T.Group(), x, y, z);
  for (const [dx, rz, l, r] of list) {
    const t = limb(r ?? 0.015, 0.003, l, 8);
    t.rotateZ(rz);
    t.translate(dx, 0, 0);
    c.tuft.add(mesh(t, m));
  }
};
const brows = { k: '#2a1c1b', g: '#a9a3a6' };
const HAIR = '#231a1b';
const eyes = (o) => ({
  ex: 0.335,
  ey: -0.02,
  ew: 0.16,
  eh: 0.19,
  ir: 0.88,
  lash: 0.13,
  by: 0.295,
  bc: 0.22,
  bt: 0.032,
  bl: 0.168,
  my: -0.44,
  ms: 0.258,
  blush: 0.32,
  blushC: '#ea7560',
  iris: '#432413',
  brow: brows.k,
  lip: '#7a352c',
  blink: 3.4,
  ...o,
});
const kidEyes = (o) =>
  eyes({
    ex: 0.345,
    ey: -0.035,
    ew: 0.178,
    eh: 0.222,
    ir: 0.9,
    lash: 0.12,
    by: 0.285,
    bc: 0.24,
    bt: 0.03,
    bl: 0.165,
    my: -0.43,
    ms: 0.265,
    blush: 0.46,
    iris: '#4a2614',
    blink: 3.2,
    ...o,
  });

// a child's wheelchair. It belongs to the person: it goes where she goes, its wheels turn as she moves, and she never leaves it.
function wheelchair(c, col, hub) {
  const g = new T.Group(),
    m = c.cloth(col),
    dk = c.cloth('#2b3342'),
    hb = c.cloth(hub),
    gr = c.cloth('#c9d1d8'),
    tube = (p, r = 0.0115) =>
      g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map((v) => V(...v))), 14, r, 8), m)),
    box = (w, h, d, x, y, z, k, rx = 0) => {
      const b = rbox(w, h, d, Math.min(w, h, d) * 0.42);
      b.rotateX(rx);
      b.translate(x, y, z);
      g.add(mesh(b, k));
    };
  box(0.31, 0.032, 0.31, 0, 0.352, 0.02, dk);
  box(0.3, 0.25, 0.028, 0, 0.525, -0.155, dk, -0.1);
  c.wheels = [];
  for (const s of [-1, 1]) {
    tube([
      [s * 0.162, 0.7, -0.2],
      [s * 0.162, 0.52, -0.165],
      [s * 0.162, 0.34, -0.14],
      [s * 0.162, 0.22, -0.1],
    ]);
    tube([
      [s * 0.162, 0.336, -0.14],
      [s * 0.162, 0.336, 0.15],
      [s * 0.15, 0.25, 0.225],
      [s * 0.105, 0.06, 0.275],
    ]);
    box(0.026, 0.028, 0.09, s * 0.162, 0.703, -0.235, dk);
    box(0.095, 0.014, 0.11, s * 0.062, 0.03, 0.3, dk);
    box(0.012, 0.115, 0.215, s * 0.176, 0.425, -0.02, m);
    {
      const f = new T.TorusGeometry(0.04, 0.012, 8, 18);
      f.rotateY(PI / 2);
      f.translate(s * 0.15, 0.052, 0.17);
      g.add(mesh(f, dk));
      tube(
        [
          [s * 0.15, 0.06, 0.17],
          [s * 0.153, 0.13, 0.16],
          [s * 0.16, 0.25, 0.14],
        ],
        0.008,
      );
    }
    const w = new T.Group(),
      t = new T.TorusGeometry(0.232, 0.0165, 10, 40);
    t.rotateY(PI / 2);
    w.add(mesh(t, dk));
    const r = new T.TorusGeometry(0.207, 0.0075, 8, 36);
    r.rotateY(PI / 2);
    r.translate(s * 0.026, 0, 0);
    w.add(mesh(r, gr));
    const h = new T.SphereGeometry(0.034, 14, 10);
    h.scale(0.7, 1, 1);
    w.add(mesh(h, hb));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * PI * 2,
        q = limb(0.0032, 0.0032, 0.21, 5);
      q.rotateX(a);
      w.add(mesh(q, gr, false));
    }
    {
      const st = star5(0.03, 0.004);
      st.rotateY(PI / 2);
      st.translate(s > 0 ? 0.024 : -0.028, 0, 0);
      w.add(mesh(st, c.cloth('#fffdf6'), false));
    }
    const a = new T.Group();
    a.position.set(s * 0.206, 0.248, -0.05);
    a.rotation.z = -s * 0.045;
    a.add(w);
    g.add(a);
    c.wheels.push(w);
  }
  c.root.add(g);
  c.chair = g;
  const P = Object.getPrototypeOf(c);
  c.low = (n, o, now) => P.low.call(c, 'sit', { h: 0.37 }, now);
  c.place = (...a) => {
    P.place.call(c, ...a);
    c.low(null, null, true);
  };
  c.low(null, null, true);
}
function rolling(c) {
  // turn the wheels by how far she went, with her hands on the rims while she moves
  const p = c.pos,
    d = (p.x - (c.wx ?? p.x)) * S(c.yaw) + (p.z - (c.wz ?? p.z)) * C(c.yaw);
  c.wx = p.x;
  c.wz = p.z;
  if (Math.abs(d) > 0.4) return;
  for (const w of c.wheels) w.rotation.x += d / 0.248;
  c.wd = (c.wd ?? 0) + d;
  const on = c.walkW > 0.25;
  for (const [n, x] of [
    ['holdR', -0.232],
    ['holdL', 0.232],
  ]) {
    if (on && !c[n]) c[n] = { tag: 'wheel', x, y: 0.47, z: 0 };
    if (c[n]?.tag === 'wheel') {
      if (on) {
        c[n].z = 0.02 + 0.075 * S(c.wd * 9);
        c[n].y = 0.475 - 0.02 * Math.abs(S(c.wd * 9));
      } else c[n] = null;
    }
  }
}
const CAST = {
  ate: () => ({
    H: size(KID, 1.07),
    skin: '#cf9970',
    head: { w: 1, h: 0.96, d: 0.95, jaw: 0.07, cheek: 0.085, chin: 0.015 },
    nose: 0.088,
    sleeve: 'short',
    top: '#e4473a',
    bottom: '#35609f',
    legs: 'short',
    shoe: slipper('#ffc93c', '#f5f1e6', 0.18),
    face: kidEyes({ lash: 0.15 }),
    dress(c) {
      shirt(c, 'kid', '#e4473a');
      hips(c, 'kid', '#35609f');
      collar(c, '#ffe9d8', 0.4, 0.955, 0.0085);
      const m = hair(c, HAIR, (az, el) => {
        const a = Math.abs(az),
          top = 0.46 + 0.1 * Math.exp(-(az * az) / 0.05) + 0.03 * C(az * 7) - 0.15 * a * a,
          side = 1.06 + 0.12 * smooth(0.1, -0.6, el);
        let r = lerp(1.08 + 0.01 * C(az * 24) * smooth(1.2, 0.5, el), 0.86, inFace(az, el, top, side));
        r += 0.025 * smooth(0.2, 1.1, el);
        const part = Math.exp(-(az * az) / 0.003) * smooth(0.62, 0.95, el);
        return lerp(r - 0.018 * part, 0.93, smooth(-0.5, -0.8, el));
      });
      c.buns = [];
      for (const s of [-1, 1]) {
        const g = new T.Group(),
          b = new T.SphereGeometry(c.H.hr * 0.46, 26, 20),
          p = b.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i),
            y = p.getY(i),
            z = p.getZ(i),
            q = 1 + 0.035 * C(Math.atan2(y, z) * 5 + x * 40);
          p.setXYZ(i, x * q, y * q, z * q);
        }
        b.computeVertexNormals();
        b.translate(s * c.H.hr * 0.36, c.H.hr * 0.1, 0);
        g.add(mesh(b, m));
        const t = new T.TorusGeometry(c.H.hr * 0.17, 0.017, 10, 20);
        t.rotateY(PI / 2);
        t.rotateZ(s * 0.25);
        g.add(mesh(t, c.cloth('#2f7ae0')));
        onHead(c, g, s * 0.94, 0.5, -0.1);
        c.buns.push(g);
      }
    },
    loose(c) {
      const s = c.sway;
      c.buns.forEach((b, i) => b.rotation.set(s.z * 0.7, 0, s.x * 0.8 + (i ? 1 : -1) * s.y * 0.8));
    },
  }),
  kuyaYou: () => ({
    H: size(KID, 1.09),
    skin: '#b67c50',
    head: { w: 1, h: 0.97, d: 0.95, jaw: 0.07, cheek: 0.075, chin: 0.02 },
    nose: 0.092,
    sleeve: 'short',
    top: '#2e6fd0',
    bottom: '#c8a468',
    legs: 'short',
    shoe: shoe('#f4f1e8', '#e4473a', 0.18),
    face: kidEyes({ by: 0.3, bt: 0.034 }),
    dress(c) {
      shirt(c, 'kid', '#2e6fd0');
      hips(c, 'kid', '#c8a468');
      collar(c, '#ffffff', 0.4, 0.955, 0.009);
      const st = prof(
        c,
        [
          [1.195, 0.4],
          [1.185, 0.44],
          [1.165, 0.52],
          [1.145, 0.56],
        ],
        { seg: 34, smoothN: 8 },
      );
      c.spine.add(mesh(st, c.cloth('#ffffff')));
      const tri = (x) => Math.abs((((x % 1) + 1) % 1) - 0.5) * 2;
      const m = hair(c, HAIR, (az, el) => {
        const a = Math.abs(az),
          top = 0.43 + 0.2 * tri(az * 1.55 + 0.3) - 0.06 * a,
          side = 1.1 + 0.28 * smooth(0.05, -0.15, el);
        let r = lerp(
          1.062 + 0.012 * C(az * 18 + el * 4) * smooth(1.3, 0.6, el),
          0.86,
          inFace(az, el, top, side, 0.045),
        );
        r += 0.055 * smooth(0.3, 1.1, el);
        return lerp(r, 0.93, smooth(-0.16, -0.36, el) * smooth(0.9, 1.3, a));
      });
      tuft(c, m, [
        [-0.016, 0.45, 0.062],
        [0.006, -0.05, 0.08],
        [0.026, -0.5, 0.058],
      ]);
    },
    loose: tuftSway,
  }),
  migo: () => ({
    H: size(KID, 0.82, { hr: 0.206 }),
    skin: '#cf9970',
    head: { w: 1.02, h: 0.95, d: 0.95, jaw: 0.05, cheek: 0.1, chin: 0.01 },
    nose: 0.085,
    sleeve: 'short',
    top: '#f7b90a',
    bottom: '#2f8f6b',
    legs: 'short',
    shoe: slipper('#e4473a', '#2b3a55', 0.15),
    face: kidEyes({ ew: 0.185, eh: 0.235, ms: 0.25, blush: 0.55 }),
    dress(c) {
      shirt(c, 'kid', stripes('#f7b90a', '#e2760a', 21));
      hips(c, 'kid', '#2f8f6b');
      collar(c, '#e2760a', 0.42, 0.95, 0.009);
      const m = hair(c, HAIR, (az, el) => {
        const a = Math.abs(az),
          top = 0.6 + 0.02 * C(az * 11) - 0.14 * a * a,
          side = 1.13;
        let r = lerp(1.052 + 0.008 * C(az * 20), 0.86, inFace(az, el, top, side));
        r += 0.03 * smooth(0.4, 1.1, el);
        return lerp(r, 0.93, smooth(-0.1, -0.3, el));
      });
      tuft(
        c,
        m,
        [
          [0, -0.62, 0.085, 0.017],
          [0.006, -0.95, 0.06, 0.013],
        ],
        0.0,
        1.0,
        0.05,
      );
    },
    loose: tuftSway,
  }),
  tonton: () => ({
    H: size(KID, 1.05),
    skin: '#a86d44',
    head: { w: 1.03, h: 0.95, d: 0.96, jaw: 0.04, cheek: 0.1, chin: 0.015 },
    nose: 0.098,
    sleeve: 'short',
    top: '#f2793a',
    bottom: '#3a3f58',
    legs: 'short',
    shoe: slipper('#36a0e0', '#f5f1e6', 0.182),
    face: kidEyes({ blush: 0.34, by: 0.275 }),
    dress(c) {
      shirt(c, 'kid', '#f2793a', { sx: 1.1 });
      hips(c, 'kid', '#3a3f58', { sx: 1.1 });
      collar(c, '#fff3df', 0.42, 0.955, 0.009);
      const n = star5(0.04, 0.006);
      n.translate(0, 0.15, 0.107);
      c.spine.add(mesh(n, c.cloth('#fff3df')));
      hair(
        c,
        HAIR,
        (az, el) => {
          let r = lerp(1.045, 0.86, inFace(az, el, 0.62, 1.14));
          r = lerp(r, 0.95, smooth(0.3, 0.5, el));
          return lerp(r, 0.93, smooth(-0.08, -0.26, el));
        },
        { w: 72, h: 48 },
      );
      capOn(c, '#2b59c3', '#1e3f8f', { side: -0.95, up: 0.34 });
    },
  }),
  isay: () => ({
    H: size(KID, 1.04, { step: 1e6 }),
    skin: '#b67c50',
    head: { w: 1, h: 0.96, d: 0.95, jaw: 0.06, cheek: 0.085, chin: 0.015 },
    nose: 0.088,
    sleeve: 'short',
    top: '#e8577e',
    bottom: '#33508a',
    legs: 'short',
    shoe: shoe('#f4f1e8', '#1fa79a', 0.176),
    face: kidEyes({ lash: 0.15, by: 0.29 }),
    dress(c) {
      shirt(c, 'kid', '#e8577e');
      hips(c, 'kid', '#33508a');
      collar(c, '#fff3df', 0.42, 0.955, 0.009);
      const petal = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2,
          q = new T.SphereGeometry(0.0155, 10, 8);
        q.scale(1, 1, 0.35);
        q.translate(C(a) * 0.024, 0.15 + S(a) * 0.024, 0.1125);
        petal.push(q);
      }
      c.spine.add(mesh(mergeGeometries(petal), c.cloth('#fffdf6')));
      const mid = new T.SphereGeometry(0.0165, 12, 8);
      mid.scale(1, 1, 0.45);
      mid.translate(0, 0.15, 0.1155);
      c.spine.add(mesh(mid, c.cloth('#ffc93c')));
      const m = hair(c, HAIR, (az, el) => {
        const a = Math.abs(az),
          top = 0.36 + 0.018 * C(az * 16) - 0.03 * a * a,
          side = 0.98 + 0.04 * smooth(0.1, -0.5, el);
        let r = lerp(1.085 + 0.008 * C(az * 20) * smooth(1.2, 0.4, el), 0.86, inFace(az, el, top, side, 0.045));
        r += 0.075 * smooth(0.15, -0.45, el) * smooth(0.85, 1.25, a);
        return lerp(r, 0.93, smooth(-0.62, -0.86, el));
      });
      const b = new T.TorusGeometry(c.H.hr * 1.105, c.H.hr * 0.062, 10, 44, PI);
      b.rotateX(-0.2);
      b.translate(0, c.H.hr * 0.06, c.H.hr * 0.02);
      c.head.add(mesh(b, c.cloth('#ffc93c')));
      const bw = star5(c.H.hr * 0.17, 0.01);
      bw.rotateZ(-0.6);
      bw.translate(-c.H.hr * 0.66, c.H.hr * 0.92, c.H.hr * 0.2);
      c.head.add(mesh(bw, c.cloth('#fffdf6')));
      void m;
      {
        const p = new T.Mesh(
          new T.CircleGeometry(0.03, 26),
          toon({
            map: canvasTex(160, 160, (x, w) => {
              x.fillStyle = '#1d7a37';
              x.fillRect(0, 0, w, w);
              x.strokeStyle = '#ffd23c';
              x.lineWidth = 12;
              x.beginPath();
              x.arc(w / 2, w / 2, w / 2 - 7, 0, 7);
              x.stroke();
              x.fillStyle = '#fffdf4';
              x.font = '400 44px "Bowlby One", sans-serif';
              x.textAlign = 'center';
              x.textBaseline = 'middle';
              x.fillText('YES-O', w / 2, w * 0.54, w * 0.8);
            }),
            rim: 0.4,
          }),
        );
        p.position.set(0.066, 0.196, 0.103);
        p.rotation.set(-0.16, 0.42, 0);
        c.spine.add(p);
      }
      wheelchair(c, '#1fa79a', '#ffc93c');
    },
    loose: rolling,
  }),
  mama: () => ({
    H: size(WOMAN, 1),
    skin: '#c58a5f',
    head: { w: 0.98, h: 1.0, d: 0.95, jaw: 0.07, cheek: 0.05, chin: 0.03 },
    nose: 0.1,
    sleeve: 'short',
    top: '#2a9d8f',
    bottom: '#3d4c70',
    legs: 'long',
    shoe: slipper('#f2c14e', '#7a4a34', 0.225),
    face: eyes({ lash: 0.17, bt: 0.024, blush: 0.36 }),
    dress(c) {
      shirt(c, 'woman', '#2a9d8f');
      hips(c, 'woman', '#3d4c70');
      const n = new T.TorusGeometry(0.062, 0.013, 8, 26);
      n.scale(1, 1, 0.9);
      n.rotateX(PI / 2 - 0.28);
      n.translate(0, c.H.tl * 0.955, 0.01);
      c.spine.add(mesh(n, c.cloth('#1f7c71')));
      const m = hair(c, HAIR, (az, el) => {
        const a = Math.abs(az + 0.1),
          x = az + 0.42,
          top = 0.64 - 0.52 * smooth(0, 1.5, Math.abs(x)) ** 1.4 * (x > 0 ? 1 : 1.5),
          side = 1.02 + 0.05 * smooth(0.1, -0.5, el);
        let r = lerp(1.066 + 0.01 * C(az * 16 + 1) * smooth(1.2, 0.5, el), 0.86, inFace(az, el, top, side));
        r += 0.03 * smooth(0.3, 1.1, el);
        const part = Math.exp(-((az + 0.42) ** 2) / 0.004) * smooth(0.6, 0.85, el);
        return r - 0.02 * part + 0.05 * smooth(-0.1, -0.9, el) * smooth(1.0, 1.4, a);
      });
      longHair(c, m, 1.02, 1.62, 0.6);
      drops(c, '#f4b400', 0.018);
    },
    loose: longSway,
  }),
  papa: () => ({
    H: size(MAN, 1, { sw: 0.174 }),
    skin: '#a76f48',
    head: { w: 1.0, h: 1.0, d: 0.95, jaw: 0.02, cheek: 0.04, chin: 0.05 },
    nose: 0.125,
    sleeve: 'short',
    top: '#3e8a55',
    bottom: '#5c4d3f',
    legs: 'long',
    shoe: shoe('#4a3a30', '#2d2420', 0.245, 1.1),
    face: eyes({ ex: 0.315, ew: 0.134, eh: 0.152, bt: 0.04, bc: 0.18, blush: 0.16, my: -0.52, ms: 0.23, age: 0.18 }),
    dress(c) {
      shirt(c, 'man', '#3e8a55');
      hips(c, 'man', '#5c4d3f');
      polo(c, '#2a5f3a', 0.076, 0.975);
      const m = hair(
        c,
        HAIR,
        (az, el) => {
          const a = Math.abs(az),
            top = 0.6 - 0.1 * a * a + 0.03 * S(az * 4),
            side = 1.16;
          let r = lerp(1.046 + 0.008 * C(az * 22 + el * 5), 0.86, inFace(az, el, top, side));
          r += 0.045 * smooth(0.35, 1.0, el) * (1 - 0.3 * az);
          return lerp(r, 0.93, smooth(-0.14, -0.34, el));
        },
        { w: 88, h: 56 },
      );
      stache(c, m, 0.021, 0.072);
    },
  }),
  lola: () => ({
    H: size(GRAN, 1),
    skin: '#c48b62',
    head: { w: 1, h: 0.97, d: 0.95, jaw: 0.035, cheek: 0.075, chin: 0.04 },
    nose: 0.115,
    sleeve: 'short',
    top: '#8262b0',
    bottom: '#8262b0',
    legs: 'bare',
    shoe: slipper('#f2b632', '#6b3a5c', 0.205),
    face: eyes({
      ey: 0.0,
      ew: 0.142,
      eh: 0.15,
      by: 0.325,
      bc: 0.3,
      bt: 0.021,
      my: -0.45,
      ms: 0.25,
      blush: 0.4,
      iris: '#4b2c1b',
      brow: '#a5a0a4',
      lip: '#8a3a3a',
      age: 0.85,
      blink: 4.0,
      eyeMax: 1.1,
    }),
    dress(c) {
      const m = petals('#8262b0', '#f3d9f2', '#ffd166', 13);
      shirt(c, 'gran', m, { sz: 0.92 });
      c.skirt = mesh(
        turned(
          [
            [0.15, -0.34],
            [0.222, -0.355],
            [0.226, -0.345],
            [0.206, -0.21],
            [0.19, -0.09],
            [0.17, 0.0],
            [0.15, 0.065],
          ],
          { sx: 1.04, sz: 0.96, seg: 40, smoothN: 40 },
        ),
        m,
      );
      c.pelvis.add(c.skirt);
      const n = new T.TorusGeometry(0.07, 0.012, 8, 26);
      n.rotateX(PI / 2 - 0.2);
      n.translate(0, c.H.tl * 0.93, 0.006);
      c.spine.add(mesh(n, c.cloth('#f3d9f2')));
      const g = '#d9d7dc',
        hm = hair(
          c,
          g,
          (az, el) => {
            const a = Math.abs(az),
              top = 0.7 * Math.sqrt(Math.max(0, 1 - (a / 1.16) ** 2.3)) + 0.02,
              side = 1.14 + 0.22 * smooth(0, -0.3, el);
            let r = lerp(1.052 + 0.012 * C(az * 12) * smooth(1.3, 0.5, el), 0.86, inFace(az, el, top, side));
            r += 0.02 * smooth(0.4, 1.1, el);
            return lerp(r, 0.93, smooth(-0.3, -0.52, el));
          },
          { rim: 1 },
        );
      const bn = new T.SphereGeometry(c.H.hr * 0.42, 26, 20),
        p = bn.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i),
          k = 1 + 0.045 * C(Math.atan2(x, z) * 4 + y * 55);
        p.setXYZ(i, x * k, y * 0.84, z * k);
      }
      bn.computeVertexNormals();
      const b = onHead(c, new T.Group(), 0, 1.2, -0.22);
      b.add(mesh(bn, hm));
      const tie = new T.TorusGeometry(c.H.hr * 0.27, 0.012, 8, 22);
      tie.rotateX(PI / 2);
      tie.translate(0, -0.045, 0);
      b.add(mesh(tie, c.cloth('#f2b632')));
      glasses(c, '#6b4a34');
    },
    loose(c) {
      const s = c.sway;
      c.skirt.rotation.set(s.z * 0.3 - c.P.torso.x * 0.12, 0, s.x * 0.3);
    },
  }),
  teacher: () => ({
    H: size(WOMAN, 1.02),
    skin: '#c58a5f',
    head: { w: 0.98, h: 0.99, d: 0.95, jaw: 0.07, cheek: 0.055, chin: 0.025 },
    nose: 0.098,
    sleeve: 'short',
    top: '#a03a63',
    bottom: '#33384f',
    legs: 'bare',
    shoe: shoe('#33384f', '#1d2030', 0.205, 0.92),
    face: eyes({ lash: 0.18, bt: 0.024, blush: 0.34 }),
    dress(c) {
      shirt(c, 'woman', '#a03a63');
      const b = new T.TorusGeometry(0.066, 0.016, 8, 26);
      b.rotateX(PI / 2 - 0.35);
      b.translate(0, c.H.tl * 0.95, 0.012);
      c.spine.add(mesh(b, c.cloth('#fbeef3')));
      c.skirt = mesh(
        turned(
          [
            [0.1, -0.31],
            [0.15, -0.325],
            [0.155, -0.315],
            [0.158, -0.15],
            [0.152, -0.05],
            [0.14, 0.05],
          ],
          { sx: 1.05, sz: 0.88, seg: 36 },
        ),
        c.cloth('#33384f'),
      );
      c.pelvis.add(c.skirt);
      lace(c, '#2e6fd0');
      const m = hair(c, HAIR, (az, el) => {
        const a = Math.abs(az),
          top = 0.58 - 0.34 * smooth(0, 1.3, Math.abs(az - 0.3)) ** 1.5,
          side = 1.0;
        let r = lerp(1.075 + 0.01 * C(az * 14) * smooth(1.2, 0.5, el), 0.86, inFace(az, el, top, side));
        r += 0.03 * smooth(0.3, 1.1, el) + 0.05 * smooth(0.1, -0.7, el) * smooth(0.95, 1.3, a);
        return r;
      });
      longHair(c, m, 1.04, 1.14, 0.66);
      drops(c, '#f5efe0', 0.015);
    },
    loose(c, dt) {
      longSway(c, dt);
      c.skirt.rotation.set(c.sway.z * 0.22 - c.P.torso.x * 0.1, 0, c.sway.x * 0.22);
      c.lace.rotation.set(c.sway.z * 0.8 + c.P.torso.x * 0.5, 0, c.sway.x * 0.8);
    },
  }),
  neighbor: () => ({
    H: size(WOMAN, 0.98, { sw: 0.15 }),
    skin: '#cf9970',
    head: { w: 1.03, h: 0.96, d: 0.95, jaw: 0.03, cheek: 0.085, chin: 0.02 },
    nose: 0.105,
    sleeve: 'short',
    top: '#e76f51',
    bottom: '#5a6c45',
    legs: 'long',
    shoe: slipper('#ffffff', '#b5543c', 0.22),
    face: eyes({ lash: 0.16, blush: 0.45, bt: 0.026 }),
    dress(c) {
      shirt(c, 'woman', dots('#e76f51', '#fff4e6', 24, 0.2), { sx: 1.1 });
      hips(c, 'woman', '#5a6c45', { sx: 1.1 });
      collar(c, '#fff4e6', 0.4, 0.955, 0.011);
      const m = hair(
        c,
        '#2a1c19',
        (az, el) => lerp(1.1 + 0.05 * C(az * 9) * C(el * 8), 0.86, inFace(az, el, 0.5 + 0.05 * C(az * 9), 1.02)),
        {},
      );
      const g = [];
      for (let i = 0; i < 30; i++) {
        const a = i * 2.399,
          y = 1 - ((i + 0.5) / 30) * 1.45,
          r = Math.sqrt(Math.max(0, 1 - y * y)),
          x = S(a) * r,
          z = C(a) * r;
        if (z > 0.55 && y < 0.72) continue;
        const s = new T.SphereGeometry(c.H.hr * (0.23 + 0.07 * S(i * 5)), 12, 10);
        s.translate(x * c.H.hr * 1.05, y * c.H.hr * 1.02 + 0.01, z * c.H.hr * 1.05);
        g.push(s);
      }
      c.curls = new T.Group();
      c.curls.add(mesh(mergeGeometries(g), m));
      c.head.add(c.curls);
      drops(c, '#ffd166', 0.017);
    },
    loose(c) {
      c.curls.rotation.set(c.sway.z * 0.16, 0, c.sway.x * 0.16);
    },
  }),

  // SWEET, the mascot: a walking, talking bin with a sprout on her lid. Her name comes from the DENR's Solid Waste Enforcers and Educators Team.
  sweet: () => ({
    H: {
      ph: 0.255,
      tl: 0.055,
      neck: 0,
      hr: 0.29,
      sw: 0.266,
      shY: 0.455,
      hw: 0.085,
      ul: 0.115,
      ll: 0.105,
      ank: 0.046,
      al: 0.14,
      fl: 0.13,
      ar: 0.028,
      lr: 0.04,
      hd: 0.05,
      step: 0.26,
      speed: 0.95,
      lift: 0.07,
      fz: 0,
      off: 0.9,
      waddle: 0.03,
      chinY: 0.4,
      chinZ: 0.28,
      cheekX: 0.17,
    },
    skin: '#ff8fb0',
    head: { can: { r: 0.9, h: 1.04, t: 0.07 }, w: 1, h: 1, d: 1, jaw: 0, cheek: 0 },
    sleeve: 'bare',
    top: '#d9f23c',
    bottom: '#d9f23c',
    legs: 'bare',
    limb: '#2f8f57',
    glove: '#ffffff',
    shoe: shoe('#ffc93c', '#d98f14', 0.165, 1.12),
    sock: '#ffc93c',
    sockK: 1.45,
    sockL: 0.62,
    face: kidEyes({
      ex: 0.385,
      ey: 0.035,
      ew: 0.205,
      eh: 0.265,
      by: 0.405,
      bc: 0.26,
      bt: 0.032,
      bl: 0.17,
      my: -0.385,
      ms: 0.285,
      blush: 0.62,
      blushC: '#ff3f74',
      brow: '#8f1f47',
      lip: '#86193f',
      iris: '#4a2614',
      lash: 0.15,
      blink: 3.0,
    }),
    dress(c) {
      const h = c.H.hr,
        at0 = (y) => h * 0.9 * (1 + 0.07 * (y / (h * 1.04))),
        T0 = h * 1.04,
        R = at0(T0),
        ring = (y0, y1, o, m) => {
          const g = turned(
            [
              [at0(y0) + o - 0.004, y0],
              [at0(y0) + o, y0 + 0.004],
              [at0(y1) + o, y1 - 0.004],
              [at0(y1) + o - 0.004, y1],
            ],
            { seg: 48, smoothN: 10 },
          );
          c.head.add(mesh(g, m));
        };
      ring(-0.262, -0.148, 0.009, c.cloth('#d9f23c'));
      ring(-0.26, -0.244, 0.013, c.cloth('#f7fbff'));
      ring(-0.166, -0.15, 0.013, c.cloth('#f7fbff')); // the bright vest of a waste officer
      {
        const y = -0.205,
          g = new T.CylinderGeometry(at0(y + 0.034) + 0.013, at0(y - 0.034) + 0.013, 0.068, 30, 1, true, -0.62, 1.24),
          m = new T.Mesh(
            g,
            toon({
              map: canvasTex(512, 112, (x, w, q) => {
                x.fillStyle = '#d9f23c';
                x.fillRect(0, 0, w, q);
                x.fillStyle = '#17402c';
                x.font = '400 92px "Bowlby One", sans-serif';
                x.textAlign = 'center';
                x.textBaseline = 'middle';
                x.fillText('SWEET', w / 2, q * 0.56, w * 0.94);
              }),
              rim: 0,
            }),
          );
        m.position.y = y;
        c.head.add(m);
      }
      {
        const g = new T.CircleGeometry(R * 0.94, 36).rotateX(-PI / 2);
        g.translate(0, T0 + 0.002, 0);
        c.head.add(mesh(g, c.cloth('#8d2a4c'), false));
        ring(T0 - 0.03, T0 + 0.006, 0.01, c.cloth('#f06a92'));
      }
      const L = (c.lid = new T.Group());
      L.position.set(0, T0 + 0.004, -R * 0.94);
      {
        const g = turned(
          [
            [R * 1.0, 0],
            [R * 1.115, 0.002],
            [R * 1.13, 0.02],
            [R * 1.05, 0.046],
            [R * 0.66, 0.08],
            [0, 0.094],
          ],
          { seg: 48 },
        );
        g.translate(0, 0, R * 0.94);
        L.add(mesh(g, c.cloth('#3fae5a')));
        const u = new T.CircleGeometry(R * 1.1, 40).rotateX(PI / 2);
        u.translate(0, 0.002, R * 0.94);
        L.add(mesh(u, c.cloth('#2f8f4a')));
      }
      {
        const t = (c.tuft = new T.Group());
        t.position.set(0, 0.088, R * 0.94);
        const st = limb(0.012, 0.009, 0.075, 8);
        t.add(mesh(st, c.cloth('#2c8a45')));
        for (const s of [-1, 1]) {
          const g = new T.SphereGeometry(0.5, 18, 12),
            p = g.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const x = p.getX(i) + 0.5,
              k = S(Math.min(1, x * 1.05) * PI) ** 0.7;
            p.setXYZ(i, x, p.getY(i) * 0.16 * k + 0.55 * x * x, p.getZ(i) * 0.62 * k);
          }
          g.scale(0.15, 0.15, 0.15);
          if (s < 0) g.rotateY(PI);
          g.translate(0, 0.066, 0);
          g.computeVertexNormals();
          t.add(mesh(g, toon({ color: s < 0 ? '#6cc94f' : '#8bdc5c', rim: 1.4, side: T.DoubleSide })));
        }
        L.add(t);
      }
      {
        const g = turned(
          [
            [0, -0.03],
            [0.15, -0.026],
            [0.19, 0.0],
            [0.19, 0.02],
            [0, 0.03],
          ],
          { seg: 30 },
        );
        c.pelvis.add(mesh(g, c.cloth('#d9547f')));
      }
      c.head.add(L);
      c.lidT = 0;
      c.lidK = 0;
    },
    loose(c, dt) {
      const a = c.acts.at(-1)?.name,
        k = c.face.laugh > 0 ? 0.26 + 0.2 * Math.abs(S(c.t * 15)) : /cheer|yay|hop/.test(a ?? '') ? 0.2 : 0;
      c.lidK += (Math.max(k, c.lidT) - c.lidK) * Math.min(1, dt * 12);
      c.lid.rotation.x = -c.lidK * 1.5;
      c.tuft.rotation.set(c.sway.z * 1.0, 0, c.sway.x * 1.2);
    },
  }),
  // Kuya Dado collects the barangay's waste. Thick gloves, long sleeves, boots and a bright vest.
  dado: () => ({
    H: size(MAN, 1.0, { sw: 0.18, ar: 0.054 }),
    skin: '#a76f48',
    head: { w: 1.02, h: 0.98, d: 0.95, jaw: 0.02, cheek: 0.065, chin: 0.04 },
    nose: 0.128,
    sleeve: 'long',
    top: '#2f74b8',
    cuff: '#25609c',
    bottom: '#3a3f58',
    legs: 'long',
    glove: '#ff9a2e',
    shoe: shoe('#2b3342', '#15181e', 0.255, 1.18),
    sock: '#2b3342',
    sockK: 1.04,
    sockL: 0.46,
    face: eyes({ ex: 0.32, ew: 0.138, eh: 0.158, bt: 0.04, blush: 0.26, my: -0.48, ms: 0.25 }),
    dress(c) {
      shirt(c, 'man', '#2f74b8');
      hips(c, 'man', '#3a3f58');
      vest(c, '#ff8a1f', '#fdf6c8');
      collar(c, '#25609c', 0.42, 0.965, 0.012);
      hair(
        c,
        HAIR,
        (az, el) => {
          let r = lerp(1.04, 0.86, inFace(az, el, 0.62, 1.2));
          r = lerp(r, 0.94, smooth(0.28, 0.46, el));
          return lerp(r, 0.93, smooth(-0.18, -0.38, el));
        },
        { w: 72, h: 48 },
      );
      capOn(c, '#2f9e5b', '#1f6f42', { text: 'ECO' });
    },
  }),
  // Mang Tino looks after the school grounds.
  tino: () => ({
    H: size(MAN, 0.97, { stoop: 0.07 }),
    skin: '#b67c50',
    head: { w: 1.0, h: 0.99, d: 0.95, jaw: 0.0, cheek: 0.055, chin: 0.05 },
    nose: 0.132,
    sleeve: 'short',
    top: '#3f8f9c',
    bottom: '#4a4f63',
    legs: 'long',
    shoe: shoe('#4a3a30', '#2d2420', 0.245, 1.1),
    face: eyes({
      ex: 0.315,
      ew: 0.13,
      eh: 0.146,
      bt: 0.04,
      blush: 0.22,
      age: 0.75,
      my: -0.52,
      ms: 0.24,
      brow: '#8f8b90',
    }),
    dress(c) {
      shirt(c, 'man', '#3f8f9c');
      hips(c, 'man', '#4a4f63');
      polo(c, '#2d6d78', 0.076, 0.975);
      const m = hair(
        c,
        '#bdb9be',
        (az, el) => {
          const a = Math.abs(az),
            top = 0.72 - 0.16 * a * a,
            side = 1.14;
          let r = lerp(1.045 + 0.008 * C(az * 18), 0.86, inFace(az, el, top, side));
          r += 0.02 * smooth(0.4, 1.0, el);
          return lerp(r, 0.93, smooth(-0.16, -0.36, el));
        },
        { w: 88, h: 56, rim: 1 },
      );
      stache(c, m, 0.021, 0.074);
      {
        const n = rbox(0.074, 0.024, 0.006, 0.003);
        n.translate(0.072, c.H.tl * 0.68, c.H.sw * 0.925);
        c.spine.add(mesh(n, c.cloth('#fffdf6')));
      }
    },
  }),

  // ---- the barangay. Kap is the player, as a woman or as a man, in a white polo and a blue vest with a KAP badge
  kapitana: () => ({
    H: size(WOMAN, 1.04, { sw: 0.152 }),
    skin: '#c58a5f',
    head: { w: 1.0, h: 0.98, d: 0.95, jaw: 0.06, cheek: 0.06, chin: 0.025 },
    nose: 0.1,
    sleeve: 'short',
    top: '#fbf7ec',
    bottom: '#2c3a66',
    legs: 'long',
    shoe: shoe('#3a3f58', '#1d2030', 0.215, 0.98),
    face: eyes({ lash: 0.17, bt: 0.027, blush: 0.36, age: 0.16 }),
    dress(c) {
      shirt(c, 'woman', '#fbf7ec');
      hips(c, 'woman', '#2c3a66');
      vest(c, '#2456b8', '#ffd23c', WVEST);
      polo(c, '#1f3f7a', 0.07, 0.965);
      kapBadge(c);
      const m = hair(c, HAIR, (az, el) => {
        const a = Math.abs(az),
          x = az + 0.34,
          top = 0.6 - 0.46 * smooth(0, 1.5, Math.abs(x)) ** 1.4 * (x > 0 ? 1 : 1.4),
          side = 1.0 + 0.04 * smooth(0.1, -0.5, el);
        let r = lerp(1.085 + 0.01 * C(az * 15) * smooth(1.2, 0.4, el), 0.86, inFace(az, el, top, side));
        r += 0.035 * smooth(0.3, 1.1, el) + 0.085 * smooth(0.15, -0.55, el) * smooth(0.88, 1.25, a);
        const part = Math.exp(-((az + 0.34) ** 2) / 0.004) * smooth(0.58, 0.85, el);
        return lerp(r - 0.02 * part, 0.93, smooth(-0.66, -0.9, el));
      });
      longHair(c, m, 1.06, 0.72, 0.68);
      drops(c, '#f4b400', 0.018);
    },
    loose: longSway,
  }),
  kapitan: () => ({
    H: size(MAN, 1.02, { sw: 0.178 }),
    skin: '#a86d44',
    head: { w: 1.01, h: 0.99, d: 0.95, jaw: 0.02, cheek: 0.055, chin: 0.045 },
    nose: 0.124,
    sleeve: 'short',
    top: '#fbf7ec',
    bottom: '#2c3a66',
    legs: 'long',
    shoe: shoe('#2d2420', '#15110f', 0.25, 1.1),
    face: eyes({ ex: 0.318, ew: 0.138, eh: 0.158, bt: 0.038, bc: 0.19, blush: 0.22, my: -0.5, ms: 0.245, age: 0.16 }),
    dress(c) {
      shirt(c, 'man', '#fbf7ec');
      hips(c, 'man', '#2c3a66');
      vest(c, '#2456b8', '#ffd23c');
      polo(c, '#1f3f7a', 0.076, 0.975);
      kapBadge(c);
      hair(
        c,
        HAIR,
        (az, el) => {
          const a = Math.abs(az),
            x = az + 0.46,
            top = 0.66 - 0.16 * smooth(0, 1.4, Math.abs(x)) * (x > 0 ? 1 : 0.5) - 0.06 * a * a,
            side = 1.15;
          let r = lerp(1.052 + 0.007 * C(az * 20 + el * 4), 0.86, inFace(az, el, top, side));
          r += (0.03 + 0.045 * smooth(-0.6, 0.8, az)) * smooth(0.42, 1.0, el);
          const part = Math.exp(-((az + 0.46) ** 2) / 0.004) * smooth(0.6, 0.85, el);
          return lerp(r - 0.022 * part, 0.93, smooth(-0.14, -0.34, el));
        },
        { w: 96, h: 60 },
      );
    },
  }),
  // Kagawad Lita heads the barangay's committee on the environment
  lita: () => ({
    H: size(WOMAN, 0.98, { sw: 0.148, stoop: 0.03 }),
    skin: '#c08a60',
    head: { w: 1.0, h: 0.97, d: 0.95, jaw: 0.045, cheek: 0.075, chin: 0.03 },
    nose: 0.106,
    sleeve: 'short',
    top: '#d99a1f',
    bottom: '#5b4636',
    legs: 'long',
    shoe: shoe('#6b3a5c', '#3b2030', 0.21, 0.96),
    face: eyes({ ew: 0.148, eh: 0.166, lash: 0.15, bt: 0.024, blush: 0.36, age: 0.45, brow: '#4a352e' }),
    dress(c) {
      shirt(c, 'woman', '#d99a1f', { sx: 1.09 });
      hips(c, 'woman', '#5b4636', { sx: 1.09 });
      polo(c, '#8a5a12', 0.07, 0.965);
      lace(c, '#8e2f4f');
      hair(c, '#46312a', (az, el) => {
        const a = Math.abs(az),
          x = az - 0.4,
          top = 0.62 - 0.36 * smooth(0, 1.5, Math.abs(x)) ** 1.3,
          side = 1.04 + 0.1 * smooth(0, -0.3, el);
        let r = lerp(1.085 + 0.014 * C(az * 11 + 1) * smooth(1.3, 0.4, el), 0.86, inFace(az, el, top, side));
        r += 0.07 * smooth(0.35, 1.1, el) + 0.035 * smooth(0.2, -0.2, el) * smooth(0.95, 1.3, a);
        return lerp(r, 0.93, smooth(-0.34, -0.56, el));
      });
      glasses(c, '#8e2f4f');
      drops(c, '#f5efe0', 0.014);
    },
    loose(c) {
      c.lace.rotation.set(c.sway.z * 0.8 + c.P.torso.x * 0.5, 0, c.sway.x * 0.8);
    },
  }),
  // Mang Gusting runs the eatery at the corner. A red apron, and a towel on his shoulder
  gusting: () => ({
    H: size(MAN, 0.97, { sw: 0.19, ar: 0.056 }),
    skin: '#a76f48',
    head: { w: 1.04, h: 0.97, d: 0.96, jaw: -0.01, cheek: 0.085, chin: 0.045 },
    nose: 0.138,
    sleeve: 'bare',
    top: '#f7f3e8',
    bottom: '#4a5a72',
    legs: 'long',
    shoe: slipper('#36a0e0', '#2b3a55', 0.245),
    face: eyes({ ex: 0.318, ew: 0.134, eh: 0.15, bt: 0.042, blush: 0.34, age: 0.4, my: -0.54, ms: 0.25 }),
    dress(c) {
      const A = { sx: 1.1, sz: 0.98 };
      shirt(c, 'man', '#f7f3e8', A);
      hips(c, 'man', '#4a5a72', A);
      collar(c, '#e4ddcb', 0.46, 0.93, 0.01);
      {
        const P = [
            [1.08, -0.34],
            [1.115, -0.1],
            [1.1, 0.1],
            [1.1, 0.34],
            [1.135, 0.6],
          ],
          g = new T.LatheGeometry(
            new T.SplineCurve(P.map(([r, y]) => new T.Vector2(r * c.H.sw, y * c.H.tl))).getPoints(14),
            24,
            -1.02,
            2.04,
          );
        g.scale(1.13, 1, 1.02);
        g.computeVertexNormals();
        c.spine.add(mesh(g, toon({ color: '#d9402f', side: T.DoubleSide, rim: 0.9 })));
        const pk = rbox(0.15, 0.085, 0.012, 0.006);
        pk.translate(0, c.H.tl * 0.14, c.H.sw * 1.15);
        c.spine.add(mesh(pk, c.cloth('#b8321f')));
        for (const s of [-1, 1]) {
          const st = new T.TubeGeometry(
            new T.CatmullRomCurve3([
              V(s * 0.12, c.H.tl * 0.585, 0.172),
              V(s * 0.108, c.H.tl * 0.8, 0.128),
              V(s * 0.072, c.H.tl * 0.97, 0.03),
            ]),
            10,
            0.0085,
            6,
          );
          c.spine.add(mesh(st, c.cloth('#d9402f')));
        }
      }
      {
        const tw = new T.Group(),
          g = new T.PlaneGeometry(0.105, 0.4, 4, 22),
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i),
            v = p.getY(i) / 0.4,
            a = v * 2.5,
            R = 0.085;
          p.setXYZ(
            i,
            x + 0.004 * S(v * 20),
            C(a) * R + (Math.abs(v) > 0.3 ? -(Math.abs(v) - 0.3) * 0.28 : 0),
            S(-a) * R * 1.08,
          );
        }
        g.computeVertexNormals();
        const m = printed(
          '#fffdf6',
          'towel',
          '{ float d=abs(vPp.x); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80,0.16,0.10), smoothstep(0.004,0.0,abs(d-0.036)-0.004)); }\n',
        );
        m.side = T.DoubleSide;
        tw.add(mesh(g, m));
        tw.position.set(0.128, c.H.tl * 0.8, -0.004);
        tw.rotation.z = -0.2;
        c.spine.add(tw);
      }
      const m = hair(
        c,
        HAIR,
        (az, el) => {
          const a = Math.abs(az),
            top = 0.78 + 0.16 * Math.exp(-(((a - 0.42) / 0.2) ** 2)) - 0.3 * smooth(0.55, 1.1, a),
            side = 1.17;
          let r = lerp(1.04 + 0.01 * C(az * 24), 0.86, inFace(az, el, top, side));
          r += 0.018 * smooth(0.6, 1.1, el);
          return lerp(r, 0.93, smooth(-0.12, -0.32, el));
        },
        { w: 96, h: 60 },
      );
      stache(c, m, 0.026, 0.086);
    },
  }),
  // Engr. Tess comes from the municipal environment office
  tess: () => ({
    H: size(WOMAN, 1.0),
    skin: '#cf9970',
    head: { w: 0.97, h: 1.0, d: 0.95, jaw: 0.08, cheek: 0.05, chin: 0.025 },
    nose: 0.094,
    sleeve: 'long',
    top: '#5fb7e8',
    cuff: '#3f94c6',
    bottom: '#33384f',
    legs: 'long',
    shoe: shoe('#f4f1e8', '#1d7a37', 0.215, 0.98),
    face: eyes({ lash: 0.18, bt: 0.023, blush: 0.34 }),
    dress(c) {
      shirt(c, 'woman', '#5fb7e8');
      hips(c, 'woman', '#33384f');
      polo(c, '#3f94c6', 0.068, 0.965);
      lace(c, '#1d7a37');
      const m = hair(c, HAIR, (az, el) => {
        const a = Math.abs(az),
          top = 0.5 - 0.05 * a * a,
          side = 1.06;
        let r = lerp(1.05 + 0.007 * C(az * 26) * smooth(1.3, 0.4, el), 0.86, inFace(az, el, top, side));
        r += 0.02 * smooth(0.4, 1.1, el);
        return lerp(r, 0.93, smooth(-0.34, -0.56, el));
      });
      {
        const R = c.H.hr,
          g = turned(
            [
              [0.02, -1.1],
              [0.16, -1.02],
              [0.3, -0.62],
              [0.34, -0.22],
              [0.22, 0.04],
              [0.1, 0.1],
            ].map(([r, y]) => [r * R, y * R]),
            { seg: 22, smoothN: 24 },
          );
        c.long = onHead(c, new T.Group(), 0, 0.42, -1.02);
        g.rotateX(0.3);
        c.long.add(mesh(g, m));
        const t = new T.TorusGeometry(R * 0.17, 0.014, 8, 20);
        t.rotateX(PI / 2 + 0.3);
        c.long.add(mesh(t, c.cloth('#1fa79a')));
      }
      drops(c, '#f5efe0', 0.014);
    },
    loose(c, dt) {
      c.long.rotation.set(c.sway.z * 0.7 - c.P.head.x * 0.5, 0, c.sway.x * 0.8);
      c.lace.rotation.set(c.sway.z * 0.8 + c.P.torso.x * 0.5, 0, c.sway.x * 0.8);
      void dt;
    },
  }),
};

// ---- parts shared by several people
function tuftSway(c) {
  if (c.tuft) c.tuft.rotation.set(c.sway.z * 1.1, 0, c.sway.x * 1.1);
}
function longHair(c, m, w, len, d) {
  // a curtain of hair behind the neck
  const R = c.H.hr,
    g = turned(
      [
        [0.02, -len],
        [0.62, -len * 0.985],
        [0.86, -len * 0.86],
        [0.98, -len * 0.55],
        [1.0, -0.2],
        [0.92, 0.25],
        [0.5, 0.55],
      ].map(([r, y]) => [r * R * w, y * R]),
      { seg: 40, sx: 1, sz: d, smoothN: 30 },
    ),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i)),
      y = p.getY(i),
      k = 1 + 0.018 * C(a * 14) * smooth(0, -R, y);
    let z = p.getZ(i) * k;
    if (z > 0) z *= 0.35;
    p.setXYZ(i, p.getX(i) * k, y, z);
  }
  g.computeVertexNormals();
  c.long = onHead(c, new T.Group(), 0, 0.05, -0.42);
  c.long.add(mesh(g, m));
}
function longSway(c) {
  c.long.rotation.set(c.sway.z * 0.3 - c.P.head.x * 0.55 - c.P.torso.x * 0.3, 0, c.sway.x * 0.35);
}
function collar(c, col, r, y, t) {
  const g = new T.TorusGeometry(c.H.sw * r * 1.12, t, 8, 26);
  g.scale(1.08, 1, 1);
  g.rotateX(PI / 2 - 0.18);
  g.translate(0, c.H.tl * y, 0.004);
  c.spine.add(mesh(g, c.cloth(col)));
}
function polo(c, col, r, y) {
  const p = [];
  for (const s of [-1, 1]) {
    const k = rbox(0.082, 0.016, 0.062, 0.007);
    at(k, s * 0.05, c.H.tl * 0.945, 0.078, 0.66, s * 0.46, -s * 0.46);
    p.push(k);
  }
  const t = new T.TorusGeometry(r, 0.018, 8, 26, PI * 1.5);
  t.rotateZ(PI * 0.75 + PI / 2);
  t.rotateX(PI / 2);
  t.translate(0, c.H.tl * y, -0.002);
  p.push(t.toNonIndexed ? t : t);
  const pk = rbox(0.022, 0.1, 0.01, 0.004);
  pk.translate(0, c.H.tl * 0.8, c.H.sw * 0.9);
  for (const q of p) q.deleteAttribute('uv');
  pk.deleteAttribute('uv');
  c.spine.add(mesh(mergeGeometries([...p, pk]), c.cloth(col)));
}

const WVEST = [
  [1.13, -0.16],
  [1.1, 0],
  [1.03, 0.24],
  [1.135, 0.58],
  [1.065, 0.82],
  [0.7, 0.935],
];
function vest(c, col, ref, own) {
  // a safety vest: open in front, with two bright bands
  const arc = (pts, a0, a1, m, k = 1) => {
    const g = new T.LatheGeometry(
      new T.SplineCurve(pts.map(([r, y]) => new T.Vector2(r * c.H.sw * k, y * c.H.tl))).getPoints(16),
      34,
      a0,
      a1 - a0,
    );
    g.scale(1.07, 1, 0.92);
    g.computeVertexNormals();
    c.spine.add(mesh(g, m));
  };
  const P = own ?? [
      [1.07, -0.14],
      [1.1, 0],
      [1.085, 0.3],
      [1.145, 0.6],
      [1.085, 0.82],
      [0.7, 0.935],
    ],
    m = toon({ color: col, side: T.DoubleSide, rim: 0.9 }),
    r = toon({ color: ref, side: T.DoubleSide, rim: 1.2, emissive: ref, ei: 0.16 });
  arc(P, 0.26, PI * 2 - 0.26, m, 1.02);
  for (const y of [0.08, 0.4]) {
    const q = [0, 0.5, 1].map((u) => {
      const t = y + u * 0.085;
      for (let i = 1; i < P.length; i++)
        if (P[i][1] >= t) {
          const a = P[i - 1],
            b = P[i];
          return [lerp(a[0], b[0], (t - a[1]) / (b[1] - a[1])), t];
        }
      return P[0];
    });
    arc(q, 0.27, PI * 2 - 0.27, r, 1.045);
  }
}
function lace(c, col) {
  c.lace = new T.Group();
  c.lace.position.set(0, c.H.tl * 0.92, 0.04);
  const g = [];
  for (const s of [-1, 1])
    g.push(
      new T.TubeGeometry(
        new T.CatmullRomCurve3([V(s * 0.062, 0.0, 0.0), V(s * 0.055, -0.06, 0.085), V(s * 0.012, -0.175, 0.112)]),
        12,
        0.0055,
        6,
      ),
    );
  c.lace.add(mesh(mergeGeometries(g), c.cloth(col)));
  const id = rbox(0.06, 0.08, 0.008, 0.005);
  id.translate(0, -0.215, 0.116);
  c.lace.add(mesh(id, c.cloth('#ffffff')));
  const ph = rbox(0.03, 0.034, 0.004, 0.003);
  ph.translate(0, -0.205, 0.122);
  c.lace.add(mesh(ph, c.cloth(col)));
  c.spine.add(c.lace);
}
function kapBadge(c) {
  const p = new T.Mesh(
      new T.CircleGeometry(0.046, 30),
      toon({
        map: canvasTex(200, 200, (x, w) => {
          x.fillStyle = '#ffd23c';
          x.fillRect(0, 0, w, w);
          x.strokeStyle = '#1f3f7a';
          x.lineWidth = 16;
          x.beginPath();
          x.arc(w / 2, w / 2, w / 2 - 9, 0, 7);
          x.stroke();
          x.fillStyle = '#1f3f7a';
          x.font = '400 76px "Bowlby One", sans-serif';
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText('KAP', w / 2, w * 0.54, w * 0.74);
        }),
        rim: 0.4,
      }),
    ),
    k = c.H.sw;
  p.position.set(k * 0.6, c.H.tl * 0.66, k * 0.955);
  p.rotation.set(-0.08, 0.5, 0);
  c.spine.add(p);
}

function drops(c, col, r) {
  const g = [];
  for (const s of [-1, 1]) {
    const e = new T.SphereGeometry(r, 12, 10);
    e.translate(s * c.H.hr * 1.02, -c.H.hr * 0.3, 0.0);
    g.push(e);
  }
  c.head.add(mesh(mergeGeometries(g), toon({ color: col, rim: 2 })));
}
function stache(c, m, r, l) {
  const g = [];
  for (const s of [-1, 1]) {
    const q = limb(r, 0.0065, l, 10);
    q.rotateZ(-s * (PI / 2 + 0.26));
    q.translate(s * 0.004, -c.H.hr * 0.265, c.H.hr * 0.955);
    g.push(q);
  }
  c.head.add(mesh(mergeGeometries(g), m));
}
function glasses(c, col) {
  const H = c.H,
    q = V(),
    gl = [],
    rr = H.hr * 0.262;
  for (const s of [-1, 1]) {
    const tr = new T.TorusGeometry(rr, 0.0068, 10, 40);
    headPoint(V(s * S(0.345), 0, C(0.345)), c.o.head, q);
    tr.rotateY(s * 0.27);
    tr.translate(q.x * H.hr * 1.03, -0.004, q.z * H.hr * 1.085);
    gl.push(tr);
    gl.push(
      new T.TubeGeometry(
        new T.CatmullRomCurve3([
          V(s * (Math.abs(q.x) * H.hr + rr * 0.98), 0.008, H.hr * 0.8),
          V(s * H.hr * 1.03, 0.018, H.hr * 0.35),
          V(s * H.hr * 1.06, 0.01, -H.hr * 0.06),
        ]),
        10,
        0.0052,
        6,
      ),
    );
  }
  const br = new T.TorusGeometry(0.02, 0.006, 8, 14, PI);
  br.translate(0, 0.004, H.hr * 1.045);
  gl.push(br);
  c.head.add(mesh(mergeGeometries(gl), toon({ color: col, rim: 2 }), false));
  const lens = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.07, depthWrite: false });
  for (const s of [-1, 1]) {
    const l = new T.CircleGeometry(rr, 28);
    headPoint(V(s * S(0.345), 0, C(0.345)), c.o.head, q);
    l.rotateY(s * 0.27);
    l.translate(q.x * H.hr * 1.03, -0.004, q.z * H.hr * 1.085);
    c.head.add(new T.Mesh(l, lens));
  }
}
function capOn(c, col, brim, o = {}) {
  // a cap; its brim points where o.side says
  const R = c.H.hr,
    g = new T.Group();
  const cap = turned(
    [
      [1.025, -0.13],
      [1.04, 0.0],
      [0.98, 0.26],
      [0.66, 0.54],
      [0.0, 0.64],
    ].map(([r, y]) => [r * R, y * R * (o.peak ? 0.72 : 1)]),
    { seg: 40, sz: 0.97 },
  );
  g.add(mesh(cap, c.cloth(col)));
  const bt = new T.SphereGeometry(R * 0.065, 10, 8);
  bt.translate(0, R * 0.64 * (o.peak ? 0.72 : 1), 0);
  g.add(mesh(bt, c.cloth(brim)));
  const bl = new T.SphereGeometry(0.5, 28, 10, 0, PI * 2, 0, PI / 2);
  bl.scale(R * 1.42, R * 0.19, R * 1.02);
  bl.rotateX(o.peak ? 0.3 : 0.1);
  bl.translate(0, -R * 0.02, R * (o.peak ? 0.82 : 0.96));
  const b = new T.Group();
  b.add(mesh(bl, toon({ color: brim, side: T.DoubleSide })));
  b.rotation.y = o.side ?? 0;
  g.add(b);
  if (o.peak) {
    const st = star5(R * 0.15, 0.008);
    st.translate(0, R * 0.12, R * 1.0);
    g.add(mesh(st, c.cloth('#ffd24a')));
    const crown = turned(
      [
        [1.02, 0.18],
        [1.2, 0.3],
        [1.18, 0.42],
        [0.6, 0.5],
        [0, 0.52],
      ].map(([r, y]) => [r * R, y * R]),
      { seg: 40 },
    );
    g.add(mesh(crown, c.cloth(col)));
  }
  if (o.text) {
    const m = new T.Mesh(
      new T.CylinderGeometry(R * 1.045, R * 1.05, R * 0.3, 24, 1, true, -0.62, 1.24),
      toon({
        map: canvasTex(256, 64, (x, w, h) => {
          x.fillStyle = col;
          x.fillRect(0, 0, w, h);
          x.fillStyle = '#ffe766';
          x.font = '400 46px "Bowlby One", sans-serif';
          x.textAlign = 'center';
          x.fillText(o.text, w / 2, 49);
        }),
        rim: 0,
      }),
    );
    m.position.y = R * 0.12;
    g.add(m);
  }
  g.rotation.x = -0.1;
  onHead(c, g, 0, o.up ?? 0.4, -0.02);
}

export function star5(r, d, inner = 0.46) {
  const s = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = PI / 2 + (i * PI) / 5,
      q = i % 2 ? r * inner : r;
    s[i ? 'lineTo' : 'moveTo'](C(a) * q, S(a) * q);
  }
  return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
}

// rain capes and boots, to put on and take off
const CAPE = {
  ate: ['#ffc400', '#e23d28'],
  kuyaYou: ['#ffc400', '#2b59c3'],
  migo: ['#3fbf7a', '#ffc400'],
  tonton: ['#2f8fe0', '#e23d28'],
  isay: ['#f7a8c0', '#127a4b'],
  mama: ['#f0609a', '#127a4b'],
  papa: ['#3577b8', '#2b3a55'],
  lola: ['#8fd0f5', '#c2477f'],
  kuya: ['#ff8a1f', '#2b3a55'],
  neighbor: ['#b88ae0', '#127a4b'],
  teacher: ['#8fd0f5', '#a03a63'],
  tino: ['#ffc400', '#2b3342'],
  dado: ['#ffc400', '#2b3342'],
  kapitana: ['#ffd23c', '#1f3f7a'],
  kapitan: ['#ffd23c', '#1f3f7a'],
  lita: ['#f0a35c', '#8e2f4f'],
  gusting: ['#8fd0f5', '#2b3342'],
  tess: ['#8fd0a0', '#1d7a37'],
};
export function wear(c, o = {}) {
  if (!c.H) return;
  const w = (c.gear ??= {}),
    [cc, bc] = CAPE[c.name] ?? ['#ffc400', '#e23d28'],
    H = c.H;
  for (const g of [c.aR, c.aL])
    g.palm.material = o.gloves ? c.cloth(o.gloves === true ? '#ff9a2e' : o.gloves) : g.palm0;
  if (o.cape && !w.cape) {
    const g = (w.cape = new T.Group()),
      m = toon({ color: cc, side: T.DoubleSide, rim: 1.5 });
    g.add(
      mesh(
        prof(
          c,
          [
            [2.02, -0.1],
            [2.14, -0.04],
            [2.04, 0.26],
            [1.88, 0.55],
            [1.62, 0.79],
            [1.02, 0.94],
            [0.44, 1.0],
          ],
          { sx: 1.02, sz: 0.94, smoothN: 40 },
        ),
        m,
      ),
    );
    const hm = new T.TorusGeometry(H.sw * 0.64, H.sw * 0.2, 10, 26);
    hm.scale(1.05, 1, 1);
    hm.rotateX(PI / 2 - 0.42);
    hm.translate(0, H.tl * 0.985, -H.sw * 0.12);
    g.add(mesh(hm, m));
    const b = new T.SphereGeometry(H.sw * 0.1, 10, 8);
    b.translate(0, H.tl * 0.8, H.sw * 1.52);
    g.add(mesh(b, c.cloth('#fffdf6')));
    c.spine.add(g);
  }
  if (o.boots && !w.boots) {
    w.boots = [];
    for (const l of [c.lR, c.lL]) {
      const k = H.lr / 0.055,
        up = new T.Group(),
        ft = new T.Group(),
        m = c.cloth(bc);
      const sh = limb(H.lr * 1.3, H.lr * 1.2, H.ll * 0.46);
      sh.translate(0, H.ll * 0.56, 0);
      up.add(mesh(sh, m));
      const rm = new T.TorusGeometry(H.lr * 1.24, H.lr * 0.16, 8, 20);
      rm.rotateX(PI / 2);
      rm.translate(0, H.ll * 0.55, 0);
      up.add(mesh(rm, c.cloth('#fffdf6')));
      const len = H.lr * 4.5,
        a = new T.SphereGeometry(0.5, 18, 14);
      a.scale(0.122 * k, 0.108 * k, len);
      a.translate(0, 0.006, len * 0.17);
      const p = a.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.03) p.setY(i, -0.03);
      a.computeVertexNormals();
      ft.add(mesh(a, m));
      const so = rbox(0.112 * k, 0.02, len * 0.94, 0.009);
      so.translate(0, -0.036, len * 0.17);
      ft.add(mesh(so, c.cloth('#2b3342')));
      l.lo.add(up);
      l.foot.add(ft);
      w.boots.push([up, ft, l.foot.children[0]]);
    }
  }
  if ((o.bare || o.slip) && !w.feet) {
    w.feet = [c.lR, c.lL].map((l) => {
      const a = l.foot.children[0],
        k = H.lr / 0.055,
        g = new T.SphereGeometry(0.5, 16, 12);
      g.scale(0.088 * k, 0.06, 0.156);
      g.translate(0, -0.008, 0.033);
      const f = mesh(g, c.skin),
        own = a.children.length === 3,
        s = own ? a : slipper('#36a0e0', '#f5f1e6', 0.182)(1, c);
      l.foot.add(f);
      if (!own) l.foot.add(s);
      return [a, f, s];
    });
  } // the ones who wear shoes get slippers too
  if (w.feet)
    for (const [a, f, s] of w.feet) {
      const q = o.bare || o.slip;
      f.visible = !!o.bare;
      s.visible = !!o.slip;
      if (a !== s || !q) a.visible = !q && !o.boots;
    }
  if (w.cape) w.cape.visible = !!o.cape;
  if (w.boots)
    for (const [a, b, shoe] of w.boots) {
      a.visible = b.visible = !!o.boots;
      shoe.visible = !o.boots;
    }
}
const SWAP = {
  clap: 'yay',
  think: 'look',
  heart: 'talkB',
  cheeks: 'shrug',
  wipe: 'nod',
  mano: 'bow',
  cough: 'shake',
  shh: 'look',
  breathe: 'nod',
  pull: 'talkB',
  knock: 'yay',
  hug: 'talkB',
  pat: 'talkR',
  cover: 'shrug',
  shiver: 'wobble',
};
export function person(id) {
  const c = new Human({ name: id, ...CAST[id]() });
  c.who = id;
  if (id === 'sweet') {
    const P = Object.getPrototypeOf(c);
    c.act = (n, o) => P.act.call(c, SWAP[n] ?? n, o);
  }
  return c;
}
