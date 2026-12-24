// Smoke, flames, sparks and water from a hose. All drawn soft or flat, like the rest of the pictures; never gory, never real.
import * as T from 'three';
import { U, damp } from './mat.js';
import { rng } from './kit.js';
const N = `float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return vn(p)*0.55+vn(p*2.1+3.7)*0.30+vn(p*4.3+9.1)*0.15; }\n`;
// puffs that start at a place, drift, grow and fade. list: {p:[x,y,z], v:[x,y,z], s:[from,to], life, n, w: spread}
export class Puffs {
  constructor(list, o = {}) {
    const r = rng(o.seed ?? 7),
      P = [],
      A = [],
      V = [],
      Q = [],
      ix = [];
    let k = 0;
    for (const q of list)
      for (let i = 0; i < q.n; i++) {
        const w = q.w ?? [0.2, 0.1, 0.2],
          c = [q.p[0] + (r() - 0.5) * 2 * w[0], q.p[1] + (r() - 0.5) * 2 * w[1], q.p[2] + (r() - 0.5) * 2 * w[2]],
          ph = i / q.n + r() * 0.1,
          z = 0.8 + r() * 0.4;
        for (const [a, b] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ]) {
          P.push(...c);
          A.push(a, b, ph, q.life);
          V.push(q.v[0] * (0.8 + r() * 0), q.v[1], q.v[2]);
          Q.push(q.s[0] * z, q.s[1] * z, r() * 0 + i * 1.7 + k);
        }
        const j = k * 4;
        ix.push(j, j + 1, j + 2, j + 2, j + 1, j + 3);
        k++;
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('aA', new T.Float32BufferAttribute(A, 4));
    g.setAttribute('aV', new T.Float32BufferAttribute(V, 3));
    g.setAttribute('aQ', new T.Float32BufferAttribute(Q, 3));
    g.setIndex(ix);
    this.u = {
      uTime: U.time,
      k: { value: 0 },
      c1: { value: new T.Color(o.c1 ?? '#4a4650') },
      c2: { value: new T.Color(o.c2 ?? '#8d8790') },
      glow: { value: new T.Color(o.glow ?? '#000000') },
      drop: { value: 0 },
    };
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: o.test ?? true,
      uniforms: this.u,
      vertexShader: `attribute vec4 aA; attribute vec3 aV; attribute vec3 aQ; uniform float uTime; uniform float drop; varying vec2 v; varying float a; varying float s; varying float f1; void main(){ float f=fract(aA.z+uTime/aA.w); f1=f; vec3 p=position+aV*f*aA.w; p.y-=drop; p.x+=0.12*sin(uTime*0.7+aQ.z)*aQ.y; p.z+=0.08*cos(uTime*0.5+aQ.z*2.0)*aQ.y; float z=mix(aQ.x,aQ.y,sqrt(f)); a=smoothstep(0.0,0.14,f)*(1.0-smoothstep(0.55,1.0,f)); float r=aQ.z*2.4+uTime*0.12; vec2 c=mat2(cos(r),-sin(r),sin(r),cos(r))*aA.xy; v=aA.xy; s=aQ.z; vec4 q=modelViewMatrix*vec4(p,1.0); q.xy+=c*z; gl_Position=projectionMatrix*q; }`,
      fragmentShader:
        N +
        `varying vec2 v; varying float a; varying float s; varying float f1; uniform float k; uniform float uTime; uniform vec3 c1; uniform vec3 c2; uniform vec3 glow; void main(){ float n=fb(v*1.7+s*3.1+uTime*0.08); float r=length(v)+(n-0.5)*0.75; float m=smoothstep(1.0,0.30,r)*a*k; if(m<0.004) discard; vec3 c=mix(c1,c2,smoothstep(0.25,0.75,n+v.y*0.10)); c+=glow*(1.0-f1)*(0.5+0.5*n); gl_FragColor=vec4(c,m);\n#include <colorspace_fragment>\n}`,
    });
    this.o = new T.Mesh(g, m);
    this.o.frustumCulled = false;
    this.o.renderOrder = o.order ?? 4;
    this.kT = this.kV = 0;
    this.o.visible = false;
  }
  set(k, now) {
    this.kT = k;
    if (now) this.kV = k;
    this.o.visible = this.kV > 0.01 || k > 0.01;
    this.u.k.value = this.kV;
  }
  update(dt) {
    if (this.kV === this.kT && !this.o.visible) return;
    this.kV = damp(this.kV, this.kT, 1.1, dt);
    if (Math.abs(this.kV - this.kT) < 0.004) this.kV = this.kT;
    this.u.k.value = this.kV;
    this.o.visible = this.kV > 0.01;
  }
}
// flat flames in three colors, as in a comic. list: [x, y, z, width, height]
export class Flames {
  constructor(list, o = {}) {
    const P = [],
      uv = [],
      ix = [];
    list.forEach(([x, y, z, w, h], i) => {
      const j = i * 4;
      P.push(x - w / 2, y, z, x + w / 2, y, z, x - w / 2, y + h, z, x + w / 2, y + h, z);
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ])
        uv.push(a, b, i * 3.7, h / w);
      ix.push(j, j + 1, j + 2, j + 2, j + 1, j + 3);
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('aU', new T.Float32BufferAttribute(uv, 4));
    g.setIndex(ix);
    this.u = { uTime: U.time, k: { value: 1 } };
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: this.u,
      vertexShader:
        'attribute vec4 aU; varying vec4 u; void main(){ u=aU; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader:
        N +
        `varying vec4 u; uniform float uTime; uniform float k; void main(){ vec2 p=vec2((u.x-0.5)*2.0,u.y); float t=uTime*1.25+u.z; float n=fb(vec2(p.x*1.6+u.z,p.y*1.5*u.w-t*1.5)); float n2=vn(vec2(p.x*3.0+u.z*2.0,p.y*2.6*u.w-t*2.4)); float y=p.y/max(0.05,k); float e=1.0-y-abs(p.x)*(0.62+0.5*y)+(n-0.5)*1.25+(n2-0.5)*0.35; e-=smoothstep(0.16,0.0,u.y)*abs(p.x)*0.7; if(e<0.16) discard; vec3 c=e<0.34?vec3(0.93,0.20,0.05):e<0.60?vec3(1.0,0.48,0.05):e<0.92?vec3(1.0,0.76,0.16):vec3(1.0,0.95,0.62); gl_FragColor=vec4(c,smoothstep(0.16,0.20,e)*step(0.02,k));\n#include <colorspace_fragment>\n}`,
    });
    this.o = new T.Mesh(g, m);
    this.o.frustumCulled = false;
    this.o.renderOrder = 3;
    this.o.visible = false;
    this.kT = this.kV = 0;
    void o;
  }
  set(k, now) {
    this.kT = k;
    if (now) this.kV = k;
    this.o.visible = this.kV > 0.01 || k > 0.01;
    this.u.k.value = this.kV;
  }
  update(dt) {
    this.kV = damp(this.kV, this.kT, 0.9, dt);
    if (Math.abs(this.kV - this.kT) < 0.004) this.kV = this.kT;
    this.u.k.value = this.kV;
    this.o.visible = this.kV > 0.02;
  }
}
