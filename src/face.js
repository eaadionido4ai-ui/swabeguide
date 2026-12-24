// A face drawn in the head's shader: eyes, lids, brows and mouth are shapes with live parameters.
import * as T from 'three';
import { clamp, lerp, damp } from './mat.js';

export const FACE_GLSL = {
  vpars: 'attribute vec3 aDir; varying vec3 vDir;\n',
  vmain: 'vDir = aDir;\n',
  fpars: `
varying vec3 vDir;
uniform vec4 uEyeG; uniform vec4 uLid; uniform vec4 uGaze; uniform vec4 uBrow; uniform vec4 uBrow2;
uniform vec4 uMouth; uniform vec4 uMouth2; uniform vec4 uMisc; uniform vec3 cIris; uniform vec3 cBrow; uniform vec3 cLip; uniform vec3 cBlush;
float aas(float d, float px){ return smoothstep(-px, px, d); }
vec3 fEye(vec3 col, vec2 p, float open, float smile, vec2 gaze, float px){
  vec2 h = uEyeG.zw; float qx = p.x/h.x; float arc = sqrt(max(0.0, 1.0-qx*qx));
  float m = mix(-0.34, 0.46, smile);
  float top = arc*mix(m, 1.0, open)*h.y;
  float bot = arc*mix(m, -1.0, clamp(open,0.0,1.0)*(1.0-0.55*smile))*h.y;
  // soft socket shade
  col *= 1.0 - 0.10*smoothstep(1.7, 0.9, length(p/(h*vec2(1.25,1.2))));
  float d = min(min(top-p.y, p.y-bot), (1.0-abs(qx))*h.x);
  float inside = aas(d, px);
  vec3 e = mix(vec3(0.70,0.66,0.72), vec3(1.0,0.985,0.96), smoothstep(0.0, h.y*0.55, top-p.y));
  vec2 c = gaze*vec2(h.x*0.40, h.y*0.32);
  float rI = min(h.x, h.y)*uMisc.x; vec2 ip = p-c; float r = length(ip);
  vec3 ir = mix(cIris*1.9, cIris*0.6, smoothstep(-rI, rI*0.8, ip.y));
  ir = mix(ir, cIris*0.30, smoothstep(rI*0.74, rI*0.98, r));
  ir = mix(ir, vec3(0.035,0.02,0.028), aas(rI*0.56-r, px));
  e = mix(e, ir, aas(rI-r, px));
  e = mix(e, vec3(1.0), aas(rI*0.29-length(ip-vec2(-0.32,0.40)*rI), px));
  e = mix(e, vec3(1.0), 0.75*aas(rI*0.14-length(ip-vec2(0.36,-0.36)*rI), px));
  col = mix(col, e, inside);
  float t = h.y*uMisc.y*(0.45+0.55*arc);
  float ln = min(t-abs(p.y-top-t*0.35), (1.05-abs(qx))*h.x);
  col = mix(col, vec3(0.022,0.011,0.014), aas(ln, px));
  // lid crease
  float cr = h.y*0.030 - abs(p.y-(arc*h.y*1.22 - h.y*0.02));
  col = mix(col, col*0.80, aas(min(cr,(0.86-abs(qx))*h.x), px)*smoothstep(0.25,0.8,open));
  return col;
}
vec3 fBrow(vec3 col, vec2 p, float raise, float tilt, float px){
  float L = uBrow.w, u = p.x/L;
  float yc = raise - tilt*p.x - uBrow2.y*u*u*L;
  float th = uBrow.z*(1.0-0.45*smoothstep(-0.3,1.0,u))*sqrt(max(0.0,1.0-u*u*u*u));
  float d = min(th-abs(p.y-yc), (1.0-abs(u))*L);
  return mix(col, cBrow, aas(d, px)*0.96);
}
vec3 fMouth(vec3 col, vec2 p, float px){
  float S = uMouth2.y, open = uMouth.x, sm = uMouth.z, rnd = uMouth.w;
  float hw = uMouth.y*S*(1.0-0.5*rnd); float q = p.x/hw; float c2 = clamp(1.0-q*q,0.0,1.0);
  float base = sm*0.36*hw*(min(q*q,1.3)-0.4);
  float up = base + c2*open*S*(0.10+0.34*rnd)*(1.0-0.85*max(sm,0.0));
  float lo = base - pow(c2,0.6)*open*S*(0.72+0.10*rnd);
  float edge = (1.0-abs(q))*hw;
  float d = min(min(up-p.y, p.y-lo), edge);
  vec3 inC = mix(vec3(0.30,0.055,0.085), vec3(0.46,0.10,0.12), smoothstep(up,lo,p.y));
  float tg = length((p-vec2(0.0, lo-0.10*S))/vec2(hw*0.78, max(0.001,(up-lo)*0.58+0.08*S)));
  inC = mix(inC, vec3(0.88,0.42,0.43), smoothstep(1.0,0.86,tg));
  float teeth = uMouth2.z*smoothstep(0.12,0.3,open);
  inC = mix(inC, vec3(0.985,0.97,0.94), teeth*aas(p.y-(up-S*0.17*(0.35+0.65*c2)), px));
  // soft shadow under the lower lip
  col *= 1.0 - 0.10*exp(-pow((p.y-(lo-S*0.16))/(S*0.10),2.0))*smoothstep(1.0,0.2,abs(q));
  col = mix(col, inC, aas(d, px));
  float t = S*0.050*(0.55+0.45*c2);
  float s1 = min(t-abs(p.y-up), (1.07-abs(q))*hw), s2 = min(t-abs(p.y-lo), (1.07-abs(q))*hw);
  col = mix(col, cLip, aas(max(s1,s2), px));
  // smile corners
  vec2 k = vec2(abs(p.x)-hw*1.04, p.y-sm*0.36*hw*0.62);
  col = mix(col, cLip, aas(S*0.055-length(k*vec2(0.8,1.0)), px)*smoothstep(0.35,0.8,sm)*0.8);
  return col;
}
vec3 faceColor(vec3 col){
  vec3 dn = normalize(vDir);
  if (dn.z < 0.05) return col;
  vec2 p = vec2(atan(dn.x, dn.z), asin(clamp(dn.y,-1.0,1.0)));
  float px = max(length(fwidth(p))*0.6, 0.0006);
  float ax = abs(p.x), s = sign(p.x);
  float age = uMisc.w, sm = max(uMouth.z, 0.0);
  // blush and age lines first, features on top
  vec2 cb = vec2(ax-0.56, p.y+0.20-0.05*sm);
  col = mix(col, cBlush, uMisc.z*exp(-dot(cb*vec2(1.0,1.35),cb*vec2(1.0,1.35))/0.030));
  if (age > 0.0) {
    float ty = smoothstep(-0.06, -0.44, p.y);
    float nl = 0.011 - abs(ax - (0.205 + 0.20*ty - 0.05*ty*ty));
    nl = min(nl, min(-0.07-p.y, p.y+0.43));
    col = mix(col, col*0.74, aas(nl, px*1.5)*age*(0.45+0.55*sm));
    for (int i=0;i<3;i++){ float fi = float(i)-1.0; vec2 c = vec2(ax-(uEyeG.x+uEyeG.z*1.28), p.y-uEyeG.y-fi*0.055);
      float y = c.y - fi*0.42*c.x; float cf = min(0.0075-abs(y), 0.045-abs(c.x-0.03));
      col = mix(col, col*0.76, aas(cf, px*1.4)*age*(0.3+0.7*sm)); }
    for (int i=0;i<2;i++){ float yy = 0.50+0.10*float(i); float w = min(0.0075-abs(p.y-yy+0.10*ax*ax), 0.30-ax);
      col = mix(col, col*0.82, aas(w, px*1.5)*age*0.65); }
  }
  vec2 eL = vec2(ax-uEyeG.x, p.y-uEyeG.y);
  float op = s < 0.0 ? uLid.x : uLid.y, es = s < 0.0 ? uLid.z : uLid.w;
  vec2 gz = vec2(uGaze.x, uGaze.y);
  col = fEye(col, vec2(eL.x*s, eL.y), op, es, gz, px);
  float rs = uBrow.x + (s < 0.0 ? uBrow2.z : -uBrow2.z);
  col = fBrow(col, vec2(ax-uEyeG.x-0.01, p.y-uBrow2.x), rs, uBrow.y, px);
  col = fMouth(col, vec2(p.x-uGaze.z, p.y-uMouth2.x), px);
  // a tear, when there is one
  if (uGaze.w > 0.01) { vec2 tp = vec2(ax-uEyeG.x-uEyeG.z*0.35, p.y-uEyeG.y+uEyeG.w*0.95);
    float td = 0.034 - length(tp*vec2(1.0,0.75)); col = mix(col, vec3(0.80,0.93,1.0), aas(td,px)*uGaze.w*0.9);
    col = mix(col, vec3(1.0), aas(0.010-length(tp-vec2(-0.010,0.012)),px)*uGaze.w); }
  return col;
}
`,
  fcolor: 'diffuseColor.rgb = faceColor(diffuseColor.rgb);\n',
};

