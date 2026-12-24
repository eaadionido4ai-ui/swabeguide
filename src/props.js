// Things people hold, pack, throw and tie down. Each one is a small group; its origin is where a hand holds it or where it stands.
import * as T from 'three';
import { toon, U, smooth, lerp } from './mat.js';
import { Block, rng } from './kit.js';
import { rbox } from './geo.js';
import { canvasTex, star5 } from './cast.js';
import { ballM, toyTruck } from './sets.js';
import { ECO } from './eco.js';
import { GAMIT } from './gamit.js';
import { BASURA, build } from './items.js';
import { bin, bucket, ipunan, lalagyan } from './bins.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos;
const M = (g, c, o = {}) => {
  const m = new T.Mesh(g, typeof c === 'string' ? toon({ color: c, rim: 0.9, ...o }) : c);
  m.castShadow = true;
  m.receiveShadow = true;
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
const glowM = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, toneMapped: false });
const flame = () => {
  const g = new T.Group(),
    a = new T.SphereGeometry(0.5, 12, 12);
  const p = a.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y > 0) {
      const k = 1 - smooth(0, 0.5, y) * 0.92;
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
      p.setY(i, y * 1.9);
    }
  }
  const o = new T.Mesh(a, glowM('#ffab2e', 0.92)),
    n = new T.Mesh(a, glowM('#fff4b8'));
  n.scale.setScalar(0.55);
  n.position.y = -0.06;
  g.add(o, n);
  return g;
};

