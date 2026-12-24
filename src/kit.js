// Building blocks for the street. Everything in a block is merged into three meshes: solid, swaying, glowing.
import * as T from 'three';
import { toon, U, smooth, lerp } from './mat.js';
import { rbox, at, mergeGeometries, mergeVertices } from './geo.js';

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const C = new T.Color(),
  C2 = new T.Color();
export const wetU = { value: 0 },
  mudU = { value: 0 },
  skyU = { value: new T.Color('#ffd9a0') },
  bendU = { value: 0 };

export const solidM = toon({ vc: true, rim: 0.35 });
const swayM = toon({ vc: true, rim: 0.6, wind: 0.05, side: T.DoubleSide });
// leaves: overlapping dabs, like a brush, so that a crown of leaves is not a smooth ball
const leafM = toon({
  vc: true,
  rim: 0.75,
  wind: 0.05,
  hook: {
    key: 'leaf',
    vpars: 'varying vec3 vLp; varying vec3 vLn;\n',
    vmain: 'vLp = position; vLn = normal;\n',
    fpars: `varying vec3 vLp; varying vec3 vLn;
vec2 lh(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
float dabs(vec2 p){ vec2 i=floor(p), f=fract(p); float best=-1.0, sh=0.45; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)), h=lh(i+g); float a=h.x*6.283, c=cos(a), s=sin(a); vec2 q=f-g-0.5-(h-0.5)*0.75; q=mat2(c,-s,s,c)*q; float w=0.30*(1.0-smoothstep(0.1,0.62,abs(q.x))); float o=fract(h.x*7.3+h.y*3.1); if(abs(q.y)<w && o>best){ best=o; sh=h.y*0.75+0.25*smoothstep(-w,w,q.y); } } return sh; }\n`,
    fcolor:
      '{ vec3 n=abs(vLn); vec2 p = n.z>n.x && n.z>n.y ? vLp.xy : n.x>n.y ? vLp.zy : vLp.xz; float d=dabs(p*5.2); diffuseColor.rgb *= 0.70+0.56*d; diffuseColor.rgb += vec3(0.05,0.06,0.0)*smoothstep(0.75,1.0,d); }\n',
  },
});
export const glowM = new T.MeshBasicMaterial({ vertexColors: true });
glowM.onBeforeCompile = (s) => {
  s.uniforms.uNight = U.night;
  s.uniforms.uPower = U.power;
  s.uniforms.uTime = U.time;
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec4 aN; varying vec4 vN; varying vec3 vWp;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvN = aN; vWp = position;');
  s.fragmentShader = s.fragmentShader
    .replace(
      '#include <common>',
      '#include <common>\nuniform float uNight; uniform float uPower; uniform float uTime; varying vec4 vN; varying vec3 vWp;',
    )
    .replace(
      '#include <color_fragment>',
      '#include <color_fragment>\n{ float on = smoothstep(vN.a, vN.a+0.12, uNight)*(vN.a<-0.5?1.0:uPower); float fl = 0.94+0.06*sin(uTime*3.0+vWp.x*9.0); diffuseColor.rgb = mix(diffuseColor.rgb*mix(1.0,0.20,uNight), vN.rgb*fl, on); }',
    );
};
const groundM = toon({
  vc: true,
  rim: 0,
  hook: {
    key: 'ground',
    uniforms: { uWet: wetU, uSkyC: skyU, uMud: mudU },
    vpars: 'varying vec3 vW;\n',
    vmain: 'vW = (modelMatrix*vec4(position,1.0)).xyz;\n',
    fpars: `varying vec3 vW; uniform float uWet; uniform float uMud; uniform vec3 uSkyC;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }\n`,
    fcolor: `float gn = vn(vW.xz*1.3)*0.6+vn(vW.xz*4.1)*0.4; diffuseColor.rgb *= 0.90+0.18*gn; float pud = smoothstep(0.50,0.64, gn+0.08*uWet); if(uMud>0.01){ float m = smoothstep(0.30,0.62, vn(vW.xz*0.9+3.0)*0.65+gn*0.35+0.22*uMud); vec3 mc = mix(vec3(0.200,0.118,0.062), vec3(0.330,0.215,0.125), vn(vW.xz*7.0)); diffuseColor.rgb = mix(diffuseColor.rgb, mc, m*uMud); } diffuseColor.rgb *= mix(1.0, mix(0.78,0.60,pud), uWet);\n`,
    fend: `{ vec3 vd=normalize(vViewPosition); float fr = pow(1.0-clamp(dot(vd,normal),0.0,1.0),3.0); float rp = 0.0;
   if(uWet>0.02){ vec2 c=floor(vW.xz*5.0); for(int i=0;i<2;i++){ vec2 q=c+vec2(float(i)*0.37); float s=h21(q+floor(uTime*1.7+h21(q))); vec2 o=fract(vW.xz*5.0)-vec2(0.3+0.4*s,0.3+0.4*fract(s*7.0)); float a=fract(uTime*1.7+h21(q)); rp += smoothstep(0.05,0.0,abs(length(o)-a*0.30))*(1.0-a)*step(s,0.55);} }
   outgoingLight += uSkyC * uWet * (mix(0.06,0.60,pud)*(0.20+fr*1.1) + rp*0.22); }\n`,
  },
});