const lin = (c) => {
  const k = new T.Color(c);
  return new T.Vector3(k.r, k.g, k.b);
};
export function faceUniforms(o) {
  return {
    uEyeG: { value: new T.Vector4(o.ex ?? 0.32, o.ey ?? 0.02, o.ew ?? 0.165, o.eh ?? 0.205) },
    uLid: { value: new T.Vector4(1, 1, 0, 0) },
    uGaze: { value: new T.Vector4(0, 0, 0, 0) },
    uBrow: { value: new T.Vector4(0, 0, o.bt ?? 0.03, o.bl ?? 0.17) },
    uBrow2: { value: new T.Vector4(o.by ?? 0.33, o.bc ?? 0.22, 0, 0) },
    uMouth: { value: new T.Vector4(0, 1, 0.3, 0) },
    uMouth2: { value: new T.Vector4(o.my ?? -0.36, o.ms ?? 0.2, 1, 0) },
    uMisc: { value: new T.Vector4(o.ir ?? 0.8, o.lash ?? 0.13, o.blush ?? 0.35, o.age ?? 0) },
    cIris: { value: lin(o.iris ?? '#3b2013') },
    cBrow: { value: lin(o.brow ?? '#2a1a17') },
    cLip: { value: lin(o.lip ?? '#7a3b33') },
    cBlush: { value: lin(o.blushC ?? '#e0705c') },
  };
}

