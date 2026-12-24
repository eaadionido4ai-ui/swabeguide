// The camera operator: named shots that keep the actors framed above the controls.
import * as T from 'three';
import { clamp, lerp, damp, smooth } from './mat.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  S = Math.sin,
  C = Math.cos,
  PI = Math.PI;
const A = V(),
  B = V(),
  norm = (a) => Math.atan2(S(a), C(a));
const front = (a, m = 0.72) => clamp(norm(a.yawT ?? 0), -m, m); // the side the audience sits on
const head = (a, o) => (a.headPos ? a.headPos(o) : a.getWorldPosition(o));
const out = (p, t, y, e, d) => p.set(t.x + S(y) * d, t.y + e * d, t.z + C(y) * d);

export const Shot = {
  // head and shoulders. abs is a world angle, ang an angle from where the actor faces
  cu(a, o = {}) {
    const y = o.abs ?? front(a) * 0.75 + (o.ang ?? 0),
      k = a.H ? a.H.hr / 0.232 : 0.6;
    return {
      name: 'cu',
      of: a,
      w: (o.w ?? 0.86) * k,
      h: (o.h ?? 0.72) * k,
      fov: o.fov ?? 28,
      push: o.push ?? 0.05,
      fn: (p, t, d) => {
        head(a, t);
        t.y += (o.dy ?? -0.055) * k;
        t.x += C(y) * (o.side ?? 0);
        t.z -= S(y) * (o.side ?? 0);
        out(p, t, y, o.up ?? 0.02, d);
      },
    };
  },
  full(a, o = {}) {
    const y = o.abs ?? front(a) * 0.6 + (o.ang ?? 0);
    return {
      name: 'full',
      of: a,
      w: o.w ?? 1.2,
      h: o.h ?? (a.tall ?? 1) * 1.28,
      fov: o.fov ?? 32,
      push: o.push ?? 0.04,
      fn: (p, t, d) => {
        t.copy(a.root.position);
        t.y += o.y ?? (a.tall ?? 1) * 0.52;
        t.x += o.dx ?? 0;
        out(p, t, y, o.up ?? 0.04, d);
      },
    };
  },
  // any number of people; ang is a world angle, 0 = from the road
  all(l, o = {}) {
    const y = o.ang ?? 0,
      rx = C(y),
      rz = -S(y);
    const ext = () => {
      let a = 1e9,
        b = -1e9;
      for (const c of l) {
        const p = c.root ? c.root.position : c.position,
          u = p.x * rx + p.z * rz;
        a = Math.min(a, u);
        b = Math.max(b, u);
      }
      return [a, b];
    };
    return {
      name: 'all',
      w: null,
      need: () => {
        const [a, b] = ext();
        return Math.min(o.max ?? 2.7, b - a + (o.pad ?? 0.74));
      },
      h: o.h ?? 1.5,
      fov: o.fov ?? 31,
      push: o.push ?? 0.04,
      fn: (p, t, d) => {
        t.set(0, 0, 0);
        let top = 0;
        for (const c of l) {
          const q = c.root ? c.root.position : c.position;
          t.add(q);
          top = Math.max(top, q.y + (c.tall ?? 0.5));
        }
        t.multiplyScalar(1 / l.length);
        const [a, b] = ext(),
          u = t.x * rx + t.z * rz,
          m = (a + b) / 2 - u;
        t.x += rx * (m + (o.dx ?? 0));
        t.z += rz * (m + (o.dx ?? 0));
        t.y = o.y ?? top * 0.56;
        out(p, t, y, o.up ?? 0.03, d);
      },
    };
  },
  // over one person's shoulder toward another
  ots(a, over, o = {}) {
    const sd = o.side ?? 1;
    return {
      name: 'ots',
      of: a,
      w: 0,
      h: 0,
      fov: o.fov ?? 33,
      push: 0,
      fn: (p, t) => {
        head(a, t);
        head(over, A);
        t.y -= 0.05;
        B.copy(A).sub(t);
        B.y = 0;
        B.normalize();
        p.copy(A).addScaledVector(B, o.back ?? 0.62);
        p.x += -B.z * sd * (o.off ?? 0.34);
        p.z += B.x * sd * (o.off ?? 0.34);
        p.y = Math.max(A.y + (o.up ?? 0.1), 0.4);
      },
    };
  },
  thing(obj, o = {}) {
    return {
      name: 'thing',
      w: o.w ?? 0.8,
      h: o.h ?? 0.8,
      fov: o.fov ?? 30,
      push: o.push ?? 0.05,
      fn: (p, t, d) => {
        obj.getWorldPosition(t);
        t.y += o.dy ?? 0;
        t.x += o.dx ?? 0;
        out(p, t, o.ang ?? 0, o.up ?? 0.1, d);
      },
    };
  },
  free(p0, t0, fov = 34, o = {}) {
    return {
      name: 'free',
      w: 0,
      h: 0,
      fov,
      push: 0,
      fn: (p, t, d, cam) => {
        const k = o.to ? smooth(0, 1, clamp(cam.t / (o.sec ?? 6))) : 0;
        p.set(...p0);
        t.set(...t0);
        if (o.to) {
          p.lerp(A.set(...o.to[0]), k);
          t.lerp(B.set(...o.to[1]), k);
        }
      },
    };
  },
  wide(x, z, o = {}) {
    const y = o.ang ?? 0;
    return {
      name: 'wide',
      w: o.w ?? 3,
      h: o.h ?? 2.2,
      fov: o.fov ?? 34,
      push: o.push ?? 0.05,
      fn: (p, t, d) => {
        t.set(x, o.y ?? 0.95, z);
        out(p, t, y, o.up ?? 0.05, d);
      },
    };
  },
};