export class Block {
  constructor(seed = 1) {
    this.s = [];
    this.w = [];
    this.l = [];
    this.g = [];
    this.gr = [];
    this.r = rng(seed);
    this.cut = [];
  }
  col(g, c, o = {}) {
    // paint with a little variation top to bottom
    C.set(c);
    C2.copy(C).multiplyScalar(o.lo ?? 0.8);
    const p = g.attributes.position,
      n = p.count,
      a = new Float32Array(n * 3);
    g.computeBoundingBox();
    const b = g.boundingBox,
      hgt = Math.max(1e-4, b.max.y - b.min.y),
      j = 1 + (this.r() - 0.5) * (o.j ?? 0.07);
    for (let i = 0; i < n; i++) {
      const t = o.flat ? 1 : smooth(0, 0.8, (p.getY(i) - b.min.y) / hgt);
      a[i * 3] = lerp(C2.r, C.r, t) * j;
      a[i * 3 + 1] = lerp(C2.g, C.g, t) * j;
      a[i * 3 + 2] = lerp(C2.b, C.b, t) * j;
    }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    if (!g.attributes.normal) g.computeVertexNormals();
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    return g;
  }
  add(g, c, o) {
    this.s.push(this.col(g, c, o));
    return this;
  }
  ground(g, c, o) {
    this.gr.push(this.col(g, c, { flat: true, ...o }));
    return this;
  }
  box(x, y, z, w, h, d, c, o = {}) {
    const g = o.r ? rbox(w, h, d, o.r, o.seg ?? 2) : new T.BoxGeometry(w, h, d);
    at(g, x, y + h / 2, z, o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
    return this.add(g, c, o);
  }
  cyl(x, y, z, r1, r2, h, c, o = {}) {
    const g = new T.CylinderGeometry(r2, r1, h, o.n ?? 10);
    g.translate(0, h / 2, 0);
    at(g, x, y, z, o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
    return this.add(g, c, o);
  }
  ball(x, y, z, r, c, o = {}) {
    const g = new T.SphereGeometry(r, o.n ?? 12, o.m ?? 9);
    at(g, x, y, z, 0, 0, 0, o.s ?? 1);
    return this.add(g, c, o);
  }
  tube(pts, r, c, o = {}) {
    const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), o.n ?? 14, r, o.k ?? 5);
    return this.add(g, c, o);
  }
  wire(a, b, sag, r = 0.012, c = '#2a2430') {
    const p = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      p.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)]);
    }
    return this.tube(p, r, c, { n: 12, k: 4, flat: true });
  }
  sway(g, c, f, o) {
    g = this.col(g, c, o);
    const p = g.attributes.position,
      a = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) a[i] = typeof f === 'function' ? f(p.getX(i), p.getY(i), p.getZ(i)) : f;
    g.setAttribute('aSway', new T.BufferAttribute(a, 1));
    (o?.leaf ? this.l : this.w).push(g);
    return this;
  }
  leaf(x, y, z, r, c, o = {}) {
    // lumpy ball of leaves
    let g = new T.IcosahedronGeometry(r, o.d ?? 2);
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    g = mergeVertices(g, 1e-4);
    const p = g.attributes.position,
      k = this.r() * 50,
      v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = v.clone().normalize(),
        q = 1 + 0.075 * Math.sin(n.x * 5 + k) * Math.cos(n.y * 5 + k * 2) + 0.04 * Math.sin(n.z * 9 + k * 3 + n.x * 6);
      p.setXYZ(i, v.x * q, v.y * q * (o.fy ?? 0.82), v.z * q);
    }
    g.computeVertexNormals();
    g.translate(x, y, z);
    return this.sway(g, c, (px, py) => (o.sw ?? 1) * (0.5 + ((py - y) / r) * 0.4), { lo: 0.56, j: 0.12, leaf: true });
  }
  glow(g, day, night, from = 0.35) {
    if (g.index) g = g.toNonIndexed();
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    const n = g.attributes.position.count,
      a = new Float32Array(n * 3),
      b = new Float32Array(n * 4);
    C.set(day);
    C2.set(night);
    for (let i = 0; i < n; i++) {
      a.set([C.r, C.g, C.b], i * 3);
      b.set([C2.r, C2.g, C2.b, from], i * 4);
    }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    g.setAttribute('aN', new T.BufferAttribute(b, 4));
    this.g.push(g);
    return this;
  }
  roof(x, y, z, w, d, tilt, c, o = {}) {
    // corrugated sheet, high edge at the back
    const g = new T.BoxGeometry(w, 0.03, d, Math.round(w * 14), 1, 1),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin((p.getX(i) * Math.PI * 2) / 0.16) * 0.018);
    g.computeVertexNormals();
    at(g, x, y, z, tilt, o.ry ?? 0, 0);
    return this.add(g, c, { lo: 0.9, ...o });
  }
  window(x, y, z, w, h, o = {}) {
    // framed window with small panes
    const c = o.c ?? '#f4ead6',
      t = 0.045,
      nx = o.nx ?? 3,
      ny = o.ny ?? 3,
      ry = o.ry ?? 0,
      g0 = (g) => {
        g.translate(0, 0, 0);
        return at(g, x, y, z, 0, ry, 0);
      };
    this.glow(g0(new T.BoxGeometry(w, h, 0.02)), o.day ?? '#5d7f93', o.night ?? '#ffd27a', o.from ?? 0.35);
    const b = (px, py, bw, bh, bd = 0.06) => {
      const g = new T.BoxGeometry(bw, bh, bd);
      g.translate(px, py, 0.015);
      this.add(g0(g), c, { flat: true });
    };
    b(0, h / 2, w + t * 2, t);
    b(0, -h / 2, w + t * 2.6, t * 1.2, 0.11);
    b(-w / 2, 0, t, h);
    b(w / 2, 0, t, h);
    for (let i = 1; i < nx; i++) b(-w / 2 + (w * i) / nx, 0, 0.016, h, 0.035);
    for (let i = 1; i < ny; i++) b(0, -h / 2 + (h * i) / ny, w, 0.016, 0.035);
    if (o.awn) {
      const g = new T.BoxGeometry(w + 0.3, 0.025, 0.34);
      g.rotateX(0.5);
      g.translate(0, h / 2 + 0.1, 0.16);
      this.add(g0(g), o.awn);
    }
    return this;
  }
  door(x, y, z, w, h, c, o = {}) {
    this.box(x, y, z, w + 0.1, h + 0.05, 0.05, o.f ?? '#f4ead6');
    this.box(x, y, z + 0.02, w, h, 0.05, c);
    for (const k of [0.28, 0.7]) this.box(x, y + h * k - h * 0.14, z + 0.045, w * 0.66, h * 0.28, 0.02, c, { lo: 0.6 });
    this.ball(x + w * 0.36, y + h * 0.47, z + 0.07, 0.022, '#e8c25a');
    return this;
  }
  pot(x, y, z, s = 1, o = {}) {
    const r = this.r,
      cs = ['#c8593f', '#e0a13a', '#4f86b8', '#d9d2c0', '#7c5a44'];
    this.cyl(x, y, z, 0.085 * s, 0.115 * s, 0.17 * s, o.c ?? cs[Math.floor(r() * cs.length)], { n: 12 });
    const gc = o.g ?? ['#4f9a4a', '#6cae48', '#3f8a5c'][Math.floor(r() * 3)];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 6.28 + r(),
        l = (0.22 + 0.14 * r()) * s,
        g = new T.ConeGeometry(0.045 * s, l, 4);
      g.scale(1, 1, 0.35);
      g.translate(0, l / 2, 0);
      at(g, x, y + 0.15 * s, z, 0.55 * Math.cos(a), a, 0.55 * Math.sin(a));
      this.sway(g, gc, (px, py) => Math.max(0, py - y - 0.15 * s) * 1.6);
    }
    if (o.fl)
      for (let i = 0; i < 5; i++) {
        const a = r() * 6.28;
        const g = new T.IcosahedronGeometry(0.034 * s, 0);
        g.translate(x + Math.cos(a) * 0.1 * s, y + (0.32 + 0.12 * r()) * s, z + Math.sin(a) * 0.1 * s);
        this.sway(g, o.fl, 0.5);
      }
    return this;
  }
  post(x, z, h = 4.6) {
    this.cyl(x, 0, z, 0.095, 0.07, h, '#8d8794', { n: 10 });
    this.box(x, h - 0.55, z, 1.0, 0.07, 0.07, '#5b4a44');
    this.box(x, h - 0.95, z, 0.8, 0.07, 0.07, '#5b4a44');
    for (const i of [-0.42, -0.15, 0.15, 0.42]) this.cyl(x + i, h - 0.48, z, 0.028, 0.018, 0.09, '#d9d4cc', { n: 6 });
    this.cyl(x + 0.18, h - 1.55, z + 0.13, 0.13, 0.13, 0.42, '#9aa3ad', { n: 12 });
    return this;
  }
  lamp(x, z, h = 3.3, dir = 1) {
    this.tube(
      [
        [x, h - 0.5, z],
        [x, h, z],
        [x, h + 0.16, z + 0.25 * dir],
        [x, h + 0.14, z + 0.55 * dir],
      ],
      0.028,
      '#6d6874',
    );
    this.cyl(x, h + 0.04, z + 0.62 * dir, 0.13, 0.05, 0.1, '#4c4954', { n: 12 });
    const g = new T.SphereGeometry(0.075, 10, 8);
    g.translate(x, h + 0.035, z + 0.62 * dir);
    this.glow(g, '#e9e3d2', '#ffe9ae', 0.3);
    return this;
  }
  shade(f) {
    const g = this.s[this.s.length - 1],
      p = g.attributes.position,
      c = g.attributes.color;
    for (let i = 0; i < p.count; i++) {
      const k = f(p.getX(i), p.getY(i), p.getZ(i));
      c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
    }
    return this;
  }
  wall(side, at0, a0, a1, h, c, o = {}) {
    // side: back, left, right. Holes are [a, b, y0, y1] along the wall
    const holes = o.holes ?? [],
      low = o.low ?? 0,
      A = [a0, a1],
      Y = [0, h];
    if (low) Y.push(low);
    for (const q of holes) {
      A.push(q[0], q[1]);
      Y.push(q[2], q[3]);
    }
    const u = (l) => [...new Set(l)].sort((m, n) => m - n),
      X = u(A),
      Z = u(Y);
    for (let i = 1; i < X.length; i++)
      for (let j = 1; j < Z.length; j++) {
        const mx = (X[i] + X[i - 1]) / 2,
          my = (Z[j] + Z[j - 1]) / 2;
        if (holes.some((q) => mx > q[0] && mx < q[1] && my > q[2] && my < q[3])) continue;
        const w = X[i] - X[i - 1],
          hh = Z[j] - Z[j - 1],
          g = new T.PlaneGeometry(w, hh, Math.max(1, Math.ceil(w / 0.4)), Math.max(1, Math.ceil(hh / 0.3)));
        g.translate(side === 'left' ? -mx : mx, my, 0);
        if (side === 'back') g.translate(0, 0, at0);
        else {
          g.rotateY(side === 'left' ? Math.PI / 2 : -Math.PI / 2);
          g.translate(at0, 0, 0);
        }
        this.add(g, my < low ? o.lowC : c, { flat: true, j: 0 });
        this.shade((x, y, z) => {
          const a = side === 'back' ? x : z;
          return (
            (0.86 + 0.14 * smooth(0, 0.7, Math.min(a - a0, side === 'back' ? a1 - a : 9))) *
            (0.88 + 0.12 * smooth(0, 0.6, h - y)) *
            (0.9 + 0.1 * smooth(0, 0.5, y))
          );
        });
      }
    if (low) {
      const g = new T.BoxGeometry(a1 - a0, 0.05, 0.03);
      if (side === 'back') g.translate((a0 + a1) / 2, low, at0 + 0.012);
      else {
        g.rotateY(Math.PI / 2);
        g.translate(at0 + (side === 'left' ? 0.012 : -0.012), low, (a0 + a1) / 2);
      }
      if (!o.noRail) this.add(g, o.rail ?? '#fff6e4', { flat: true });
    }
    return this;
  }
  planks(x0, x1, z0, z1, w, cs, y = 0) {
    {
      const g = new T.PlaneGeometry(x1 - x0, z1 - z0 + 0.2).rotateX(-Math.PI / 2);
      g.translate((x0 + x1) / 2, y - 0.016, (z0 + z1) / 2);
      this.add(g, '#5c3f2a', { flat: true, j: 0 });
    }
    let k = 0;
    for (let z = z0; z < z1 - 1e-3; z += w, k++) {
      let x = x0 - this.r() * 1.2;
      while (x < x1) {
        const l = 1.1 + this.r() * 0.9,
          a = Math.max(x0, x),
          b = Math.min(x1, x + l);
        if (b > a) {
          const g = new T.BoxGeometry(b - a - 0.012, 0.02, w - 0.01);
          g.translate((a + b) / 2, y - 0.01, z + w / 2);
          this.add(g, cs[Math.floor(this.r() * cs.length)], { flat: true, j: 0.1 });
        }
        x += l;
      }
    }
    return this;
  }
  build(zone) {
    const G = new T.Group();
    const mk = (a, m, cast, rec) => {
      if (!a.length) return;
      const g = mergeGeometries(a);
      g.computeBoundingSphere();
      const o = new T.Mesh(g, m);
      o.castShadow = cast;
      o.receiveShadow = rec;
      o.matrixAutoUpdate = false;
      G.add(o);
      return o;
    };
    for (const g of this.s) {
      const p = g.attributes.position,
        c = g.attributes.color;
      for (let i = 0; i < p.count; i++) {
        const k = lerp(0.7, 1, smooth(-0.1, 0.55, p.getY(i)));
        c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
      }
    }
    mk(this.s, solidM, true, true);
    mk(this.w, swayM, true, true);
    mk(this.l, leafM, true, true);
    mk(this.g, glowM, false, false);
    mk(this.gr, groundM, false, true);
    G.userData.zone = zone;
    this.s = this.w = this.l = this.g = this.gr = null;
    return G;
  }
}