//            open  eSm  raise tilt  asym  mOpen mWid  mSm   rnd  gx  gy
export const MOODS = {
  neutral: [0.86, 0.08, 0.0, 0.06, 0, 0.0, 0.78, 0.35, 0, 0, 0],
  happy: [0.84, 0.4, 0.05, 0.08, 0, 0.0, 1.06, 0.95, 0, 0, 0],
  grin: [0.8, 0.45, 0.06, 0.05, 0, 0.36, 1.12, 1.0, 0, 0, 0],
  joy: [0.02, 1.0, 0.08, 0.1, 0, 0.62, 1.12, 1.0, 0, 0, 0],
  tender: [0.72, 0.45, 0.03, 0.3, 0, 0.0, 0.92, 0.78, 0, 0, 0],
  worried: [1.0, 0.0, 0.05, 0.62, 0, 0.06, 0.7, -0.62, 0, 0, 0],
  afraid: [1.12, 0.0, 0.1, 0.7, 0, 0.22, 0.72, -0.5, 0.25, 0, 0],
  surprised: [1.18, 0.0, 0.13, 0.12, 0, 0.62, 0.74, 0.0, 0.85, 0, 0],
  sad: [0.62, 0.0, 0.0, 0.8, 0, 0.0, 0.68, -0.8, 0, 0, -0.6],
  lost: [0.95, 0.0, 0.04, 0.55, 0.02, 0.05, 0.6, -0.3, 0, 0.5, 0.2],
  think: [0.8, 0.05, 0.03, 0.05, 0.045, 0.0, 0.56, 0.05, 0, 0.6, 0.7],
  sure: [0.84, 0.1, -0.03, -0.35, 0, 0.0, 0.86, 0.55, 0, 0, 0],
  proud: [0.46, 0.45, 0.06, 0.0, 0, 0.0, 0.98, 0.9, 0, 0, 0],
  moved: [0.6, 0.5, 0.06, 0.75, 0, 0.0, 0.9, 0.72, 0, 0, 0],
  ouch: [0.04, 0.1, -0.04, 0.5, 0, 0.3, 0.9, -0.6, 0, 0, 0],
  sleepy: [0.35, 0.1, 0.0, 0.2, 0, 0.0, 0.7, 0.1, 0, 0, -0.3],
};

const VIS = {
  a: [0.78, 1.0, 0],
  e: [0.46, 1.06, 0],
  i: [0.32, 1.12, 0],
  o: [0.62, 0.9, 0.75],
  u: [0.38, 0.8, 0.95],
  w: [0.3, 0.8, 0.9],
  y: [0.3, 1.05, 0],
  m: [0, 0.92, 0],
  b: [0, 0.92, 0],
  p: [0, 0.92, 0],
  f: [0.12, 0.95, 0],
  v: [0.12, 0.95, 0],
};
const DEF = [0.24, 0.98, 0];

