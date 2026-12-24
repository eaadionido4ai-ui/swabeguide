// Characters: a body moved by simple physics-free animation. Hands and feet are placed, joints follow.
import * as T from 'three';
import { toon, clamp, lerp, damp, smooth, U } from './mat.js';
import { FACE_GLSL, faceUniforms, Face } from './face.js';
import { limb, headGeo, headPoint, mergeGeometries } from './geo.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const UP = V(0, 1, 0),
  tA = V(),
  tB = V(),
  tC = V(),
  tD = V(),
  tP = V(),
  tQ = new T.Quaternion(),
  tM = new T.Matrix4();

function ik(A, target, l1, l2, pole, B, C) {
  tA.copy(target).sub(A);
  let d = tA.length();
  const m = (l1 + l2) * 0.998;
  if (d < 1e-4) {
    tA.set(0, -1, 0);
    d = 1e-4;
  } else tA.divideScalar(d);
  d = clamp(d, Math.abs(l1 - l2) + 0.01, m);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
    h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  tB.copy(pole).addScaledVector(tA, -pole.dot(tA));
  if (tB.lengthSq() < 1e-6) tB.set(0, 0, 1);
  tB.normalize();
  B.copy(A).addScaledVector(tA, a).addScaledVector(tB, h);
  C.copy(A).addScaledVector(tA, d);
}
function span(mesh, A, B) {
  mesh.position.copy(A);
  tC.copy(B).sub(A).normalize();
  mesh.quaternion.setFromUnitVectors(UP, tC);
}
const mesh = (g, m, shadow = true) => {
  const o = new T.Mesh(g, m);
  o.castShadow = shadow;
  o.receiveShadow = true;
  return o;
};

// --- gestures: (c = character, t = seconds in, u = 0..1 progress, k = blend 0..1, P = pose, o = options)
const S = Math.sin,
  PI = Math.PI;
let LOW = 0,
  LOWZ = 0; // how far the shoulders are from where they are when standing
