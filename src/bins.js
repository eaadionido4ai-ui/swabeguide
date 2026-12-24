// Ang apat na lalagyan. One set of pictures is used on the 3D bins and on the buttons, so they always match.
import * as T from 'three';
import { toon, damp } from './mat.js';

import { rbox, turned } from './geo.js';
import { canvasTex } from './cast.js';
import { URI, SUB, SAAN } from './items.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos;

// pictures on a 48 x 48 field: w is the shape, k the line drawn over it
const arc = (a0, a1, r = 14.5) => {
  const p = (a, q = r) => [24 + Math.cos(a) * q, 24 + Math.sin(a) * q],
    [x0, y0] = p(a0),
    [x1, y1] = p(a1),
    h = a1 + 0.42,
    [tx, ty] = p(h),
    [ix, iy] = p(a1, r - 6.6),
    [ox, oy] = p(a1, r + 6.6),
    f = (n) => n.toFixed(1);
  return {
    s: `M${f(x0)} ${f(y0)}A${r} ${r} 0 0 1 ${f(x1)} ${f(y1)}`,
    h: `M${f(ix)} ${f(iy)}L${f(tx)} ${f(ty)}L${f(ox)} ${f(oy)}Z`,
  };
};
const A3 = [0, 1, 2].map((i) => arc(-PI / 2 + (i * PI * 2) / 3 + 0.12, -PI / 2 + ((i + 1) * PI * 2) / 3 - 0.62));
export const ICON = {
  b: {
    w: 'M9 8C28 6 42 15 41 30C40 39 32 43 24 42C12 40 7 27 9 8Z',
    k: 'M14 14C22 21 28 30 31 45M20.500 20.500L20 30M26.500 27.500L35 25',
    lw: 3.4,
  },
  r: { w: A3.map((a) => a.h).join(''), k: A3.map((a) => a.s).join(''), lw: 5.6, self: true },
  t: {
    w: 'M18.500 15C16.500 12 14.500 9.500 13.500 5.500C17.500 7.500 20.500 6.500 24 4.500C27.500 6.500 30.500 7.500 34.500 5.500C33.500 9.500 31.500 12 29.500 15C38 20 42 28 41 35C40 42 34 44 24 44C14 44 8 42 7 35C6 28 10 20 18.500 15Z',
    k: 'M17.500 15.500H30.500M17 27C16 30 15.500 33 16 36M24.500 25V31',
    lw: 3.2,
  },
  may: {
    w: 'M17 13.500C14.800 10.500 14.600 7.500 16.500 5H31.500C33.400 7.500 33.200 10.500 31 13.500C39 19.500 42 28 40.800 35.500C39.800 41.500 33.500 43.500 24 43.500C14.500 43.500 8.200 41.500 7.200 35.500C6 28 9 19.500 17 13.500Z',
    k: 'M17.500 13.800H30.500M24 21.500L26.300 26.600L31.800 27.200L27.700 30.900L28.900 36.300L24 33.500L19.100 36.300L20.300 30.900L16.200 27.200L21.700 26.600Z',
    lw: 2.8,
  },
  brgy: {
    w: 'M7.500 18.500H16.500L34 8V40L16.500 29.500H7.500C5.600 29.500 4 27.900 4 26V22C4 20.100 5.600 18.500 7.500 18.500ZM11 32H18L20 42H13.500Z',
    k: 'M39.500 16.500C43 21 43 27 39.500 31.500',
    lw: 4,
    self: true,
  },
  muni: {
    w: 'M24 4L44 15.500V20H4V15.500ZM6 39H42V44H6ZM9 22.500H14.500V36.500H9ZM21.200 22.500H26.800V36.500H21.200ZM33.500 22.500H39V36.500H33.500Z',
    k: 'M24 12.800V13',
    lw: 4.6,
  },
  s: {
    w: 'M20.500 7.500C22 4.600 26 4.600 27.500 7.500L43.500 37C45 39.900 43.200 43 40 43H8C4.800 43 3 39.900 4.500 37Z',
    k: 'M24 17V28.500M24 35.300V35.600',
    lw: 5,
  },
};
ICON.wala = ICON.t;
export const kulay = (k) => URI[k] ?? SUB[k] ?? SAAN[k];
export const iconSVG = (k, fill = '#fff', line = kulay(k).c, size = 0) => {
  const i = ICON[k];
  return `<svg viewBox="0 0 48 48"${size ? ` width="${size}" height="${size}"` : ''} aria-hidden="true"><path d="${i.w}" fill="${fill}"/><path d="${i.k}" fill="none" stroke="${i.self ? fill : line}" stroke-width="${i.lw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
};
export function drawIcon(g, k, x, y, s, fill, line) {
  const i = ICON[k];
  g.save();
  g.translate(x - s / 2, y - s / 2);
  g.scale(s / 48, s / 48);
  g.fillStyle = fill;
  g.fill(new Path2D(i.w));
  g.strokeStyle = i.self ? fill : line;
  g.lineWidth = i.lw;
  g.lineCap = g.lineJoin = 'round';
  g.stroke(new Path2D(i.k));
  g.restore();
}
const label = (k, o = {}) =>
  canvasTex(400, 420, (g, W, H) => {
    const u = URI[k],
      R = 34;
    g.fillStyle = o.card ? '#e2bb84' : '#fffdf4';
    g.beginPath();
    g.roundRect(6, 6, W - 12, H - 12, o.card ? 10 : R);
    g.fill();
    if (!o.card) {
      g.lineWidth = 12;
      g.strokeStyle = u.c2;
      g.stroke();
    }
    g.fillStyle = u.c;
    g.beginPath();
    g.arc(W / 2, 156, 116, 0, 7);
    g.fill();
    drawIcon(g, k, W / 2, 156, 176, '#fffdf4', u.c);
    g.fillStyle = o.card ? '#3a2a1c' : u.c2;
    const l = u.name.split(' '),
      z = l.length > 1 ? 0.76 : 1;
    g.font = o.card ? `700 ${76 * z}px "Playpen Sans", sans-serif` : `400 ${66 * z}px "Bowlby One", sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    l.forEach((t, i) => g.fillText(o.card ? t : t.toUpperCase(), W / 2, 344 + (i - (l.length - 1) / 2) * 52, W - 44));
  });