export class Face {
  constructor(uniforms, o = {}) {
    this.u = uniforms;
    this.cur = MOODS.neutral.slice();
    this.mood = 'neutral';
    this.tgt = MOODS.neutral;
    this.blinkT = 1 + Math.random() * 3;
    this.bl = 0;
    this.gx = this.gy = 0;
    this.tx = this.ty = 0;
    this.sac = 0;
    this.sx = this.sy = 0;
    this.talk = null;
    this.vo = 0;
    this.vw = 1;
    this.vr = 0;
    this.tear = 0;
    this.tearT = 0;
    this.laugh = 0;
    this.rate = o.blink ?? 3.6;
    this.eyeMax = o.eyeMax ?? 1;
  }
  set(m) {
    if (MOODS[m]) {
      this.mood = m;
      this.tgt = MOODS[m];
    }
  }
  gaze(x, y) {
    this.tx = clamp(x, -1, 1);
    this.ty = clamp(y, -1, 1);
  }
  blink() {
    this.bl = 0.0001;
  }
  speak(text, dur) {
    // spread mouth shapes over dur seconds
    const ch = text
      .toLowerCase()
      .replace(/[^a-z .,!?']/g, '')
      .split('');
    this.talk = { ch, t: 0, dur, n: ch.length, i: -1 };
  }
  hush() {
    this.talk = null;
  }
  update(dt) {
    const c = this.cur,
      g = this.tgt,
      k = 1 - Math.exp(-11 * dt);
    for (let i = 0; i < 11; i++) c[i] += (g[i] - c[i]) * k;
    // blink
    this.blinkT -= dt;
    if (this.blinkT <= 0) {
      this.bl = 0.0001;
      this.blinkT = this.rate * (0.5 + Math.random());
      if (Math.random() < 0.18) this.blinkT = 0.28;
    }
    let lid = 1;
    if (this.bl > 0) {
      this.bl += dt / 0.17;
      const b = this.bl;
      lid = b < 0.4 ? 1 - b / 0.4 : b < 0.5 ? 0 : (b - 0.5) / 0.5;
      if (b >= 1) {
        this.bl = 0;
        lid = 1;
      }
    }
    // small eye darts
    this.sac -= dt;
    if (this.sac <= 0) {
      this.sac = 0.5 + Math.random() * 1.6;
      this.sx = (Math.random() - 0.5) * 0.16;
      this.sy = (Math.random() - 0.5) * 0.1;
    }
    this.gx = damp(this.gx, this.tx + this.sx + c[9], 22, dt);
    this.gy = damp(this.gy, this.ty + this.sy + c[10], 22, dt);
    // mouth shapes while talking
    let to = 0,
      tw = 1,
      tr = 0,
      on = 0;
    if (this.talk) {
      const t = this.talk;
      t.t += dt;
      const f = (t.t / t.dur) * t.n,
        i = Math.floor(f);
      if (f >= t.n) this.talk = null;
      else {
        const ch = t.ch[i],
          v = VIS[ch] ?? (/[a-z]/.test(ch) ? DEF : [0, 1, 0]);
        to = v[0];
        tw = v[1];
        tr = v[2];
        on = 1;
      }
    }
    const kv = 1 - Math.exp(-26 * dt);
    this.vo += (to - this.vo) * kv;
    this.vw += (tw - this.vw) * kv;
    this.vr += (tr - this.vr) * kv;
    this.laugh = Math.max(0, this.laugh - dt);
    const lg = this.laugh > 0 ? 0.35 + 0.3 * Math.sin(this.laugh * 24) : 0;
    this.tear = damp(this.tear, this.tearT, 2.5, dt);
    const u = this.u,
      eSm = c[1],
      op = Math.min(c[0], this.eyeMax) * lid;
    u.uLid.value.set(op, op, eSm, eSm);
    u.uGaze.value.set(clamp(this.gx, -1, 1), clamp(this.gy, -1, 1), 0, this.tear);
    u.uBrow.value.x = c[2] + this.vo * 0.02;
    u.uBrow.value.y = c[3];
    u.uBrow2.value.z = c[4];
    const mo = clamp(Math.max(c[5] * (on ? 0.35 : 1), this.vo, lg), 0, 1.1);
    u.uMouth.value.set(
      mo,
      c[6] * this.vw,
      lerp(c[7], c[7] * 0.75, this.vo),
      clamp(Math.max(c[8] * (1 - on), this.vr), 0, 1),
    );
  }
}