const set = (P, hand, x, y, z, k) => {
  P[hand].lerp(tD.set(x, y > 0.2 ? y + LOW : y, z + (y > 0.2 ? LOWZ : 0)), k);
};
const world = (c, P, hand, w, k) => {
  c.toLocal(w, tD);
  P[hand].lerp(tD, k);
};
export const G = {
  nod: [
    0.9,
    (c, t, u, k, P) => {
      P.head.x += 0.24 * S(t * 11) * k;
    },
  ],
  shake: [
    1.0,
    (c, t, u, k, P) => {
      P.head.y += 0.36 * S(t * 12) * k;
    },
  ],
  wave: [
    1.8,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -h.sw - h.al * 0.55 + 0.07 * S(t * 11), h.shY + h.al * 0.88, 0.12, k);
      P.torso.z += 0.05 * k;
      P.head.z += 0.07 * S(t * 5) * k;
    },
  ],
  point: [
    1.8,
    (c, t, u, k, P, o) => {
      const h = c.H;
      if (o.at) {
        c.toLocal(o.at, tA);
        tA.y = clamp(tA.y, h.shY - 0.1, h.shY + 0.5);
        tB.set(tA.x < 0 ? -h.sw : h.sw, h.shY, 0);
        tA.sub(tB)
          .normalize()
          .multiplyScalar((h.al + h.fl) * 0.96)
          .add(tB);
        P[tB.x < 0 ? 'R' : 'L'].lerp(tA.clone(), k);
      } else set(P, 'R', -h.sw * 0.9, h.shY + 0.02, (h.al + h.fl) * 0.95, k);
      P.torso.x += 0.04 * k;
    },
  ],
  think: [
    2.2,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -0.03, h.chinY - 0.02, h.chinZ + 0.03, k);
      set(P, 'L', -h.sw * 0.4, h.shY - h.al * 0.9, 0.17, k);
      P.head.z += 0.13 * k;
      P.head.x -= 0.05 * k;
    },
  ],
  shrug: [
    1.3,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -h.sw - 0.17, h.shY - 0.05, 0.16, k);
      set(P, 'L', h.sw + 0.17, h.shY - 0.05, 0.16, k);
      P.shr += 0.035 * k;
      P.head.z += 0.12 * k;
    },
  ],
  clap: [
    1.7,
    (c, t, u, k, P) => {
      const h = c.H,
        g = 0.035 + 0.06 * Math.abs(S(t * 13));
      set(P, 'R', -g, h.shY - 0.02, 0.24, k);
      set(P, 'L', g, h.shY - 0.02, 0.24, k);
      P.y += 0.012 * Math.abs(S(t * 13)) * k;
    },
  ],
  laugh: [
    1.8,
    (c, t, u, k, P) => {
      const h = c.H;
      P.torso.x += (-0.05 + 0.035 * S(t * 19)) * k;
      P.head.x += (-0.12 + 0.04 * S(t * 19)) * k;
      P.shr += 0.016 * (1 + S(t * 19)) * k;
      set(P, 'R', -0.07, h.shY - h.al * 0.95, 0.19, k * 0.9);
    },
  ],
  cheeks: [
    1.8,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -h.cheekX, h.chinY + 0.055, h.chinZ - 0.02, k);
      set(P, 'L', h.cheekX, h.chinY + 0.055, h.chinZ - 0.02, k);
      P.torso.x -= 0.05 * k;
    },
  ],
  heart: [
    1.9,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -0.02, h.shY - 0.07, 0.17, k);
      set(P, 'L', 0.045, h.shY - 0.1, 0.18, k);
      P.head.z += 0.09 * k;
      P.head.x += 0.05 * k;
    },
  ],
  hop: [
    0.75,
    (c, t, u, k, P) => {
      const h = c.H,
        a = Math.abs(S(u * PI * 2));
      P.y += 0.16 * a;
      P.sq += 0.5 * (1 - a) * k;
      set(P, 'R', -h.sw - 0.16, h.shY + 0.16 * a, 0.08, k);
      set(P, 'L', h.sw + 0.16, h.shY + 0.16 * a, 0.08, k);
    },
  ],
  cheer: [
    1.5,
    (c, t, u, k, P) => {
      const h = c.H,
        a = Math.abs(S(u * PI * 3));
      P.y += 0.12 * a;
      set(P, 'R', -h.sw - 0.06, h.shY + (h.al + h.fl) * 0.92, 0.05, k);
      set(P, 'L', h.sw + 0.06, h.shY + (h.al + h.fl) * 0.92, 0.05, k);
      P.head.x -= 0.16 * k;
    },
  ],
  dance: [
    3.0,
    (c, t, u, k, P) => {
      const h = c.H,
        b = S(t * 6.4),
        b2 = S(t * 12.8);
      P.x += 0.06 * b * k;
      P.torso.z += 0.14 * b * k;
      P.torso.y += 0.3 * b * k;
      P.y += 0.035 * Math.abs(b) * k;
      P.head.z -= 0.14 * b * k;
      set(P, 'R', -h.sw - 0.14, h.shY - 0.02 + 0.13 * b, 0.14, k);
      set(P, 'L', h.sw + 0.14, h.shY - 0.02 - 0.13 * b, 0.14, k);
      P.fl = Math.max(0, b2) * 0.07 * k;
      P.fr = Math.max(0, -b2) * 0.07 * k;
    },
  ],
  spin: [
    1.3,
    (c, t, u, k, P) => {
      const h = c.H;
      P.spin = smooth(0, 1, u) * PI * 2;
      P.y += 0.08 * S(u * PI);
      set(P, 'R', -h.sw - 0.24, h.shY - 0.03, 0, k);
      set(P, 'L', h.sw + 0.24, h.shY - 0.03, 0, k);
    },
  ],
  sing: [
    3.2,
    (c, t, u, k, P) => {
      const h = c.H;
      P.head.x -= 0.14 * k;
      P.head.z += 0.1 * S(t * 3) * k;
      P.torso.z += 0.05 * S(t * 3) * k;
      set(P, 'R', -h.sw - 0.16 - 0.05 * S(t * 3), h.shY + 0.06, 0.19, k);
      set(P, 'L', 0.02, h.shY - 0.08, 0.17, k);
    },
  ],
  crouch: [
    1.5,
    (c, t, u, k, P) => {
      const h = c.H;
      P.y -= h.ph * 0.46 * k;
      P.z -= 0.05 * k;
      P.torso.x += 0.5 * k;
      P.head.x -= 0.3 * k;
      set(P, 'R', -0.09, 0.07, h.ph * 0.5 + 0.12, k);
      set(P, 'L', 0.09, 0.08, h.ph * 0.5 + 0.12, k);
    },
  ],
  pick: [
    1.4,
    (c, t, u, k, P) => {
      const h = c.H;
      P.y -= h.ph * 0.4 * k;
      P.z -= 0.06 * k;
      P.torso.x += 0.62 * k;
      P.head.x -= 0.22 * k;
      set(P, 'R', -0.07, 0.08, h.ph * 0.55 + 0.14, k);
    },
  ],
  reach: [
    1.6,
    (c, t, u, k, P, o) => {
      if (o.at) {
        world(c, P, o.hand ?? 'R', o.at, k);
        if (o.both) {
          world(c, P, 'L', o.at2 ?? o.at, k);
        }
      }
      P.torso.x += (o.lean ?? 0.12) * k;
      P.tip += (o.tip ?? 0) * k;
    },
  ],
  hug: [
    2.4,
    (c, t, u, k, P, o) => {
      const w = o.with;
      if (w) {
        tA.copy(w.root.position);
        tA.y += o.hy ?? w.H.shY * 0.8;
        c.toLocal(tA, tB);
        const z = tB.z + 0.05,
          y = tB.y;
        set(P, 'R', -0.115, y, z, k);
        set(P, 'L', 0.115, y + 0.06, z, k);
      }
      P.torso.x += (o.lean ?? 0.16) * k;
      P.head.z += (o.side ?? 0.22) * k;
      P.head.x += 0.06 * k;
      P.torso.z += 0.03 * S(t * 2.4) * k;
    },
  ],
  pat: [
    1.9,
    (c, t, u, k, P, o) => {
      const w = o.with;
      if (w) {
        w.headTop(tA);
        tA.y += 0.015 + 0.025 * Math.abs(S(t * 7));
        world(c, P, 'R', tA, k);
      }
      P.torso.x += 0.05 * k;
      P.head.z += 0.08 * k;
    },
  ],
  mano: [
    2.3,
    (c, t, u, k, P, o) => {
      P.torso.x += 0.36 * k;
      P.head.x += 0.26 * k;
      P.y -= 0.02 * k;
      if (o.at) {
        world(c, P, 'R', o.at, k);
        world(c, P, 'L', o.at, k);
      }
    },
  ],
  wipe: [
    2.0,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -h.cheekX * 0.72, h.chinY + 0.125 + 0.008 * S(t * 9), h.chinZ + 0.02, k);
      P.head.x += 0.12 * k;
    },
  ],
  wobble: [
    1.5,
    (c, t, u, k, P) => {
      const h = c.H;
      P.torso.z += 0.22 * S(t * 7) * k;
      P.torso.x += 0.14 * S(t * 5 + 1) * k;
      P.x += 0.05 * S(t * 7) * k;
      set(P, 'R', -h.sw - 0.24, h.shY + 0.05 + 0.12 * S(t * 9), 0.05, k);
      set(P, 'L', h.sw + 0.24, h.shY + 0.05 - 0.12 * S(t * 9), 0.05, k);
    },
  ],
  knee: [
    2.0,
    (c, t, u, k, P) => {
      const h = c.H;
      P.torso.x += 0.42 * k;
      P.y -= 0.03 * k;
      set(P, 'L', h.hw + 0.03, h.ph * 0.52 + 0.015 * S(t * 8), 0.12, k);
      P.head.x -= 0.18 * k;
    },
  ],
  look: [
    1.6,
    (c, t, u, k, P) => {
      P.head.y += 0.75 * S(u * PI * 2) * k;
      P.torso.y += 0.15 * S(u * PI * 2) * k;
    },
  ],
  yay: [
    1.2,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -h.sw - 0.1, h.shY + 0.1, 0.16, k);
      P.y += 0.03 * Math.abs(S(u * PI * 2));
      P.head.x -= 0.08 * k;
    },
  ],
  talkL: [
    1.5,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'L', h.sw + 0.09, h.shY - h.al * 0.62 + 0.03 * S(t * 6), 0.23, k * 0.9);
    },
  ],
  talkR: [
    1.5,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -h.sw - 0.09, h.shY - h.al * 0.62 + 0.03 * S(t * 6), 0.23, k * 0.9);
    },
  ],
  talkB: [
    1.7,
    (c, t, u, k, P) => {
      const h = c.H,
        b = 0.02 * S(t * 6);
      set(P, 'R', -h.sw - 0.1, h.shY - h.al * 0.55 + b, 0.22, k * 0.9);
      set(P, 'L', h.sw + 0.1, h.shY - h.al * 0.55 + b, 0.22, k * 0.9);
    },
  ],
  shiver: [
    1.4,
    (c, t, u, k, P) => {
      const h = c.H;
      P.x += 0.006 * S(t * 52) * k;
      set(P, 'R', 0.07, h.shY - 0.11, 0.15, k);
      set(P, 'L', -0.07, h.shY - 0.13, 0.16, k);
      P.shr += 0.03 * k;
      P.torso.x += 0.1 * k;
    },
  ],
  bow: [
    1.4,
    (c, t, u, k, P) => {
      P.torso.x += 0.45 * k;
      P.head.x += 0.2 * k;
    },
  ],
  shh: [
    2.0,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -0.012, h.chinY + 0.055, h.chinZ + 0.035, k);
      P.head.x += 0.05 * k;
      P.torso.x += 0.06 * k;
    },
  ],
  open: [
    2.6,
    (c, t, u, k, P) => {
      const h = c.H,
        b = 0.006 * S(t * 5);
      set(P, 'R', -h.sw - 0.1, h.shY + 0.1 + b, 0.17, k);
      set(P, 'L', h.sw + 0.1, h.shY + 0.1 - b, 0.17, k);
    },
  ],
  cover: [
    2.4,
    (c, t, u, k, P) => {
      const h = c.H,
        kid = h.al + h.fl < h.hr * 1.6,
        x = h.hr * (kid ? 0.99 : 0.42),
        y = h.chinY + h.hr * (kid ? 0.72 : 1.72),
        z = kid ? 0.035 : -0.02;
      set(P, 'R', -x, y, z, k);
      set(P, 'L', x, y, z, k);
      P.torso.x += (kid ? 0.08 : 0.16) * k;
      P.head.x += (kid ? 0.1 : 0.18) * k;
    },
  ], // small arms reach the sides of the head
  cough: [
    1.7,
    (c, t, u, k, P) => {
      const h = c.H,
        j = Math.max(0, S(t * 9)) ** 2;
      set(P, 'R', -0.02, h.chinY + 0.04, h.chinZ + 0.03, k);
      P.torso.x += (0.16 + 0.12 * j) * k;
      P.head.x += 0.16 * j * k;
      P.shr += 0.02 * j * k;
    },
  ],
  tug: [
    2.0,
    (c, t, u, k, P) => {
      const h = c.H,
        a = S(t * 5.5);
      set(P, 'R', -0.1, h.shY + 0.22 + 0.1 * a, 0.16, k);
      set(P, 'L', 0.07, h.shY + 0.05 - 0.08 * a, 0.22, k);
      P.torso.x -= (0.12 + 0.07 * a) * k;
      P.head.x -= 0.26 * k;
      P.y -= 0.03 * k;
    },
  ],
  fly: [
    3.0,
    (c, t, u, k, P) => {
      const h = c.H,
        a = S(t * 3.1);
      set(P, 'R', -h.sw - 0.03, h.shY + (h.al + h.fl) * 0.78 + 0.03 * a, 0.12, k);
      set(P, 'L', 0.02, h.shY - 0.02 + 0.03 * a, 0.2, k);
      P.torso.x -= 0.08 * k;
      P.head.x -= 0.34 * k;
    },
  ],
  call: [
    3.0,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -h.hr * 1.08, h.chinY + h.hr * 0.62, 0.05, k);
      P.head.z -= 0.06 * k;
    },
  ],
  film: [
    3.0,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -0.05, h.chinY - 0.02, (h.al + h.fl) * 0.82, k);
      set(P, 'L', 0.05, h.chinY - 0.02, (h.al + h.fl) * 0.82, k);
    },
  ],
  throw: [
    0.9,
    (c, t, u, k, P) => {
      const h = c.H,
        a = smooth(0.25, 0.62, u);
      set(P, 'R', -h.sw - 0.05, h.shY + lerp(0.1, -0.16, a), lerp(-0.2, 0.26, a), k);
      P.torso.y += lerp(0.5, -0.4, a) * k;
      P.torso.x += lerp(-0.06, 0.22, a) * k;
    },
  ],
  stumble: [
    1.5,
    (c, t, u, k, P) => {
      const h = c.H;
      P.torso.z += 0.3 * S(t * 8) * k;
      P.torso.x += (0.26 + 0.12 * S(t * 6 + 1)) * k;
      P.x += 0.07 * S(t * 8) * k;
      set(P, 'R', -h.sw - 0.26, h.shY + 0.02 + 0.13 * S(t * 10), 0.12, k);
      set(P, 'L', h.sw + 0.26, h.shY + 0.02 - 0.13 * S(t * 10), 0.12, k);
    },
  ],
  pull: [
    1.4,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -0.05, h.shY - 0.1, 0.26, k);
      set(P, 'L', 0.06, h.shY - 0.08, 0.26, k);
      P.torso.x -= 0.16 * S(u * PI) * k;
    },
  ],
  knock: [
    1.2,
    (c, t, u, k, P) => {
      const h = c.H;
      set(P, 'R', -0.06, h.shY + 0.04, 0.22 + 0.05 * S(t * 16), k);
    },
  ],
  breathe: [
    4.6,
    (c, t, u, k, P) => {
      const h = c.H,
        a = 0.5 - 0.5 * Math.cos(t * 2.75);
      P.shr += 0.032 * a * k;
      P.torso.x -= 0.07 * a * k;
      P.head.x -= 0.06 * a * k;
      set(P, 'R', -0.05, h.shY - 0.09 + 0.03 * a, 0.16, k);
    },
  ],
  kick: [
    0.75,
    (c, t, u, k, P) => {
      const h = c.H,
        a = S(u * PI);
      P.fr = 0.17 * a;
      P.torso.x -= 0.12 * a;
      P.y += 0.02 * a;
      set(P, 'R', -h.sw - 0.2, h.shY - 0.06, -0.02, k);
      set(P, 'L', h.sw + 0.18, h.shY - 0.04, 0.1, k);
    },
  ],
  run0: [0.4, () => {}],
};

