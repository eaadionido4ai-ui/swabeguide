// The truck that collects the waste. Its front points left; its wheels touch y = 0.
import * as T from 'three';
import { toon, U } from './mat.js';
import { Block } from './kit.js';
import { canvasTex } from './cast.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos;
const part = (b) => {
  const g = b.build({});
  g.traverse((o) => {
    o.matrixAutoUpdate = true;
  });
  return g;
};
export const sign = (text, w, h, bg, fg, o = {}) => {
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    toon({
      map: canvasTex(1024, Math.round((1024 * h) / w), (g, W, H) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);
        g.fillStyle = fg;
        g.font = `400 ${Math.round(H * (o.s ?? 0.74))}px "Bowlby One", Impact, sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(text, W / 2, H * 0.55, W * 0.94);
      }),
      rim: 0.4,
    }),
  );
  return m;
};
const wheel = (r, w) => {
  const b = new Block(2);
  b.cyl(0, 0, -w / 2, r, r, w, '#23262f', { rx: PI / 2, n: 26 });
  b.cyl(0, 0, w / 2 - 0.004, r * 0.56, r * 0.56, 0.012, '#d7dde4', { rx: PI / 2, n: 20 });
  b.cyl(0, 0, w / 2, r * 0.2, r * 0.2, 0.03, '#8f98a3', { rx: PI / 2, n: 14 });
  for (let i = 0; i < 6; i++)
    b.ball(C((i * PI) / 3) * r * 0.4, S((i * PI) / 3) * r * 0.4, w / 2 + 0.012, r * 0.05, '#8f98a3', { n: 6, m: 5 });
  b.cyl(0, 0, -w / 2 - 0.008, r * 0.56, r * 0.56, 0.012, '#d7dde4', { rx: PI / 2, n: 20 });
  const g = part(b),
    s = new T.Group();
  s.add(g);
  return s;
};
const lampM = (c) => new T.MeshBasicMaterial({ color: c, toneMapped: false });
function rig(g, wheels, beacons, heads) {
  // rolling wheels, turning lights
  const u = g.userData;
  u.roll = 0;
  let px = null;
  u.on = false;
  u.tick = (dt, t) => {
    const x = g.position.x;
    if (px != null && Math.abs(x - px) < 3) for (const w of wheels) w.rotation.z += (x - px) / -w.userData.r;
    px = x;
    beacons.forEach((b, i) => {
      const k = u.on ? Math.max(0, S(t * 9 + i * PI)) : 0.12;
      b.m.material.color.set(b.c).multiplyScalar(0.35 + 1.5 * k);
      b.h.material.opacity = 0.55 * k;
    });
    for (const h of heads) h.material.opacity = U.night.value > 0.4 ? 0.8 : 0;
  };
  return g;
}
const halo = (c, s) => {
  const m = new T.Mesh(
    new T.PlaneGeometry(s, s),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { c: { value: new T.Color(c) }, opacity: { value: 0 } },
      vertexShader:
        'varying vec2 v; void main(){ v=uv*2.0-1.0; vec4 p=modelViewMatrix*vec4(0.0,0.0,0.0,1.0); p.xy+=position.xy; gl_Position=projectionMatrix*p; }',
      fragmentShader:
        'varying vec2 v; uniform vec3 c; uniform float opacity; void main(){ float r=length(v); gl_FragColor=vec4(c*opacity*pow(max(0.0,1.0-r),2.4),1.0); }',
    }),
  );
  Object.defineProperty(m.material, 'opacity', {
    get() {
      return this.uniforms.opacity.value;
    },
    set(x) {
      if (this.uniforms) this.uniforms.opacity.value = x;
    },
  });
  m.renderOrder = 6;
  m.frustumCulled = false;
  return m;
};

// the collection truck: a green cab, an open box with one bay for each kind, and a bell on the side
// the barangay's truck, or with o.muni the one that the municipality sends for the rest
export function garbageTruck({ muni = false } = {}) {
  const b = new Block(21),
    o = muni ? '#ef8a26' : '#2f9e5b',
    d = muni ? '#b45a08' : '#1f7a43',
    k = '#3a3f4a',
    w = '#fffaf0';
  b.box(0.05, 0.4, 0, 4.25, 0.15, 1.2, k);
  b.box(-2.16, 0.4, 0, 0.12, 0.2, 1.66, k, { r: 0.03 });
  b.box(-1.52, 0.5, 0, 1.22, 0.74, 1.64, o, { r: 0.07, seg: 3 });
  b.box(-1.42, 1.2, 0, 1.02, 0.66, 1.58, o, { r: 0.09, seg: 3 });
  b.box(-1.53, 0.82, 0, 1.235, 0.1, 1.655, w);
  b.box(-1.925, 1.27, 0, 0.03, 0.46, 1.34, '#a9d8ea', { flat: true });
  for (const s of [-1, 1]) {
    b.box(-1.4, 1.27, s * 0.785, 0.62, 0.42, 0.025, '#a9d8ea', { flat: true });
    b.box(-1.4, 0.62, s * 0.825, 0.66, 0.16, 0.012, d, { flat: true });
    b.box(-1.16, 0.98, s * 0.835, 0.12, 0.025, 0.02, k);
    b.box(-1.98, 1.22, s * 0.98, 0.05, 0.22, 0.12, k, { r: 0.015 });
    b.box(-1.92, 1.18, s * 0.9, 0.03, 0.03, 0.2, k);
  }
  b.box(-2.14, 0.74, 0, 0.03, 0.2, 0.86, k);
  for (let i = 0; i < 5; i++) b.box(-2.155, 0.76 + i * 0.036, 0, 0.012, 0.016, 0.8, '#8f98a3', { flat: true });
  b.box(0.62, 0.56, 0, 2.98, 0.1, 1.7, '#6b7280');
  for (const s of [-1, 1]) {
    b.box(0.62, 0.66, s * 0.835, 2.98, 0.62, 0.05, d);
    b.box(0.62, 1.28, s * 0.835, 3.02, 0.06, 0.08, w);
    for (let i = 0; i < 5; i++) b.box(-0.82 + i * 0.72, 0.64, s * 0.865, 0.07, 0.66, 0.05, o);
    for (const x of [-1.45, 0.72, 1.6]) b.box(x, 0.66, s * 0.76, 0.86, 0.05, 0.26, k, { r: 0.02 });
  }
  b.box(-0.87, 0.66, 0, 0.06, 0.98, 1.66, d);
  b.box(2.09, 0.64, 0, 0.05, 0.42, 1.66, d);
  for (const x of [0.12, 1.1]) b.box(x, 0.66, 0, 0.04, 0.66, 1.62, '#8f98a3');
  // what has been collected so far, each kind in its own bay
  for (const [x, c, n] of muni
    ? [
        [-0.4, ['#2b2f3a', '#3a3f4a'], 5],
        [0.6, ['#2b2f3a', '#3a3f4a'], 5],
        [1.6, ['#e0382a', '#c42a1c'], 5],
      ]
    : [
        [-0.4, ['#6fa548', '#8f5a2a', '#c98536'], 9],
        [0.6, ['#8fdcf7', '#cf9d62', '#cfd6dd'], 9],
        [1.6, ['#12a59a', '#ffb01f', '#e8577e'], 9],
      ])
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        q = Math.sqrt((i + 0.5) / n);
      if (n === 5)
        b.ball(x + C(a) * 0.26 * q, 1.16 + 0.1 * (1 - q), S(a) * 0.52 * q, 0.25, c[i % 2], {
          s: [1, 0.86, 1],
          n: 14,
          m: 10,
        });
      else if (c[0] === '#8fdcf7' || c[0] === '#12a59a')
        b.box(x + C(a) * 0.28 * q, 1.06 + 0.12 * (1 - q), S(a) * 0.56 * q, 0.26, 0.2, 0.24, c[i % 3], {
          ry: a,
          rz: 0.25 * S(i * 3),
        });
      else b.ball(x + C(a) * 0.28 * q, 1.12 + 0.08 * (1 - q), S(a) * 0.56 * q, 0.19, c[i % 3], { s: [1.2, 0.7, 1.1] });
    }
  b.cyl(-0.92, 1.7, 0.9, 0.012, 0.012, 0.18, k);
  const g = part(b);
  for (const s of [-1, 1]) {
    const t = sign(
      muni ? 'TRUCK NG MUNISIPYO' : 'HAKOT NG BARANGAY',
      2.3,
      0.27,
      muni ? '#a34f05' : '#1f7a43',
      '#fffaf0',
      { s: 0.7 },
    );
    t.position.set(0.62, 0.94, s * 0.894);
    if (s < 0) t.rotation.y = PI;
    g.add(t);
  }
  const W = [];
  for (const [x, z] of [
    [-1.45, 0.74],
    [0.72, 0.74],
    [1.6, 0.74],
    [-1.45, -0.74],
    [0.72, -0.74],
    [1.6, -0.74],
  ]) {
    const q = wheel(0.36, 0.24);
    q.userData.r = 0.36;
    q.position.set(x, 0.36, z);
    if (z < 0) q.children[0].rotation.y = PI;
    g.add(q);
    W.push(q);
  }
  // the bell
  const bell = new T.Group();
  {
    const c = new T.Mesh(new T.CylinderGeometry(0.05, 0.105, 0.13, 22), toon({ color: '#f0c33c', rim: 1.2 }));
    c.castShadow = true;
    c.position.y = -0.075;
    const t = new T.Mesh(new T.SphereGeometry(0.026, 12, 9), toon({ color: '#8f98a3' }));
    t.position.y = -0.15;
    bell.add(c, t);
    bell.position.set(-0.8, 1.72, 0.92);
    g.add(bell);
  }
  const H = [];
  for (const z of [0.58, -0.58]) {
    const l = new T.Mesh(new T.CylinderGeometry(0.105, 0.105, 0.03, 20).rotateZ(PI / 2), lampM('#fff6d8'));
    l.position.set(-2.14, 0.72, z);
    const h = halo('#fff0c0', 2.0);
    h.position.set(-2.24, 0.72, z);
    g.add(l, h);
    H.push(h);
  }
  const r = rig(g, W, [], H),
    tick = g.userData.tick;
  let ring = 0;
  g.userData.ring = (s = 1.6) => {
    ring = s;
  };
  g.userData.tick = (dt, t) => {
    tick(dt, t);
    ring = Math.max(0, ring - dt);
    bell.rotation.x = ring ? 0.62 * S(t * 17) * Math.min(1, ring * 2) : bell.rotation.x * (1 - Math.min(1, dt * 6));
  };
  return r;
}