export const PROPS = {
  toy() {
    const g = new T.Group(),
      c = '#c98a4c',
      l = '#f3d6a4';
    const s = (x, y, z, r, k, sc = [1, 1, 1]) => {
      const m = M(new T.SphereGeometry(r, 14, 12), k);
      m.position.set(x, y, z);
      m.scale.set(...sc);
      g.add(m);
    };
    s(0, 0.055, 0, 0.052, c, [1, 1.05, 0.9]);
    s(0, 0.055, 0.03, 0.03, l);
    s(0, 0.14, 0, 0.046, c);
    s(0, 0.13, 0.036, 0.019, l);
    s(0, 0.137, 0.054, 0.007, '#2d2932');
    for (const k of [-1, 1]) {
      s(k * 0.034, 0.178, 0, 0.017, c);
      s(k * 0.018, 0.15, 0.04, 0.0055, '#2d2932');
      s(k * 0.054, 0.076, 0.012, 0.019, c, [1, 1.5, 1]);
      s(k * 0.03, 0.016, 0.024, 0.021, c, [1, 0.9, 1.3]);
    }
    const b = M(new T.TorusGeometry(0.03, 0.007, 6, 18).rotateX(PI / 2), '#e4473a');
    b.position.y = 0.1;
    g.add(b);
    return g;
  },
  phone() {
    const g = new T.Group();
    const a = rbox(0.072, 0.142, 0.012, 0.005, 3);
    g.add(M(a, '#23262f'));
    const s = new T.Mesh(new T.PlaneGeometry(0.062, 0.126), glowM('#2d3a52'));
    s.position.z = 0.0066;
    g.add(s);
    g.userData.lit = (v, c = '#d8f0ff') => s.material.color.set(v ? c : '#2d3a52');
    return g;
  },
  slippers() {
    const g = new T.Group();
    for (const s of [-1, 1]) {
      const so = rbox(0.08, 0.022, 0.185, 0.011, 3);
      so.translate(s * 0.052, 0.012, 0);
      g.add(M(so, '#f5f1e6'));
      const st = new T.TorusGeometry(0.036, 0.01, 8, 14, PI);
      st.rotateX(-0.45);
      st.translate(s * 0.052, 0.02, 0.03);
      g.add(M(st, '#36a0e0'));
    }
    const set = [...g.children];
    g.userData.paint = (c, sole) => {
      set[1].material = set[3].material = toon({ color: c, rim: 0.9 });
      set[0].material = set[2].material = toon({ color: sole, rim: 0.9 });
    };
    return g;
  },
  marker() {
    const g = new T.Group();
    const a = new T.CylinderGeometry(0.011, 0.011, 0.105, 12).rotateX(PI / 2);
    g.add(M(a, '#e23d28'));
    const b = new T.CylinderGeometry(0.004, 0.01, 0.02, 10).rotateX(PI / 2);
    b.translate(0, 0, 0.062);
    g.add(M(b, '#23262f'));
    return g;
  },
  stool() {
    const b = new Block(2);
    b.cyl(0, 0.26, 0, 0.17, 0.17, 0.04, '#c98a4c', { n: 24 });
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + PI / 4;
      b.box(C(a) * 0.11, 0, S(a) * 0.11, 0.035, 0.27, 0.035, '#a8693f');
    }
    return part(b);
  },
  clip() {
    const g = new T.Group();
    const b = rbox(0.17, 0.23, 0.01, 0.005);
    g.add(M(b, '#a8693f'));
    const t = canvasTex(170, 230, (c, w, h) => {
      c.fillStyle = '#fffdf6';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 7; i++) {
        c.fillStyle = '#8fa3b0';
        c.fillRect(40, 34 + i * 26, 70 + 24 * S(i * 2.3), 7);
        c.strokeStyle = '#127a4b';
        c.lineWidth = 5;
        if (i < 5) {
          c.beginPath();
          c.moveTo(16, 36 + i * 26);
          c.lineTo(22, 43 + i * 26);
          c.lineTo(32, 28 + i * 26);
          c.stroke();
        }
      }
    });
    const p = M(new T.PlaneGeometry(0.15, 0.2), toon({ map: t, rim: 0.1 }));
    p.position.set(0, -0.006, 0.0062);
    g.add(p);
    const k = M(rbox(0.07, 0.022, 0.016, 0.005), '#c9d1d8');
    k.position.set(0, 0.104, 0.006);
    g.add(k);
    return g;
  },
  sbag() {
    const g = new T.Group();
    g.add(
      M(
        (() => {
          const b = rbox(0.28, 0.34, 0.16, 0.06, 4);
          b.translate(0, 0.17, 0);
          return b;
        })(),
        '#2f7fd0',
      ),
    );
    const p = rbox(0.2, 0.13, 0.05, 0.02, 3);
    p.translate(0, 0.1, 0.095);
    g.add(M(p, '#1f5fa8'));
    const h = new T.TorusGeometry(0.04, 0.01, 8, 16, PI);
    h.translate(0, 0.335, 0);
    g.add(M(h, '#1f5fa8'));
    return g;
  },
  crayons() {
    const g = new T.Group();
    ['#e4473a', '#2f7fd0', '#ffc93c', '#3fbf7a'].forEach((c, i) => {
      const a = M(new T.CylinderGeometry(0.01, 0.01, 0.085, 8).rotateZ(PI / 2), c);
      a.position.set(0.03 * S(i * 3), 0.01, i * 0.034 - 0.05);
      a.rotation.y = 0.5 * S(i * 5);
      g.add(a);
    });
    return g;
  },
  spark() {
    const g = new T.Group(),
      s = star5(0.11, 0.002, 0.35),
      a = new T.Mesh(s, glowM('#ffe36b')),
      b = new T.Mesh(s, glowM('#ffffff'));
    b.scale.setScalar(0.55);
    b.position.z = 0.01;
    g.add(a, b);
    g.userData.tick = (dt, t) => {
      const k = 0.6 + 0.9 * Math.abs(S(t * 31) * S(t * 17));
      a.scale.setScalar(k);
      b.scale.setScalar(k * 0.55);
      a.rotation.z = Math.floor(t * 18) * 0.7;
      b.rotation.z = -a.rotation.z;
    };
    return g;
  },
  mega() {
    const g = new T.Group();
    const a = new T.CylinderGeometry(0.115, 0.034, 0.24, 24, 1, true).rotateX(PI / 2);
    a.translate(0, 0, 0.16);
    g.add(M(a, toon({ color: '#fffaf0', side: T.DoubleSide, rim: 1 })));
    const r = new T.TorusGeometry(0.115, 0.01, 8, 26);
    r.translate(0, 0, 0.28);
    g.add(M(r, '#e23d28'));
    const b = new T.CylinderGeometry(0.042, 0.042, 0.1, 18).rotateX(PI / 2);
    b.translate(0, 0, -0.005);
    g.add(M(b, '#e23d28'));
    const h = rbox(0.028, 0.11, 0.036, 0.01);
    h.translate(0, -0.075, 0.0);
    g.add(M(h, '#2b3342'));
    return g;
  },
  pail() {
    const g = new T.Group();
    const a = new T.CylinderGeometry(0.125, 0.092, 0.2, 24, 1, true);
    a.translate(0, 0.1, 0);
    g.add(M(a, toon({ color: '#e4473a', side: T.DoubleSide, rim: 0.9 })));
    const f = M(new T.CylinderGeometry(0.094, 0.094, 0.012, 22), '#b8321f');
    f.position.y = 0.008;
    const r = M(new T.TorusGeometry(0.126, 0.008, 7, 26).rotateX(PI / 2), '#ff7f6b');
    r.position.y = 0.2;
    const h = M(new T.TorusGeometry(0.118, 0.006, 6, 20, PI), '#c9d1d8');
    h.position.y = 0.2;
    g.add(f, r, h);
    return g;
  },
  ball() {
    const m = new T.Mesh(new T.SphereGeometry(0.115, 22, 16), ballM());
    m.castShadow = true;
    m.position.y = 0.115;
    return G(m);
  },
  mug() {
    const g = new T.Group();
    const a = M(new T.CylinderGeometry(0.036, 0.032, 0.075, 18), '#fffaf0');
    a.position.y = 0.038;
    const h = M(new T.TorusGeometry(0.022, 0.006, 8, 14), '#fffaf0');
    h.position.set(0.04, 0.038, 0);
    g.add(a, h);
    return g;
  },
  pot() {
    const b = new Block(12);
    b.pot(0, 0, 0, 1.25, { c: '#c8593f', fl: '#ffd44f' });
    return part(b);
  },
  branch() {
    const b = new Block(9);
    b.tube(
      [
        [-0.95, 0.06, 0],
        [-0.35, 0.13, 0.05],
        [0.25, 0.1, -0.04],
        [0.9, 0.24, 0.02],
      ],
      0.052,
      '#7c5a44',
      { k: 7, n: 12 },
    );
    for (const [x, y, z, u, v, w] of [
      [-0.2, 0.12, 0.04, 0.1, 0.42, 0.34],
      [0.2, 0.1, -0.03, 0.52, 0.3, -0.44],
      [0.5, 0.16, 0, 0.86, 0.48, 0.3],
    ])
      b.tube(
        [
          [x, y, z],
          [(x + u) / 2, (y + v) / 2 + 0.03, (z + w) / 2],
          [u, v, w],
        ],
        0.024,
        '#7c5a44',
        { k: 6, n: 8 },
      );
    for (const [x, y, z, r] of [
      [0.12, 0.44, 0.36, 0.25],
      [0.54, 0.32, -0.46, 0.27],
      [0.9, 0.46, 0.3, 0.27],
      [1.0, 0.26, 0, 0.24],
      [0.66, 0.4, 0.04, 0.22],
    ])
      b.leaf(x, y, z, r, ['#3f9a4c', '#57a84c', '#2f8446'][Math.round(x * 7) % 3], { d: 2, sw: 0.4 });
    return part(b);
  },
  frond() {
    const b = new Block(3),
      q = (t) => [lerp(-0.85, 0.85, t), 0.1 * S(t * PI) + 0.03, 0.1 * S(t * 2.4)];
    b.tube([0, 0.25, 0.5, 0.75, 1].map(q), 0.02, '#8fae4a', { k: 6 });
    const pos = [];
    for (let i = 1; i < 22; i++) {
      const t = i / 22,
        c = q(t),
        L = 0.46 * S(PI * (0.12 + 0.8 * t));
      for (const s of [-1, 1]) {
        const e = [c[0] + L * 0.5, c[1] - 0.03 + 0.05 * S(i * 2), c[2] + s * L * 0.85],
          m = [(c[0] + e[0]) / 2, c[1] + 0.03, (c[2] + e[2]) / 2];
        for (const v of [
          [c[0] - 0.03, c[1], c[2]],
          [c[0] + 0.03, c[1], c[2]],
          [m[0] + 0.025, m[1], m[2]],
          [c[0] - 0.03, c[1], c[2]],
          [m[0] + 0.025, m[1], m[2]],
          [m[0] - 0.025, m[1], m[2]],
          [m[0] - 0.025, m[1], m[2]],
          [m[0] + 0.025, m[1], m[2]],
          e,
        ])
          pos.push(...v);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    b.sway(g, '#4fa04c', 0.2);
    return part(b);
  },
  // a school pickup card: blank, filled in, or with a cyclone that has eyebrows
  stick() {
    const b = new Block(2);
    b.tube(
      [
        [0, 0, -0.1],
        [0.012, 0.01, 0.35],
        [-0.01, 0, 0.8],
        [0.015, 0.012, 1.15],
      ],
      0.014,
      '#8a6244',
      { k: 6 },
    );
    return part(b);
  },
  truck: () => toyTruck(),
  ...ECO,
  ...GAMIT,
};
// the four bins and pails, and every piece of waste as something that can be held: bin_b, balde_r, w_saging
for (const k of 'brts') {
  PROPS['bin_' + k] = () => bin(k);
  PROPS['balde_' + k] = () => bucket(k);
}
PROPS.ipunan = ipunan;
for (const k of ['brgy', 'muni']) PROPS['lalagyan_' + k] = () => lalagyan(k); // the sack for residual waste with potential, and the two big containers
for (const w of BASURA) PROPS['w_' + w.id] = () => build(w.id);
export { flame, glowM, M, G, part };

// a cone of light from the flashlight
export class Beam {
  constructor() {
    const g = new T.CylinderGeometry(0.03, 0.62, 2.6, 28, 1, true);
    g.translate(0, -1.3, 0);
    g.rotateX(-PI / 2);
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      uniforms: { k: { value: 0 } },
      vertexShader:
        'varying float d; varying vec3 n; varying vec3 v; void main(){ d=position.z/2.6; n=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.0); v=normalize(-q.xyz); gl_Position=projectionMatrix*q; }',
      fragmentShader:
        'varying float d; varying vec3 n; varying vec3 v; uniform float k; void main(){ float e=pow(abs(dot(n,v)),1.6); gl_FragColor=vec4(vec3(1.0,0.95,0.74)*k*e*0.34*pow(1.0-clamp(d,0.0,1.0),1.4),1.0); }',
    });
    this.o = new T.Mesh(g, m);
    this.o.frustumCulled = false;
    this.o.visible = false;
    this.o.renderOrder = 7;
    this.m = m;
  }
  set(k) {
    this.m.uniforms.k.value = k;
    this.o.visible = k > 0.01;
  }
}
// leaves and scraps carried by the wind across the picture
export class Leaves {
  constructor() {
    const n = (this.n = 64),
      g = new T.PlaneGeometry(0.13, 0.065, 2, 1),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.02 * (1 - Math.abs(p.getX(i)) / 0.065));
    g.computeVertexNormals();
    this.o = new T.InstancedMesh(g, toon({ color: '#ffffff', side: T.DoubleSide, rim: 0.6 }), n);
    this.o.frustumCulled = false;
    const r = rng(4),
      c = new T.Color();
    this.a = Array.from({ length: n }, (_, i) => {
      this.o.setColorAt(i, c.set(['#6fa548', '#9aa544', '#c79a3e', '#4d8a44', '#b5713a'][i % 5]));
      return { x: r() * 12, y: r() * 3.2, z: r() * 7, s: 0.7 + r() * 0.8, r: r() * 6, v: 0.7 + r() * 0.6, w: r() * 6 };
    });
    this.k = this.kT = 0;
    this.q = new T.Object3D();
    this.o.visible = false;
  }
  update(dt, t, f) {
    this.k += (this.kT - this.k) * Math.min(1, dt * 1.2);
    const on = this.k > 0.02;
    this.o.visible = on;
    if (!on) return;
    const q = this.q,
      w = U.wind.value;
    this.a.forEach((a, i) => {
      a.x += dt * a.v * w * 1.9;
      if (a.x > 12) a.x -= 12;
      const y = a.y + 0.5 * S(t * 1.9 * a.v + a.w) + 0.2 * S(t * 4.3 + a.w);
      q.position.set(f.x - 6 + a.x, Math.max(0.05, y), f.z - 3.4 + a.z * 0.9);
      q.rotation.set(a.r + t * 5 * a.v, a.w + t * 3.1, t * 4 * a.v);
      q.scale.setScalar(i / this.n < this.k ? a.s : 0.0001);
      q.updateMatrix();
      this.o.setMatrixAt(i, q.matrix);
    });
    this.o.instanceMatrix.needsUpdate = true;
  }
}
// rings where feet meet water
export class Rings {
  constructor() {
    this.o = new T.Group();
    this.l = [];
    for (let i = 0; i < 14; i++) {
      const m = new T.Mesh(
        new T.RingGeometry(0.8, 1, 30).rotateX(-PI / 2),
        new T.MeshBasicMaterial({ color: '#f2fbff', transparent: true, opacity: 0, depthWrite: false }),
      );
      m.renderOrder = 5;
      m.visible = false;
      this.o.add(m);
      this.l.push({ m, t: 9 });
    }
    this.i = 0;
  }
  add(x, y, z, s = 0.34) {
    const r = this.l[this.i++ % this.l.length];
    r.t = 0;
    r.s = s;
    r.m.position.set(x, y, z);
    r.m.visible = true;
  }
  update(dt) {
    for (const r of this.l)
      if (r.m.visible) {
        r.t += dt;
        const u = r.t / 0.9;
        if (u >= 1) {
          r.m.visible = false;
          continue;
        }
        r.m.scale.setScalar(0.06 + r.s * Math.sqrt(u));
        r.m.material.opacity = 0.55 * (1 - u);
      }
  }
}
