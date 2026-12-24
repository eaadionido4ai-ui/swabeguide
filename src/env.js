// Sky, light and rain. SKY is the weather outside; ROOM changes only the light, for places with a roof.
import * as T from 'three';
import { U, smooth, lerp } from './mat.js';
import { rng, wetU, skyU } from './kit.js';
import { pane } from './sets.js';
const S = Math.sin;
const base = { dir: [-3.2, 4.8, 4.4], wet: 0, stars: 0, rain: 0, wind: 0.8 };
export const SKY = {
  sunny: {
    ...base,
    top: '#1f86dc',
    mid: '#79c3f0',
    hor: '#dff3f7',
    sun: '#fff0cc',
    si: 2.9,
    hs: '#f4fbff',
    hg: '#b6a98c',
    hi: 2.15,
    fog: '#d3ecf3',
    fn: 18,
    ff: 78,
    rim: '#fff0c4',
    ra: 0.34,
    night: 0,
    cl: 0.4,
    cc: '#ffffff',
  },
  cloudy: {
    ...base,
    top: '#5a7c9e',
    mid: '#8fa9bd',
    hor: '#cdd5d6',
    sun: '#eef0ea',
    si: 1.55,
    hs: '#e2ecf6',
    hg: '#93907f',
    hi: 2.25,
    fog: '#b9c6cd',
    fn: 14,
    ff: 62,
    rim: '#e6f0f6',
    ra: 0.3,
    night: 0.06,
    cl: 0.92,
    cc: '#7d8fa3',
    wind: 2.0,
  },
  gusty: {
    ...base,
    top: '#465c78',
    mid: '#70859b',
    hor: '#b7bfbf',
    sun: '#e4e6e0',
    si: 1.25,
    hs: '#d2dfee',
    hg: '#7f7d78',
    hi: 2.15,
    fog: '#9aa9b4',
    fn: 11,
    ff: 50,
    rim: '#dcebf6',
    ra: 0.36,
    night: 0.16,
    cl: 1.0,
    cc: '#5c6d82',
    wind: 3.0,
  },
  rainy: {
    ...base,
    top: '#54687f',
    mid: '#7d8f9f',
    hor: '#b3bcbe',
    sun: '#dfe6ea',
    si: 1.05,
    hs: '#d3dfea',
    hg: '#7d7c76',
    hi: 2.2,
    fog: '#a3afb6',
    fn: 8,
    ff: 42,
    rim: '#d7e8f4',
    ra: 0.38,
    night: 0.24,
    cl: 1.0,
    cc: '#66778a',
    wet: 1,
    rain: 1,
    wind: 2.2,
  },
  dusk: {
    ...base,
    top: '#25344f',
    mid: '#465a76',
    hor: '#7f8a98',
    sun: '#c3d2ea',
    si: 0.95,
    hs: '#a9bcd8',
    hg: '#55566a',
    hi: 1.75,
    fog: '#5d6c82',
    fn: 7,
    ff: 36,
    rim: '#c4dcf6',
    ra: 0.5,
    night: 0.8,
    cl: 1.0,
    cc: '#3c4b63',
    wet: 1,
    rain: 1,
    wind: 2.9,
  },
  night: {
    ...base,
    top: '#0d1a33',
    mid: '#1c3052',
    hor: '#3b5070',
    sun: '#9fb9ea',
    si: 0.95,
    hs: '#7f9ad0',
    hg: '#39405e',
    hi: 1.65,
    fog: '#24385a',
    fn: 6,
    ff: 34,
    rim: '#a9c8ff',
    ra: 0.6,
    night: 0.95,
    cl: 1.0,
    cc: '#1a2a44',
    wet: 1,
    rain: 1,
    wind: 3.4,
  },
  clear: {
    ...base,
    top: '#0c1a3e',
    mid: '#1d356a',
    hor: '#48608c',
    sun: '#b7c9f6',
    si: 1.05,
    hs: '#8da6e0',
    hg: '#3f4566',
    hi: 1.75,
    fog: '#2c4370',
    fn: 10,
    ff: 52,
    rim: '#b9ccff',
    ra: 0.55,
    night: 0.95,
    cl: 0.12,
    cc: '#2b3f68',
    stars: 0.8,
    wind: 0.6,
  },
  eye: {
    ...base,
    top: '#0b1f3d',
    mid: '#1f4a6c',
    hor: '#5b8f9c',
    sun: '#cfe6f2',
    si: 1.25,
    hs: '#9cc2da',
    hg: '#40526a',
    hi: 1.8,
    fog: '#3a6176',
    fn: 9,
    ff: 48,
    rim: '#cdeeff',
    ra: 0.55,
    night: 0.92,
    cl: 0.1,
    cc: '#35566e',
    wet: 0.9,
    stars: 1.0,
    wind: 0.12,
  },
  morning: {
    ...base,
    top: '#4c9fd8',
    mid: '#a9d5ea',
    hor: '#ffe3bd',
    sun: '#ffe2ae',
    si: 2.5,
    dir: [-4.2, 3.7, 4.2],
    hs: '#fbf3e8',
    hg: '#a89a86',
    hi: 2.15,
    fog: '#eadfcb',
    fn: 16,
    ff: 66,
    rim: '#ffe0a8',
    ra: 0.4,
    night: 0,
    cl: 0.5,
    cc: '#fff6ea',
    wet: 0.55,
    wind: 0.6,
  },
};
// light under a roof. The window still shows the sky.
const roof = { wet: 0, fn: 40, ff: 140, dir: [-2.4, 5.2, 5.2] };
export const ROOM = {
  day: {
    ...roof,
    sun: '#fff1d2',
    si: 1.75,
    hs: '#fffaf0',
    hg: '#c9b294',
    hi: 2.15,
    rim: '#fff2d0',
    ra: 0.28,
    night: 0,
  },
  grey: {
    ...roof,
    sun: '#eaf0f0',
    si: 1.35,
    hs: '#e6eef4',
    hg: '#a59c90',
    hi: 2.05,
    rim: '#e8f2f8',
    ra: 0.28,
    night: 0.2,
  },
  lit: {
    ...roof,
    sun: '#ffd9a0',
    si: 1.7,
    dir: [-1.4, 5.6, 4.2],
    hs: '#ffe9c8',
    hg: '#a77f62',
    hi: 1.9,
    rim: '#ffe0b0',
    ra: 0.32,
    night: 0.9,
  },
  dark: {
    ...roof,
    sun: '#86a6e6',
    si: 0.62,
    hs: '#6f8fd0',
    hg: '#2c3558',
    hi: 1.15,
    rim: '#9fc2ff',
    ra: 0.62,
    night: 0.0,
  },
  hush: {
    ...roof,
    sun: '#b9c4dc',
    si: 0.85,
    hs: '#a4b1cc',
    hg: '#4c5068',
    hi: 1.45,
    rim: '#c9d8f4',
    ra: 0.45,
    night: 0.0,
  },
  court: {
    ...roof,
    sun: '#ffe6b8',
    si: 1.5,
    dir: [-1.6, 6.0, 3.4],
    hs: '#e8e4ee',
    hg: '#8a7a74',
    hi: 1.75,
    rim: '#ffe6c0',
    ra: 0.34,
    night: 0.9,
  },
  smoke: {
    ...roof,
    sun: '#c8a692',
    si: 0.6,
    hs: '#9a8c98',
    hg: '#3f3a48',
    hi: 1.25,
    rim: '#ffc49a',
    ra: 0.55,
    night: 0.0,
    fog: '#5d5862',
    fn: 2.5,
    ff: 13,
  },
};
export class Env {
  constructor(scene, o = {}) {
    this.scene = scene;
    this.cur = {};
    this.from = null;
    this.k = 1;
    this.flashT = 0;
    this.hemi = new T.HemisphereLight('#fff', '#888', 2);
    this.sun = new T.DirectionalLight('#fff', 2);
    this.sun.castShadow = true;
    const c = this.sun.shadow.camera;
    Object.assign(c, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 0.5, far: 24 });
    this.sun.shadow.mapSize.setScalar(o.shadow ?? 1024);
    this.sun.shadow.bias = -0.0007;
    this.sun.shadow.normalBias = 0.018;
    this.sun.shadow.radius = 3;
    this.tgt = new T.Object3D();
    scene.add(this.hemi, this.sun, this.tgt);
    this.sun.target = this.tgt;
    this.lampA = new T.PointLight('#ffcf8a', 0, 7, 1.6);
    this.lampB = new T.PointLight('#ff8ab5', 0, 8, 1.4);
    scene.add(this.lampA, this.lampB);
    scene.fog = new T.Fog('#fff', 10, 50);
    this.u = {
      top: { value: new T.Color() },
      mid: { value: new T.Color() },
      hor: { value: new T.Color() },
      cc: { value: new T.Color() },
      cl: { value: 0 },
      stars: { value: 0 },
      uTime: U.time,
      sunC: { value: new T.Color() },
      fl: { value: 0 },
    };
    this.sky = new T.Mesh(
      new T.SphereGeometry(90, 32, 20),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: this.u,
        vertexShader:
          'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.0); gl_Position=p.xyww; }',
        fragmentShader: `varying vec3 vD; uniform vec3 top,mid,hor,cc,sunC; uniform float cl,stars,uTime,fl;
      float h(vec2 p){ p=fract(p*vec2(127.1,311.7)); p+=dot(p,p+34.23); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 d=normalize(vD); float y=d.y; vec3 c=mix(hor,mid,smoothstep(-0.02,0.26,y)); c=mix(c,top,smoothstep(0.18,0.75,y));
        vec2 q=vec2(atan(d.x,-d.z)*3.2, y*7.5)+vec2(uTime*0.012,0.0); float f=n(q)*0.55+n(q*2.3+7.0)*0.28+n(q*5.1)*0.17; float m=smoothstep(0.72-cl*0.42,0.84-cl*0.30,f)*smoothstep(0.02,0.16,y); vec3 k=mix(cc*0.82,cc*1.08,smoothstep(0.4,0.8,n(q*2.3+vec2(0.3,7.5)))); c=mix(c,k,m*0.88);
        if(stars>0.01){ vec2 s=vec2(atan(d.x,-d.z)*46.0,asin(y)*46.0); vec2 g=floor(s); float r=h(g); vec2 o=fract(s)-0.5-vec2(h(g+3.1)-0.5,h(g+8.7)-0.5)*0.7; float a=step(0.72,r)*smoothstep(0.085*(0.35+r*r),0.0,length(o))*(0.65+0.35*sin(uTime*(1.0+r*3.0)+r*40.0)); c+=vec3(1.0,0.96,0.86)*a*stars*(1.0-m)*smoothstep(0.05,0.25,y); }
        gl_FragColor=vec4(c+fl*0.5,1.0); 
        #include <colorspace_fragment>
      }`,
      }),
    );
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    scene.add(this.sky);
    this.rain = rainMesh();
    scene.add(this.rain);
    this.set('sunny');
  }
  snap() {
    const o = {};
    for (const k in SKY.sunny) o[k] = Array.isArray(this.cur[k]) ? this.cur[k].slice() : this.cur[k];
    return o;
  }
  set(name, sec = 0, room = null, W = null) {
    const g = { ...SKY[name], ...(room ? ROOM[room] : null) };
    this.name = name;
    this.room = room;
    this.rz = W?.rainZ ?? null;
    this.gustT = g.wind;
    {
      const n = SKY[name].night;
      pane(n > 0.5 ? '#0a1730' : n > 0.1 ? '#51626f' : '#d6efff', n > 0.5 ? 0.66 : n > 0.1 ? 0.3 : 0.12);
    }
    if (!sec) {
      this.cur = {};
      for (const k in g)
        this.cur[k] = typeof g[k] === 'string' ? new T.Color(g[k]) : Array.isArray(g[k]) ? g[k].slice() : g[k];
      this.k = 1;
      this.apply();
      return;
    }
    this.from = {};
    for (const k in g) {
      const c = this.cur[k];
      this.from[k] = c?.isColor ? c.clone() : Array.isArray(c) ? c.slice() : c;
    }
    this.to = g;
    this.k = 0;
    this.d = sec;
  }
  flash() {
    if (!this.calm) this.flashT = 0.5;
  }
  apply() {
    const c = this.cur;
    this.u.top.value.copy(c.top);
    this.u.mid.value.copy(c.mid);
    this.u.hor.value.copy(c.hor);
    this.u.cc.value.copy(c.cc);
    this.u.cl.value = c.cl;
    this.u.stars.value = c.stars;
    this.u.sunC.value.copy(c.sun);
    const f = this.flashT > 0 ? Math.max(0, S(this.flashT * 14)) * this.flashT : 0;
    this.u.fl.value = f;
    this.hemi.color.copy(c.hs);
    this.hemi.groundColor.copy(c.hg);
    this.hemi.intensity = c.hi + f * 2.2;
    this.sun.color.copy(c.sun);
    this.sun.intensity = c.si;
    this.scene.fog.color.copy(c.fog);
    this.scene.fog.near = c.fn;
    this.scene.fog.far = c.ff;
    U.rim.value.copy(c.rim);
    U.rimAmt.value = c.ra;
    U.night.value = c.night;
    U.wind.value = c.wind;
    wetU.value = c.wet;
    skyU.value.copy(c.hor).lerp(c.mid, 0.35);
    this.rain.material.uniforms.amt.value = c.rain;
    this.rain.visible = c.rain > 0.01;
  }
  update(dt, focus) {
    if (this.k < 1) {
      this.k = Math.min(1, this.k + dt / this.d);
      const e = smooth(0, 1, this.k),
        a = new T.Color();
      for (const k in this.to) {
        const t = this.to[k],
          f = this.from[k];
        if (typeof t === 'string') this.cur[k].copy(f).lerp(a.set(t), e);
        else if (Array.isArray(t)) this.cur[k] = t.map((v, i) => lerp(f[i], v, e));
        else this.cur[k] = lerp(f, t, e);
      }
      this.apply();
    } else if (this.flashT > 0) this.apply();
    this.flashT = Math.max(0, this.flashT - dt);
    const d = this.cur.dir,
      s = 11 / this.sun.shadow.mapSize.x,
      fx = Math.round(focus.x / s) * s,
      fz = Math.round(focus.z / s) * s;
    this.tgt.position.set(fx, 0.6, fz);
    this.sun.position.set(fx + d[0] * 1.9, 0.6 + d[1] * 1.9, fz + d[2] * 1.9);
    this.rain.position.set(focus.x, 0, this.rz != null ? this.rz : focus.z + 1.0);
  }
}
function rainMesh() {
  const N = 620,
    r = rng(3),
    g = new T.BufferGeometry(),
    p = new Float32Array(N * 12),
    q = new Float32Array(N * 8),
    ix = [];
  for (let i = 0; i < N; i++) {
    const x = (r() - 0.5) * 9,
      y = r() * 7,
      z = (r() - 0.5) * 9,
      l = r();
    for (let k = 0; k < 4; k++) {
      p.set([x, y, z], (i * 4 + k) * 3);
      q.set([k % 2 ? 1 : -1, k < 2 ? 0 : 1 + l * 0.7], (i * 4 + k) * 2);
    }
    ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('aQ', new T.BufferAttribute(q, 2));
  g.setIndex(ix);
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: U.time, amt: { value: 0 } },
    vertexShader:
      'attribute vec2 aQ; uniform float uTime; varying float vA; void main(){ vec3 p=position; float sp=7.5+fract(p.x*13.7)*2.5; p.y=mod(p.y-uTime*sp,7.0)+aQ.y*0.30; p.x+=p.y*0.07; vec4 v=modelViewMatrix*vec4(p,1.0); v.x+=aQ.x*0.0055*(0.6+fract(p.z*9.1)); vA=(1.0-aQ.y*0.5)*smoothstep(0.6,1.6,-v.z); gl_Position=projectionMatrix*v; }',
    fragmentShader: 'uniform float amt; varying float vA; void main(){ gl_FragColor=vec4(0.86,0.92,1.0,0.42*vA*amt); }',
  });
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  o.renderOrder = 5;
  return o;
}