export class Cam {
  constructor(c) {
    this.c = c;
    this.p = V(0, 1, 6);
    this.t3 = V(0, 1, 0);
    this.gp = V();
    this.gt = V();
    this.lt = V();
    this.fov = 34;
    this.f = 34;
    this.t = 0;
    this.goal = null;
    this.ez = null;
    this.top = 0.08;
    this.bot = 0.14;
    this.topT = 0.08;
    this.botT = 0.14;
    this.rt = 0;
    this.rtT = 0;
    this.first = true;
    this.shk = 0;
    this.rum = 0;
    this.calm = false;
    this.W = 1;
    this.H = 1;
    this.n = 0;
    this.floor = 0.22;
  }
  size(w, h) {
    this.W = w;
    this.H = h;
    this.c.aspect = w / h;
    this.first = true;
  }
  safe(top, bot, right = 0) {
    this.topT = top;
    this.botT = bot;
    this.rtT = right;
  }
  snap() {
    this.top = this.topT;
    this.bot = this.botT;
    this.rt = this.rtT;
  }
  aim(goal, sec = 0) {
    if (!goal) return;
    this.ez = sec > 0 && this.goal ? { p: this.p.clone(), t: this.t3.clone(), f: this.f, k: 0, d: sec } : null;
    this.goal = goal;
    this.t = 0;
    this.first = true;
  }
  shake(k) {
    if (!this.calm) this.shk = Math.max(this.shk, k);
  }
  update(dt) {
    this.t += dt;
    this.n += dt;
    this.top = damp(this.top, this.topT, 5, dt);
    this.bot = damp(this.bot, this.botT, 5, dt);
    this.rt = damp(this.rt, this.rtT, 5, dt);
    const g = this.goal;
    if (!g) return;
    const fov = g.fov,
      tn = Math.tan((fov * PI) / 360),
      a = this.c.aspect * (1 - this.rt),
      f = Math.max(0.3, 1 - this.top - this.bot),
      w = g.w ?? g.need();
    let d = Math.max(w / 2 / (tn * a), g.h / 2 / (tn * f));
    d *= 1 - (this.calm ? 0 : g.push * smooth(0, 1, clamp(this.t / 7)));
    g.fn(this.gp, this.gt, d, this);
    // ease the look-at point so that footsteps do not shake the picture
    if (this.first) {
      this.lt.copy(this.gt);
      this.first = false;
    } else {
      const k = 1 - Math.exp(-6 * dt);
      A.copy(this.gt).sub(this.lt);
      this.lt.addScaledVector(A, k);
      A.copy(this.gt).sub(this.lt);
      this.gp.sub(A);
      this.gt.copy(this.lt);
    }
    if (this.gp.y < this.floor) this.gp.y = this.floor;
    if (this.ez) {
      const e = this.ez;
      e.k = Math.min(1, e.k + dt / e.d);
      const k = smooth(0, 1, e.k);
      this.p.lerpVectors(e.p, this.gp, k);
      this.t3.lerpVectors(e.t, this.gt, k);
      this.f = lerp(e.f, fov, k);
      if (e.k >= 1) this.ez = null;
    } else {
      this.p.copy(this.gp);
      this.t3.copy(this.gt);
      this.f = fov;
    }
    this.shk = damp(this.shk, 0, 5, dt);
    const k = this.shk + (this.calm ? 0 : this.rum),
      n = this.n,
      hh = this.calm ? 0 : 0.0016 * this.p.distanceTo(this.t3);
    const c = this.c;
    c.position.copy(this.p);
    c.position.x += hh * (S(n * 0.71) + 0.5 * S(n * 1.63)) + k * S(n * 61) * 0.03;
    c.position.y += hh * 0.7 * (S(n * 0.93 + 2) + 0.5 * S(n * 1.9)) + k * S(n * 53) * 0.03;
    c.lookAt(this.t3);
    if (k > 0.01) c.rotateZ(k * 0.01 * S(n * 37));
    c.fov = this.f;
    const wide = g.exact ? 0 : smooth(4.2, 8, this.p.distanceTo(this.t3)) * 0.085 * (this.bot > 0.3 ? 0.4 : 1);
    const sh = (0.5 - wide - (this.top + (1 - this.top - this.bot) / 2)) * this.H;
    c.setViewOffset(this.W, this.H, (this.rt / 2) * this.W, sh, this.W, this.H);
    c.updateProjectionMatrix();
  }
}