export class Human {
  constructor(o) {
    this.o = o;
    this.name = o.name;
    this.H = o.H;
    const h = o.H;
    const base = h.ph + h.tl + h.neck,
      st = S((h.stoop ?? 0) * 0.8);
    h.chinY ??= base + h.hr * 0.3;
    h.chinZ ??= h.hr * 0.86 + (h.tl + h.neck) * st;
    h.cheekX ??= h.hr * 0.66;
    this.tall = base + h.hr * 1.9;
    this.root = new T.Group();
    this.pelvis = new T.Group();
    this.spine = new T.Group();
    this.neck = new T.Group();
    this.head = new T.Group();
    this.root.add(this.pelvis);
    this.pelvis.add(this.spine);
    this.spine.add(this.neck);
    this.neck.add(this.head);
    this.head.position.y = h.neck + h.hr * 0.86;
    this.neck.position.y = h.tl;
    this.yaw = 0;
    this.yawT = 0;
    this.pos = this.root.position;
    this.walkW = 0;
    this.phase = 0;
    this.speed = 0;
    this.path = null;
    this.look = null;
    this.lookY = 0;
    this.lookX = 0;
    this.acts = [];
    this.holdR = null;
    this.holdL = null;
    this.limp = 0;
    this.stoop = h.stoop ?? 0;
    this.t = Math.random() * 9;
    this.pose = null;
    this.po = {};
    this.seat = 0;
    this.lowK = { sit: 0, crawl: 0, duck: 0 };
    this.snap = false;
    this.hy = 0;
    this.mats = {};
    this.sway = V();
    this.swV = V();
    this.lastP = V();
    this.lean = 0;
    this.tired = 0;
    this.shadowK = 1;
    this.P = { R: V(), L: V(), torso: V(), head: V(), x: 0, y: 0, z: 0, shr: 0, fl: 0, fr: 0, spin: 0, sq: 0, tip: 0 };
    // head
    this.fu = faceUniforms(o.face);
    this.face = new Face(this.fu, o.face);
    const skin = (this.skin = toon({ color: o.skin, rim: 0.9 }));
    const hm = toon({ color: o.skin, rim: 0.9, hook: { key: 'face', uniforms: this.fu, ...FACE_GLSL } });
    this.headMesh = mesh(headGeo(h.hr, o.head), hm);
    this.head.add(this.headMesh);
    const bits = [],
      limbM = o.limb ? this.cloth(o.limb) : skin,
      palm = o.glove ? this.cloth(o.glove) : skin;
    if (!o.head.can) {
      const nose = new T.SphereGeometry(h.hr * (o.nose ?? 0.1), 14, 12);
      nose.scale(1.15, 0.86, 1);
      headPoint(V(0, S(-0.12), Math.cos(-0.12)), o.head, tA);
      nose.translate(tA.x * h.hr, tA.y * h.hr, tA.z * h.hr * 1.01);
      bits.push(nose);
      for (const s of [-1, 1]) {
        const e = new T.SphereGeometry(h.hr * 0.185, 14, 12);
        e.scale(0.55, 1, 0.8);
        headPoint(V(s * 0.995, -0.06, -0.06).normalize(), o.head, tA);
        e.rotateY(-s * 0.35);
        e.translate(tA.x * h.hr * 1.02, tA.y * h.hr, tA.z * h.hr);
        bits.push(e);
      }
      this.head.add(mesh(mergeGeometries(bits), skin));
      const nk = limb(h.hr * 0.3, h.hr * 0.28, h.neck + h.hr * 0.3);
      nk.translate(0, -0.02, 0);
      this.neck.add(mesh(nk, skin));
    }
    // limbs
    const arm = (s) => {
      const g = { up: new T.Group(), lo: new T.Group(), hand: new T.Group(), B: V(), C: V(), A: V() };
      g.up.add(mesh(limb(h.ar, h.ar * 0.88, h.al), o.sleeve === 'long' ? this.cloth(o.top) : limbM));
      if (o.sleeve === 'short') {
        const sl = limb(h.ar * 1.42, h.ar * 1.55, h.al * 0.52);
        g.up.add(mesh(sl, this.cloth(o.top)));
      }
      g.lo.add(mesh(limb(h.ar * 0.88, h.ar * 0.76, h.fl), o.sleeve === 'long' ? this.cloth(o.top) : limbM));
      if (o.sleeve === 'long') {
        const cf = limb(h.ar * 0.98, h.ar * 0.98, 0.012);
        cf.translate(0, h.fl * 0.86, 0);
        g.lo.add(mesh(cf, this.cloth(o.cuff ?? o.top)));
      }
      const hd = new T.SphereGeometry(h.hd, 14, 12);
      hd.scale(0.86, 1.08, 0.72);
      const th = limb(h.hd * 0.34, h.hd * 0.3, h.hd * 0.5);
      th.rotateZ(-s * 0.7);
      th.translate(-s * h.hd * 0.55, h.hd * 0.1, h.hd * 0.25);
      g.palm = mesh(mergeGeometries([hd, th]), palm);
      g.palm0 = palm;
      g.hand.add(g.palm);
      this.root.add(g.up, g.lo, g.hand);
      return g;
    };
    this.aR = arm(-1);
    this.aL = arm(1);
    const leg = (s) => {
      const g = {
        up: new T.Group(),
        lo: new T.Group(),
        foot: new T.Group(),
        A: V(),
        B: V(),
        C: V(),
        T: V(s * h.hw, 0, 0),
      };
      g.up.add(mesh(limb(h.lr, h.lr * 0.86, h.ul), o.legs === 'long' ? this.cloth(o.bottom) : limbM));
      if (o.legs === 'short') g.up.add(mesh(limb(h.lr * 1.42, h.lr * 1.52, h.ul * 0.72), this.cloth(o.bottom)));
      g.lo.add(mesh(limb(h.lr * 0.86, h.lr * 0.66, h.ll), o.legs === 'long' ? this.cloth(o.bottom) : limbM));
      if (o.sock) {
        const K = o.sockK ?? 0.8,
          sk = limb(h.lr * K, h.lr * K * 0.96, h.ll * (o.sockL ?? 0.36));
        sk.translate(0, h.ll * (0.98 - (o.sockL ?? 0.36)), 0);
        g.lo.add(mesh(sk, this.cloth(o.sock)));
      }
      g.foot.add(o.shoe(s, this));
      this.root.add(g.up, g.lo, g.foot);
      return g;
    };
    this.lR = leg(-1);
    this.lL = leg(1);
    this.sockR = new T.Group();
    this.sockL = new T.Group();
    this.root.add(this.sockR, this.sockL);
    o.dress?.(this);
    // round contact shadow
    const bs = (this.blob = new T.Mesh(new T.PlaneGeometry(h.sw * 5.4, h.sw * 4.6).rotateX(-PI / 2), blobMat()));
    bs.position.y = 0.012;
    bs.renderOrder = 1;
    this.root.add(bs);
  }
  cloth(c) {
    return (this.mats[c] ??= toon({ color: c, rim: 0.8 }));
  }
  toLocal(w, out) {
    out.copy(w).sub(this.root.position);
    const a = -this.root.rotation.y,
      x = out.x * Math.cos(a) + out.z * Math.sin(a),
      z = -out.x * Math.sin(a) + out.z * Math.cos(a);
    return out.set(x, out.y - 0, z);
  }
  toWorld(l, out) {
    const a = this.root.rotation.y;
    out.set(l.x * Math.cos(a) + l.z * Math.sin(a), l.y, -l.x * Math.sin(a) + l.z * Math.cos(a));
    return out.add(this.root.position);
  }
  headPos(out = V()) {
    this.head.updateWorldMatrix(true, false);
    return out.setFromMatrixPosition(this.head.matrixWorld);
  }
  headTop(out = V()) {
    this.headPos(out);
    out.y += this.H.hr * 1.12;
    return out;
  }
  handPos(s, out = V()) {
    return this.toWorld((s === 'R' ? this.aR : this.aL).C, out);
  }
  place(x, z, yaw, y = 0) {
    this.roll = 0;
    this.turned = null;
    this.root.rotation.set(0, this.yaw, 0);
    this.root.position.set(x, y, z);
    if (yaw != null) {
      this.yaw = this.yawT = yaw;
      this.root.rotation.y = yaw;
    }
    this.path = null;
    this.speed = 0;
    this.walkW = 0;
    this.acts.length = 0;
    this.pose = null;
    this.snap = true;
    this.lastP.copy(this.root.position);
    this.sway.set(0, 0, 0);
    this.swV.set(0, 0, 0);
  }
  face2(p) {
    const t = p.root ? p.root.position : p;
    this.yawT = Math.atan2(t.x - this.pos.x, t.z - this.pos.z);
  }
  lookAt(p) {
    this.look = p;
  }
  low(name, o = {}, now = false) {
    this.pose = name;
    this.po = o;
    if (name === 'sit') this.seat = o.h ?? 0;
    if (now) this.snap = true;
    return this;
  } // sit, crawl, duck or null to stand
  act(name, o = {}) {
    const g = G[name];
    if (!g) return 0;
    const d = o.dur ?? g[0];
    this.acts.push({ f: g[1], t: 0, d, o, name, hold: !!o.hold });
    if (name === 'laugh') this.face.laugh = d * 0.8;
    return d;
  }
  release(name) {
    for (const a of this.acts)
      if (a.hold && (!name || a.name === name)) {
        a.hold = false;
        a.d = a.t + 0.35;
      }
  }
  go(x, z, speed) {
    this.path = { x, z };
    this.vmax = speed ?? this.H.speed;
  }
  get moving() {
    return !!this.path;
  }