const M = (g, c, o = {}) => {
  const m = new T.Mesh(g, typeof c === 'string' ? toon({ color: c, rim: 0.9, ...o }) : c);
  m.castShadow = m.receiveShadow = true;
  return m;
};

// a bin with a lid, for the school and the MRF
export function bin(k) {
  const u = URI[k],
    g = new T.Group(),
    body = rbox(0.42, 0.56, 0.36, 0.05, 4),
    p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) + 0.28) / 0.56,
      q = 0.87 + 0.13 * t;
    p.setX(i, p.getX(i) * q);
    p.setZ(i, p.getZ(i) * q);
  }
  body.computeVertexNormals();
  const b = M(body, u.c);
  b.position.y = 0.34;
  g.add(b);
  for (const s of [-1, 1]) {
    const w = M(new T.CylinderGeometry(0.052, 0.052, 0.05, 20).rotateZ(PI / 2), '#23262f');
    w.position.set(s * 0.155, 0.052, -0.1);
    const f = M(rbox(0.06, 0.07, 0.1, 0.015), u.c2);
    f.position.set(s * 0.13, 0.036, 0.1);
    g.add(w, f);
  }
  {
    const r = M(rbox(0.455, 0.045, 0.395, 0.018, 3), u.c2);
    r.position.y = 0.612;
    const d = new T.Mesh(
      new T.PlaneGeometry(0.39, 0.33).rotateX(-PI / 2),
      new T.MeshBasicMaterial({ color: k === 't' ? '#07080b' : new T.Color(u.c2).multiplyScalar(0.28) }),
    );
    d.position.y = 0.636;
    g.add(r, d);
  }
  {
    const l = new T.Mesh(new T.PlaneGeometry(0.312, 0.328), toon({ map: label(k), rim: 0.1, transparent: true }));
    l.position.set(0, 0.355, 0.1745);
    l.rotation.x = 0.042;
    l.receiveShadow = true;
    g.add(l);
  }
  const lid = new T.Group();
  lid.position.set(0, 0.634, -0.185);
  {
    const q = rbox(0.47, 0.07, 0.41, 0.032, 4),
      a = q.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const y = a.getY(i);
      if (y > 0) a.setY(i, y + 0.035 * (1 - (a.getX(i) / 0.235) ** 2) * (1 - (a.getZ(i) / 0.205) ** 2));
    }
    q.computeVertexNormals();
    const m = M(q, u.c);
    m.position.set(0, 0.036, 0.187);
    const h = M(rbox(0.13, 0.026, 0.045, 0.012), u.c2);
    h.position.set(0, 0.034, 0.405);
    lid.add(m, h);
  }
  g.add(lid);
  const s = g.userData;
  Object.assign(s, { kind: k, mouth: 0.64, openT: 0, open: 0, sq: 0, sv: 0, lid });
  s.tick = (dt) => {
    s.open = damp(s.open, s.openT, s.openT > s.open ? 14 : 10, dt);
    lid.rotation.x = -s.open * 1.45;
    jelly(g, s, dt);
  };
  s.bump = (v = 1) => {
    s.sv -= 3.2 * v;
  };
  return g;
}
// after something lands in it, a bin squashes and settles
function jelly(g, s, dt) {
  s.sv += (-150 * s.sq - 11 * s.sv) * Math.min(dt, 0.033);
  s.sq += s.sv * Math.min(dt, 0.033);
  const q = Math.max(-0.16, Math.min(0.16, s.sq));
  g.scale.set(1 - q * 0.6, 1 + q, 1 - q * 0.6);
}
// an old pail from home, painted and labeled. paint(0) shows it before the paint
export function bucket(k) {
  const u = URI[k],
    g = new T.Group(),
    m = toon({ color: u.c, rim: 0.9 }),
    m2 = toon({ color: u.c2, rim: 0.9 }),
    dull = new T.Color('#b9b2a6'),
    dull2 = new T.Color('#8f887c'),
    c1 = new T.Color(u.c),
    c2 = new T.Color(u.c2);
  g.add(
    M(
      turned(
        [
          [0, 0],
          [0.138, 0.002],
          [0.146, 0.02],
          [0.166, 0.2],
          [0.182, 0.372],
        ],
        { seg: 36, smoothN: 30 },
      ),
      m,
    ),
  );
  {
    const i = M(new T.CylinderGeometry(0.172, 0.14, 0.33, 34, 1, true), m2, {});
    i.material = toon({ color: u.c2, rim: 0, side: T.BackSide });
    i.position.y = 0.206;
    const f = new T.Mesh(
      new T.CircleGeometry(0.168, 30).rotateX(-PI / 2),
      new T.MeshBasicMaterial({ color: k === 't' ? '#0b0c10' : new T.Color(u.c2).multiplyScalar(0.34) }),
    );
    f.position.y = 0.3;
    g.add(i, f);
  }
  for (const [y, r] of [
    [0.374, 0.184],
    [0.318, 0.18],
  ]) {
    const t = M(new T.TorusGeometry(r, 0.0095, 9, 44).rotateX(PI / 2), m2);
    t.position.y = y;
    g.add(t);
  }
  for (const s of [-1, 1]) {
    const e = M(rbox(0.03, 0.045, 0.04, 0.01), m2);
    e.position.set(s * 0.19, 0.338, 0);
    g.add(e);
  }
  {
    const h = M(new T.TorusGeometry(0.192, 0.0062, 7, 34, PI), '#aeb6bf');
    h.position.y = 0.338;
    h.rotation.x = -1.3;
    g.add(h);
  }
  const tag = new T.Mesh(
    new T.PlaneGeometry(0.222, 0.233),
    toon({ map: label(k, { card: true }), rim: 0.1, transparent: true }),
  );
  tag.position.set(0, 0.18, 0.171);
  tag.rotation.set(0.1, 0, { b: -0.03, r: 0.025, t: 0.02, s: -0.025 }[k]);
  tag.castShadow = true;
  g.add(tag);
  const tape = [];
  for (const s of [-1, 1]) {
    const q = M(
      new T.PlaneGeometry(0.06, 0.022),
      toon({ color: '#f3ecd6', transparent: true, opacity: 0.85, side: T.DoubleSide }),
    );
    q.position.set(s * 0.096, 0.288, 0.184);
    q.rotation.set(0.1, s * 0.25, s * -0.5);
    g.add(q);
    tape.push(q);
  }
  const s = g.userData;
  Object.assign(s, { kind: k, mouth: 0.37, openT: 0, open: 0, sq: 0, sv: 0 });
  s.paint = (v) => {
    m.color.copy(dull).lerp(c1, v);
    m2.color.copy(dull2).lerp(c2, v);
    tag.visible = v >= 1;
    tape.forEach((t) => (t.visible = v >= 1));
  };
  s.tick = (dt) => jelly(g, s, dt);
  s.bump = (v = 1) => {
    s.sv -= 3.2 * v;
  };
  return g;
}
// an open sack beside the black bin, for residual waste that still has potential
export function ipunan() {
  const g = new T.Group(),
    b = turned(
      [
        [0, 0],
        [0.15, 0.004],
        [0.182, 0.05],
        [0.194, 0.22],
        [0.178, 0.385],
        [0.186, 0.425],
      ],
      { seg: 40, smoothN: 34 },
    ),
    p = b.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      q = 1 + 0.035 * (S(x * 34 + y * 9) * C(z * 29) + 0.5 * S(y * 41 + x * 12));
    p.setX(i, x * q);
    p.setZ(i, z * q);
  }
  b.computeVertexNormals();
  g.add(M(b, toon({ color: '#efe3c8', rim: 0.8, side: T.DoubleSide })));
  {
    const r = M(new T.TorusGeometry(0.187, 0.024, 10, 40).rotateX(PI / 2), '#dccaa0');
    r.position.y = 0.428;
    const d = new T.Mesh(
      new T.CircleGeometry(0.172, 30).rotateX(-PI / 2),
      new T.MeshBasicMaterial({ color: '#4a3d28' }),
    );
    d.position.y = 0.372;
    g.add(r, d);
  }
  {
    const l = new T.Mesh(
      new T.CylinderGeometry(0.1985, 0.1985, 0.235, 26, 1, true, -0.78, 1.56),
      toon({
        map: canvasTex(480, 364, (c, W, H) => {
          const u = SUB.may;
          c.fillStyle = '#fffdf4';
          c.beginPath();
          c.roundRect(6, 6, W - 12, H - 12, 34);
          c.fill();
          c.lineWidth = 14;
          c.strokeStyle = u.c2;
          c.stroke();
          c.fillStyle = u.c;
          c.beginPath();
          c.arc(W / 2, 128, 92, 0, 7);
          c.fill();
          drawIcon(c, 'may', W / 2, 128, 138, '#fffdf4', u.c);
          c.fillStyle = u.c2;
          c.font = '400 64px "Bowlby One", sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('MAY POTENTIAL', W / 2, 290, W - 50);
        }),
        rim: 0.1,
        transparent: true,
      }),
    );
    l.position.y = 0.205;
    l.receiveShadow = true;
    g.add(l);
  }
  const s = g.userData;
  Object.assign(s, { mouth: 0.43, sq: 0, sv: 0, k: 1 });
  s.tick = (dt) => {
    jelly(g, s, dt);
    g.scale.multiplyScalar(s.k);
  };
  s.bump = (v = 1) => {
    s.sv -= 3.2 * v;
  };
  return g;
}
// a wide container on wheels at the MRF. brgy: what the barangay takes care of. muni: what the municipality collects
const HARAP = { brgy: ['BARANGAY', '#8f63c9', '#5f3a94'], muni: ['MUNISIPYO', '#ef8a26', '#b45a08'] };
export function lalagyan(k) {
  const [t, c, c2] = HARAP[k],
    g = new T.Group(),
    body = rbox(0.86, 0.6, 0.5, 0.055, 4),
    p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const q = 0.88 + (0.12 * (p.getY(i) + 0.3)) / 0.6;
    p.setX(i, p.getX(i) * q);
    p.setZ(i, p.getZ(i) * q);
  }
  body.computeVertexNormals();
  {
    const b = M(body, c);
    b.position.y = 0.425;
    g.add(b);
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const w = M(new T.CylinderGeometry(0.058, 0.058, 0.045, 20).rotateZ(PI / 2), '#23262f');
      w.position.set(x * 0.31, 0.058, z * 0.155);
      const f = M(rbox(0.055, 0.075, 0.075, 0.014), '#6b7280');
      f.position.set(x * 0.31, 0.115, z * 0.155);
      g.add(w, f);
    }
  {
    const r = M(rbox(0.905, 0.05, 0.545, 0.02, 3), c2);
    r.position.y = 0.732;
    const d = new T.Mesh(
      new T.PlaneGeometry(0.82, 0.46).rotateX(-PI / 2),
      new T.MeshBasicMaterial({ color: new T.Color(c2).multiplyScalar(0.3) }),
    );
    d.position.y = 0.759;
    g.add(r, d);
    for (const s of [-1, 1]) {
      const h = M(rbox(0.05, 0.035, 0.2, 0.014), c2);
      h.position.set(s * 0.455, 0.62, 0);
      g.add(h);
    }
  }
  {
    const l = new T.Mesh(
      new T.PlaneGeometry(0.7, 0.452),
      toon({
        map: canvasTex(720, 465, (q, W, H) => {
          const u = SAAN[k];
          q.fillStyle = '#fffdf4';
          q.beginPath();
          q.roundRect(8, 8, W - 16, H - 16, 44);
          q.fill();
          q.lineWidth = 14;
          q.strokeStyle = u.c2;
          q.stroke();
          q.fillStyle = u.c;
          q.beginPath();
          q.arc(W / 2, 166, 122, 0, 7);
          q.fill();
          drawIcon(q, k, W / 2 + (k === 'brgy' ? -4 : 0), 166, 164, '#fffdf4', u.c);
          q.fillStyle = u.c2;
          q.font = '400 104px "Bowlby One", sans-serif';
          q.textAlign = 'center';
          q.textBaseline = 'middle';
          q.fillText(t, W / 2, 378, W - 60);
        }),
        rim: 0.1,
        transparent: true,
      }),
    );
    l.position.set(0, 0.435, 0.2485);
    l.rotation.x = -0.05;
    l.receiveShadow = true;
    g.add(l);
  }
  const lid = new T.Group();
  lid.position.set(0, 0.758, -0.262);
  {
    const q = rbox(0.925, 0.075, 0.565, 0.034, 4),
      a = q.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const y = a.getY(i);
      if (y > 0) a.setY(i, y + 0.05 * (1 - (a.getX(i) / 0.463) ** 2) * (1 - (a.getZ(i) / 0.283) ** 2));
    }
    q.computeVertexNormals();
    const m = M(q, c);
    m.position.set(0, 0.04, 0.262);
    const h = M(rbox(0.22, 0.03, 0.05, 0.013), c2);
    h.position.set(0, 0.038, 0.56);
    lid.add(m, h);
  }
  g.add(lid);
  const s = g.userData;
  Object.assign(s, { kind: k, mouth: 0.765, openT: 0, open: 0, sq: 0, sv: 0, lid });
  s.tick = (dt) => {
    s.open = damp(s.open, s.openT, s.openT > s.open ? 14 : 10, dt);
    lid.rotation.x = -s.open * 1.35;
    jelly(g, s, dt);
  };
  s.bump = (v = 1) => {
    s.sv -= 2.6 * v;
  };
  return g;
}