  update(dt) {
    const h = this.H,
      P = this.P;
    this.t += dt;
    const t = this.t;
    if (this.turned) {
      this.pos.sub(this.turned);
      this.turned = null;
    }
    if (this.rolled) {
      this.root.rotation.set(0, this.yaw, 0);
      this.rolled = false;
    }
    if (!this.roll) this.rollC = null;
    // travel
    if (this.path) {
      const dx = this.path.x - this.pos.x,
        dz = this.path.z - this.pos.z,
        d = Math.hypot(dx, dz),
        v = Math.min(this.vmax, Math.max(0.12, d * 3.2));
      this.speed = damp(this.speed, v, 7, dt);
      const s = this.speed * dt;
      if (d <= Math.max(s, 0.012)) {
        this.pos.x = this.path.x;
        this.pos.z = this.path.z;
        this.path = null;
      } else {
        const mx = dx / d,
          mz = dz / d;
        this.pos.x += mx * s;
        this.pos.z += mz * s;
        if (d > 0.06) this.yawT = Math.atan2(mx, mz);
        this.phase += s / h.step;
        // step around anyone who stands in the way, but not at the very end: the last steps are the director's
        const w = smooth(0.22, 0.75, d);
        if (w > 0 && !/^(hh|arm)$/.test(this.holdL?.tag ?? this.holdR?.tag ?? ''))
          for (const o of this.mates ?? []) {
            if (o === this || !o.H || !o.root.visible || Math.abs(o.pos.y - this.pos.y) > 0.5) continue;
            const rx = this.pos.x - o.pos.x,
              rz = this.pos.z - o.pos.z,
              al = rx * mx + rz * mz,
              need = (h.hr + o.H.hr) * 0.98;
            if (al > 0.12 || al < -(need + 0.55)) continue;
            const l = rx * mz - rz * mx;
            if (Math.abs(l) >= need) continue;
            const k = (need - Math.abs(l)) * (l < 0 ? -1 : 1) * (1 - Math.exp(-(1.6 + this.speed * 2.2) * dt)) * w;
            this.pos.x += mz * k;
            this.pos.z -= mx * k;
          }
      }
    } else this.speed = damp(this.speed, 0, 12, dt);
    this.walkW = damp(this.walkW, this.path ? 1 : 0, this.path ? 9 : 8, dt);
    let dy = this.yawT - this.yaw;
    dy = Math.atan2(S(dy), Math.cos(dy));
    this.yaw += dy * (1 - Math.exp(-7.5 * dt));
    this.yaw = Math.atan2(S(this.yaw), Math.cos(this.yaw));
    const turning = Math.min(1, Math.abs(dy) * 1.6);
    if (!this.path && turning > 0.12) this.phase += dt * 2.2;
    const W = Math.max(this.walkW, !this.path ? smooth(0.12, 0.5, turning) * 0.55 : 0),
      run = clamp((this.speed - h.speed * 1.25) / (h.speed * 1.2));
    // base pose
    const br = S(t * 1.55 + (h.off ?? 0)),
      sw = S(t * 0.62 + (h.off ?? 0) * 2),
      ph = this.phase * PI,
      limp = this.limp * W * Math.max(0, S(ph));
    P.x = 0.01 * sw * (1 - W) + (h.waddle ?? 0.012) * S(ph) * W;
    P.y = -0.004 * (1 + br) - 0.014 * W + (0.022 + 0.03 * run) * Math.abs(S(ph)) * W - 0.034 * limp;
    P.z = 0;
    P.spin = 0;
    P.sq = 0;
    P.fl = P.fr = 0;
    P.tip = 0;
    P.shr = 0.005 * br;
    P.torso.set(
      this.stoop + 0.012 * br + 0.05 * W + 0.24 * run + 0.1 * this.tired + 0.1 * limp,
      -0.1 * S(ph) * W * (1 + run),
      0.018 * sw * (1 - W) + 0.03 * S(ph) * W + 0.05 * limp,
    );
    P.head.set(
      -this.stoop * 0.78 - 0.03 * W - 0.17 * run + 0.01 * S(t * 1.1) + 0.06 * this.tired,
      0.07 * S(ph) * W,
      -0.016 * sw - 0.02 * S(ph) * W,
    );
    // look toward a point with the head, then the eyes
    let gx = 0,
      gy = 0,
      ly = 0,
      lx = 0;
    if (this.look) {
      const w = this.look.headPos
        ? this.look.headPos(tA)
        : this.look.isVector3
          ? tA.copy(this.look)
          : tA.copy(this.look.position);
      const hp = this.headPos(tB);
      tC.copy(w).sub(hp);
      let a = Math.atan2(tC.x, tC.z) - this.yaw;
      a = Math.atan2(S(a), Math.cos(a));
      const e = Math.atan2(tC.y, Math.hypot(tC.x, tC.z));
      let ca = Math.atan2(U.cam.value.x - this.pos.x, U.cam.value.z - this.pos.z) - this.yaw;
      ca = Math.atan2(S(ca), Math.cos(ca));
      const b = Math.abs(ca) < 1.45 ? clamp(a, ca - 1.0, ca + 1.0) : a; // actors keep their faces toward the audience; the eyes do the rest
      ly = clamp(b, -1.05, 1.05) * 0.86;
      lx = clamp(-e, -0.55, 0.55) * 0.8;
      gx = clamp((a - this.lookY) * 1.5, -1, 1);
      gy = clamp((e + this.lookX) * 1.6, -1, 1);
      if (Math.abs(a) > 1.7) {
        ly *= 0.5;
        gx *= 0.5;
      }
    }
    this.lookY = damp(this.lookY, ly, 5.5, dt);
    this.lookX = damp(this.lookX, lx, 5.5, dt);
    this.face.gaze(gx, gy);
    P.head.y += this.lookY * 0.82;
    P.torso.y += this.lookY * 0.18;
    P.head.x += this.lookX;
    if (this.face.talk) {
      const f = this.face.vo;
      P.head.x += -0.045 * f + 0.02 * S(t * 5.1);
      P.head.z += 0.03 * S(t * 3.3);
      P.y += 0.003 * f;
    }
    const armLen = h.al + h.fl,
      aw = S(ph) * W * (0.11 + 0.1 * run) * armLen * 2.6;
    P.R.set(
      -h.sw - h.ar * 1.0 - 0.018,
      h.shY - armLen * (0.955 - 0.3 * run) + 0.004 * br,
      0.035 + 0.03 * W + aw + 0.12 * run,
    );
    P.L.set(h.sw + h.ar * 1.0 + 0.018, P.R.y, 0.035 + 0.03 * W - aw + 0.1 * run);
    const hold = (H, s) => {
      if (!H) return;
      const k = (H.k = damp(H.k ?? 0, 1, 9, dt));
      if (H.world) {
        H.world(tA);
        this.toLocal(tA, tD);
        P[s].lerp(tD, k);
      } else {
        tD.set(H.x, H.y + (H.sway ?? 0) * Math.abs(S(ph)) * W, H.z);
        P[s].lerp(tD, k);
      }
      if (H.shr) P.shr -= H.shr * k * (s === 'R' ? 1 : 1) * 0.5;
      if (H.tilt) P.torso.z += H.tilt * k;
    };
    const q = this.lowK;
    for (const n in q) {
      const to = this.pose === n ? 1 : 0;
      q[n] = this.snap ? to : damp(q[n], to, 6.5, dt);
      if (q[n] < 0.001) q[n] = 0;
    }
    this.snap = false;
    LOW = LOWZ = 0;
    if (q.sit) {
      const k = q.sit,
        y = this.seat + h.lr * 1.15 - h.ph,
        hy = this.seat + h.lr * 2.6;
      P.y = lerp(P.y, y + 0.003 * br, k);
      P.torso.x = lerp(P.torso.x, 0.05 + this.stoop * 0.6 + 0.012 * br, k);
      const hz = h.ul * 0.62;
      P.R.lerp(tD.set(-h.hw * 1.5, hy, hz), k);
      P.L.lerp(tD.set(h.hw * 1.5, hy, hz), k);
      LOW += y * k;
    }
    if (q.crawl && this.po.flat) {
      const k = q.crawl;
      P.y = lerp(P.y, h.lr * 1.9 - h.ph, k);
      P.torso.x = lerp(P.torso.x, 1.46, k);
      P.head.x = lerp(P.head.x, -0.86 + this.lookX * 0.3, k);
      P.R.lerp(tD.set(-h.sw * 0.9, 0.05, h.tl * 1.25 + h.hr * 0.7), k);
      P.L.lerp(tD.set(h.sw * 0.9, 0.05, h.tl * 1.25 + h.hr * 0.7), k);
      LOW += (h.lr * 1.9 - h.ph - h.tl) * k;
      LOWZ += h.tl * k;
    } else if (q.crawl) {
      const k = q.crawl,
        y = h.ul * 0.98 - h.ph,
        sh = 0.06 * S(ph) * W;
      P.y = lerp(P.y, y + 0.012 * Math.abs(S(ph)) * W, k);
      P.torso.x = lerp(P.torso.x, 1.26, k);
      P.torso.y = lerp(P.torso.y, 0.1 * S(ph) * W, k);
      P.torso.z = lerp(P.torso.z, 0.05 * S(ph) * W, k);
      P.head.x = lerp(P.head.x, -1.02 + this.lookX * 0.4, k);
      const hz = h.tl * 0.9;
      P.R.lerp(tD.set(-h.sw * 1.05, 0.045 + 0.03 * Math.max(0, S(ph)) * W, hz + sh), k);
      P.L.lerp(tD.set(h.sw * 1.05, 0.045 + 0.03 * Math.max(0, -S(ph)) * W, hz - sh), k);
      LOW += (y - h.tl * 0.55) * k;
      LOWZ += h.tl * 0.85 * k;
    }
    if (q.duck) {
      const o = this.po,
        k = q.duck,
        y = h.ul * (o.deep ? 0.66 : 0.92) - h.ph;
      P.y = lerp(P.y, y, k);
      P.torso.x = lerp(P.torso.x, (o.deep ? 1.2 : 0.92) + 0.02 * br, k);
      P.head.x = lerp(P.head.x, o.deep ? -0.66 + this.lookX * 0.3 : 0.2, k);
      this.toLocal(this.headPos(tC), tB);
      const kid = h.al + h.fl < h.hr * 1.6,
        hy = tB.y + h.hr * (kid ? 0.42 : 0.96),
        hz = tB.z - h.hr * (kid ? 0.1 : 0.52),
        hx = h.hr * (kid ? 0.93 : 0.34);
      P.R.lerp(tD.set(-hx, hy, hz), k);
      if (o.grip === 'R') {
        P.L.lerp(tD.set(hx, hy, hz), k);
        P.R.lerp(tD.set(-h.sw - 0.13, 0.22, h.tl * 1.15), k);
      } else if (o.grip) P.L.lerp(tD.set(h.sw + 0.13, 0.22, h.tl * 1.15), k);
      else P.L.lerp(tD.set(hx, hy, hz), k);
      LOW += (y - h.tl * 0.35) * k;
      LOWZ += h.tl * 0.55 * k;
    }
    hold(this.holdR, 'R');
    hold(this.holdL, 'L');
    // gestures
    for (let i = this.acts.length - 1; i >= 0; i--) {
      const a = this.acts[i];
      a.t += dt;
      if (a.t >= a.d && !a.hold) {
        this.acts.splice(i, 1);
        continue;
      }
      const e = 0.22,
        k = a.hold ? smooth(0, e * 1.4, a.t) : smooth(0, e, a.t) * smooth(0, a.o.out ?? 0.28, a.d - a.t);
      a.f(this, a.t, clamp(a.t / a.d), k, P, a.o);
    }
    // body
    this.root.rotation.y = this.yaw + P.spin;
    this.blob.visible = !this.roll;
    if (this.roll) {
      // turned around the line from the feet to the middle of the head, so that neither sinks into the floor
      const c = (this.rollC ??= this.toLocal(this.headPos(tC), V())),
        a = V(0, c.y - 0.05, c.z + (h.ul + h.ll) * 0.9).normalize();
      tQ.setFromAxisAngle(a, this.roll);
      const o = c.clone().sub(c.clone().applyQuaternion(tQ)),
        y = this.yaw;
      this.root.quaternion.setFromAxisAngle(UP, y).multiply(tQ);
      this.pos.add((this.turned = o.applyAxisAngle(UP, y)));
      this.rolled = true;
    }
    const yb = h.ph + P.y - P.sq * 0.05 + P.tip;
    this.pelvis.position.set(P.x, yb, P.z);
    this.pelvis.rotation.set(P.torso.x * 0.22, P.torso.y * 0.3 - 0.08 * S(ph) * W, P.torso.z * 0.5);
    this.spine.rotation.set(P.torso.x * 0.78, P.torso.y * 0.7, P.torso.z * 0.5);
    this.neck.rotation.set(P.head.x * 0.35, P.head.y * 0.35, P.head.z * 0.35);
    this.head.rotation.set(P.head.x * 0.65, P.head.y * 0.65, P.head.z * 0.65);
    this.pelvis.updateMatrix();
    this.spine.updateMatrix();
    tM.multiplyMatrices(this.pelvis.matrix, this.spine.matrix);
    // arms
    for (const [g, s, k] of [
      [this.aR, -1, 'R'],
      [this.aL, 1, 'L'],
    ]) {
      g.A.set(s * h.sw, h.shY - h.ph + P.shr, 0).applyMatrix4(tM);
      const tgt = P[k];
      tA.set(s * 0.55, -0.35, -0.75);
      if (tgt.y > h.shY) tA.set(s * 1, -0.4, -0.2);
      const pole = tQ && tA.clone();
      ik(g.A, tgt, h.al, h.fl, pole, g.B, g.C);
      span(g.up, g.A, g.B);
      span(g.lo, g.B, g.C);
      g.hand.position.copy(g.C);
      g.hand.quaternion.copy(g.lo.quaternion);
      const sk = k === 'R' ? this.sockR : this.sockL;
      sk.position.copy(g.C);
    }
    // legs: a planted foot slides back as the body passes over it, then swings through
    const stp = h.step * (1 + 0.5 * run) * W;
    for (const [g, s, off, lift] of [
      [this.lR, -1, 0, P.fr],
      [this.lL, 1, 1, P.fl],
    ]) {
      const c = (((this.phase + off) % 2) + 2) % 2;
      let z, y, pit;
      if (c < 1) {
        z = stp * (0.5 - c);
        pit = smooth(0.72, 1, c) * 0.55 * W;
        y = smooth(0.72, 1, c) * 0.03 * W;
      } else {
        const u = c - 1;
        z = stp * (-0.5 + smooth(0, 1, u));
        y = (h.lift + 0.06 * run) * S(u * PI) * W;
        pit = (0.45 * (1 - u) - 0.28 * smooth(0.6, 1, u)) * W;
      }
      g.T.set(s * h.hw + P.x * 0.2, h.ank + y + lift + Math.max(0, P.y - 0.03) * 0.95 + P.tip * 0.9, z + h.fz);
      if (P.y > 0.03) pit += 0.35;
      pit += P.tip > 0.01 ? 0.5 : 0;
      tP.set(s * 0.12, 0, 1);
      if (q.sit) {
        const k = q.sit,
          fl = this.seat < 0.14,
          cr = fl && (this.po.legs ?? 'cross') === 'cross';
        if (cr) tD.set(-s * 0.035, h.ank * 0.85, h.ul * 0.8 + (s > 0 ? 0.05 : 0));
        else if (fl) tD.set(s * h.hw * 1.1, h.ank, (h.ul + h.ll) * 0.66);
        else tD.set(s * h.hw * 1.25, Math.max(h.ank, this.seat - h.ll * 0.92), h.ul * 0.96);
        g.T.lerp(tD, k);
        tP.lerp(cr ? tD.set(s, 0.55, 0.35) : fl ? tD.set(s * 0.25, 1, 0.25) : tD.set(s * 0.2, 0.35, 1), k);
        pit *= 1 - k;
      }
      if (q.crawl) {
        const k = q.crawl,
          sg = s < 0 ? -1 : 1,
          fl = this.po.flat;
        g.T.lerp(tD.set(s * h.hw * 1.15, 0.045, fl ? -(h.ul + h.ll) * 0.96 : -h.ll * 0.94 + 0.06 * S(ph) * W * sg), k);
        tP.lerp(tD.set(0, -0.5, 1), k);
        pit = lerp(pit, 1.35, k);
      }
      if (q.duck) {
        const k = q.duck;
        g.T.lerp(tD.set(s * h.hw * 1.35, 0.045, -h.ll * 0.62), k);
        tP.lerp(tD.set(s * 0.1, -0.35, 1), k);
        pit = lerp(pit, 1.15, k);
      }
      g.A.set(s * h.hw * 0.86, -0.01, 0).applyMatrix4(this.pelvis.matrix);
      ik(g.A, g.T, h.ul, h.ll, tP, g.B, g.C);
      span(g.up, g.A, g.B);
      span(g.lo, g.B, g.C);
      g.foot.position.copy(g.C);
      g.foot.rotation.set(pit, s * (h.toe ?? 0.16), 0, 'YXZ');
    }
    // loose things trail behind
    tA.copy(this.root.position).sub(this.lastP).divideScalar(Math.max(dt, 1e-3));
    this.lastP.copy(this.root.position);
    const ca = Math.cos(-this.yaw),
      sa = S(-this.yaw),
      vx = tA.x * ca + tA.z * sa,
      vz = -tA.x * sa + tA.z * ca;
    const spring = (k, tg) => {
      const a = (tg - this.sway[k]) * 90 - this.swV[k] * 9;
      this.swV[k] += a * dt;
      this.sway[k] = clamp(this.sway[k] + this.swV[k] * dt, -0.9, 0.9);
    };
    spring('z', -vz * 0.16 - P.head.x * 0.35);
    spring('x', -vx * 0.16 - P.head.z * 0.5 - 0.1 * S(ph) * W - this.P.torso.z * 0.3);
    spring('y', clamp((P.y - (this.py ?? P.y)) / Math.max(dt, 1e-3), -2, 2) * 0.12);
    this.py = P.y;
    this.o.loose?.(this, dt);
    this.blob.material.opacity = 0.42 * (1 - clamp(P.y * 2.4));
    this.blob.scale.setScalar(1 - clamp(P.y, 0, 0.3));
    this.face.update(dt);
  }
}

let _bm;
function blobMat() {
  if (!_bm) {
    const n = 64,
      a = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const d = Math.hypot(x - 31.5, y - 31.5) / 32,
          i = (y * n + x) * 4;
        a[i] = 30;
        a[i + 1] = 18;
        a[i + 2] = 48;
        a[i + 3] = 255 * (1 - smooth(0.1, 1, d)) ** 1.4;
      }
    _bm = new T.DataTexture(a, n, n);
    _bm.magFilter = _bm.minFilter = T.LinearFilter;
    _bm.colorSpace = T.SRGBColorSpace;
    _bm.needsUpdate = true;
  }
  return new T.MeshBasicMaterial({ map: _bm, transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false });
}
export { V, mesh, blobMat };
