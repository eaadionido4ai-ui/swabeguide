// Bantay, the dog next door.
import * as T from 'three';
import { toon, clamp, damp } from './mat.js';
import { V, mesh, blobMat } from './rig.js';
import { limb, rbox } from './geo.js';
const S = Math.sin,
  PI = Math.PI;
export class Dog {
  constructor() {
    const fur = (this.fur = toon({ color: '#b5713a', rim: 1.2 })),
      dark = toon({ color: '#7a4626' }),
      cream = toon({ color: '#f0d9b5' }),
      blk = toon({ color: '#1d1517', rim: 2 }),
      wh = new T.MeshBasicMaterial({ color: '#fff' });
    this.who = 'dog';
    this.root = new T.Group();
    this.pos = this.root.position;
    this.body = new T.Group();
    this.head = new T.Group();
    this.root.add(this.body);
    this.body.add(this.head);
    this.t = 0;
    this.phase = 0;
    this.yaw = this.yawT = 0;
    this.speed = 0;
    this.sit = 0;
    this.sitT = 0;
    this.wag = 1;
    this.low = 0;
    this.lowT = 0;
    this.barkT = 0;
    this.acts = [];
    const tb = limb(0.098, 0.088, 0.25, 18);
    tb.rotateX(PI / 2);
    tb.translate(0, 0, -0.14);
    this.torso = mesh(tb, fur);
    this.body.add(this.torso);
    const ch = new T.SphereGeometry(0.082, 16, 12);
    ch.scale(0.9, 1, 0.8);
    ch.translate(0, -0.022, 0.125);
    this.body.add(mesh(ch, cream));
    const hg = new T.SphereGeometry(0.105, 24, 18);
    hg.scale(1, 0.94, 0.95);
    const sn = limb(0.056, 0.042, 0.07, 14);
    sn.rotateX(PI / 2);
    sn.translate(0, -0.03, 0.062);
    const nz = new T.SphereGeometry(0.021, 12, 10);
    nz.scale(1.2, 0.85, 0.8);
    nz.translate(0, -0.012, 0.17);
    this.head.add(mesh(hg, fur), mesh(sn, cream), mesh(nz, blk));
    this.jaw = new T.Group();
    this.jaw.position.set(0, -0.055, 0.055);
    const jw = limb(0.03, 0.026, 0.058, 12);
    jw.rotateX(PI / 2);
    this.jaw.add(mesh(jw, cream));
    const tg = rbox(0.034, 0.01, 0.062, 0.005);
    tg.translate(0, 0.012, 0.05);
    this.jaw.add(mesh(tg, toon({ color: '#f0808a' })));
    this.head.add(this.jaw);
    this.eyes = [];
    for (const s of [-1, 1]) {
      const e = new T.SphereGeometry(0.0185, 12, 10);
      const m = mesh(e, blk);
      m.position.set(s * 0.046, 0.022, 0.088);
      const h = new T.Mesh(new T.SphereGeometry(0.0055, 8, 6), wh);
      h.position.set(-0.006, 0.008, 0.016);
      m.add(h);
      this.head.add(m);
      this.eyes.push(m);
    }
    this.ears = [];
    for (const s of [-1, 1]) {
      const g = new T.Group();
      g.position.set(s * 0.066, 0.07, -0.008);
      const e = limb(0.038, 0.012, 0.088, 10);
      e.scale(1, 1, 0.45);
      e.rotateZ(-s * 0.45);
      g.add(mesh(e, dark));
      this.head.add(g);
      this.ears.push(g);
    }
    const sp = new T.SphereGeometry(0.046, 12, 10);
    sp.scale(1, 1, 0.3);
    sp.translate(0.04, 0.03, 0.082); // patch around one eye
    this.tail = new T.Group();
    this.tail.position.set(0, 0.055, -0.205);
    const tc = new T.TubeGeometry(
      new T.CatmullRomCurve3([V(0, 0, 0), V(0, 0.07, -0.055), V(0, 0.135, -0.03), V(0, 0.15, 0.03), V(0, 0.115, 0.05)]),
      18,
      0.0215,
      9,
    );
    this.tail.add(mesh(tc, fur));
    const tp = new T.SphereGeometry(0.0225, 10, 8);
    tp.translate(0, 0.115, 0.05);
    this.tail.add(mesh(tp, cream));
    this.body.add(this.tail);
    const cl = new T.TorusGeometry(0.073, 0.0115, 8, 20);
    cl.rotateX(-0.75);
    cl.translate(0, 0.055, 0.135);
    this.body.add(mesh(cl, toon({ color: '#e23d4b' })));
    this.legs = [];
    for (const [x, z] of [
      [-0.058, 0.115],
      [0.058, 0.115],
      [-0.058, -0.125],
      [0.058, -0.125],
    ]) {
      const g = new T.Group();
      const l = limb(0.032, 0.026, 0.135, 10);
      l.rotateX(PI);
      const pw = new T.SphereGeometry(0.034, 12, 10);
      pw.scale(0.95, 0.65, 1.25);
      pw.translate(0, -0.146, 0.01);
      g.add(mesh(l, fur), mesh(pw, cream));
      g.position.set(x, 0.168, z);
      this.root.add(g);
      this.legs.push(g);
    }
    const bs = (this.blob = new T.Mesh(new T.PlaneGeometry(0.42, 0.62).rotateX(-PI / 2), blobMat()));
    bs.position.y = 0.012;
    this.root.add(bs);
    this.blink = 2;
    this.mouth = 0.2;
    this.look = null;
    this.ly = 0;
    this.lx = 0;
  }
  headPos(out = V()) {
    this.head.updateWorldMatrix(true, false);
    return out.setFromMatrixPosition(this.head.matrixWorld);
  }
  place(x, z, yaw) {
    this.pos.set(x, 0, z);
    this.yaw = this.yawT = yaw ?? 0;
    this.path = null;
    this.speed = 0;
  }
  go(x, z, speed = 1.6) {
    this.path = { x, z };
    this.vmax = speed;
    this.sitT = 0;
  }
  get moving() {
    return !!this.path;
  }
  face2(p) {
    const t = p.root ? p.root.position : p;
    this.yawT = Math.atan2(t.x - this.pos.x, t.z - this.pos.z);
  }
  lookAt(p) {
    this.look = p;
  }
  bark(n = 2) {
    this.barkT = 0.32 * n;
  }
  update(dt) {
    this.t += dt;
    const t = this.t;
    if (this.path) {
      const dx = this.path.x - this.pos.x,
        dz = this.path.z - this.pos.z,
        d = Math.hypot(dx, dz);
      this.speed = damp(this.speed, Math.min(this.vmax, Math.max(0.2, d * 4)), 8, dt);
      const s = this.speed * dt;
      if (d <= Math.max(s, 0.012)) this.path = null;
      else {
        this.pos.x += (dx / d) * s;
        this.pos.z += (dz / d) * s;
        this.yawT = Math.atan2(dx, dz);
        this.phase += s / 0.2;
      }
    } else this.speed = damp(this.speed, 0, 12, dt);
    let dy = this.yawT - this.yaw;
    dy = Math.atan2(S(dy), Math.cos(dy));
    this.yaw += dy * (1 - Math.exp(-9 * dt));
    this.yaw = Math.atan2(S(this.yaw), Math.cos(this.yaw));
    this.root.rotation.y = this.yaw;
    const W = clamp(this.speed / 0.5),
      ph = this.phase * PI;
    this.sit = damp(this.sit, this.sitT, 7, dt);
    this.low = damp(this.low, this.lowT, 6, dt);
    this.barkT = Math.max(0, this.barkT - dt);
    const bk = this.barkT > 0 ? Math.max(0, S((this.barkT * PI) / 0.16)) : 0;
    this.body.position.set(
      0,
      0.215 - 0.045 * this.sit - 0.105 * this.low + 0.014 * Math.abs(S(ph)) * W + 0.004 * S(t * 3),
      -0.02 * this.sit,
    );
    this.body.rotation.set(-0.62 * this.sit - 0.03 * bk, 0, 0.03 * S(ph) * W);
    let a = 0,
      e = 0;
    if (this.look) {
      const w = this.look.headPos ? this.look.headPos(V()) : this.look.isVector3 ? this.look : this.look.position;
      const dx = w.x - this.pos.x,
        dz = w.z - this.pos.z;
      a = Math.atan2(dx, dz) - this.yaw;
      a = clamp(Math.atan2(S(a), Math.cos(a)), -1.1, 1.1);
      e = clamp(Math.atan2(w.y - 0.35, Math.hypot(dx, dz)), -0.3, 0.75);
    }
    this.ly = damp(this.ly, a, 6, dt);
    this.lx = damp(this.lx, e, 6, dt);
    this.head.position.set(0, 0.125 - 0.06 * this.low, 0.185 - 0.03 * this.sit);
    this.head.rotation.set(
      0.62 * this.sit - this.lx - 0.22 * bk + 0.25 * this.low + 0.03 * S(t * 1.7),
      this.ly,
      0.05 * S(t * 0.9) + (this.tiltT ?? 0),
      'YXZ',
    );
    this.mouth = damp(this.mouth, bk > 0.1 ? 0.75 : this.wag > 0.5 ? 0.24 + 0.07 * S(t * 11) : 0.03, 16, dt);
    this.jaw.rotation.x = this.mouth;
    this.tail.rotation.z = S(t * (9 + 5 * this.wag)) * 0.55 * this.wag;
    this.tail.rotation.x = -0.35 * this.low - 0.55 * (1 - Math.min(1, this.wag * 2));
    this.ears[0].rotation.x = this.ears[1].rotation.x = -0.25 * W * S(ph * 2) - 0.5 * this.low - 0.4 * bk;
    this.blink -= dt;
    const b = this.blink < 0.12 ? 0.12 : 1;
    if (this.blink < 0) this.blink = 2 + Math.random() * 3;
    for (const q of this.eyes) q.scale.y = b;
    const swg = 0.75 * W;
    const off = [0, PI, PI, 0];
    this.legs.forEach((l, i) => {
      const f = i < 2;
      l.position.y = 0.168 - 0.1 * this.low - (f ? 0.0 : 0.075 * this.sit);
      l.position.z = (f ? 0.115 : -0.125) + (f ? -0.015 : 0.035) * this.sit;
      l.rotation.x = -S(ph + off[i]) * swg + (f ? 0.06 : -1.3) * this.sit - (f ? 1.05 : -1.05) * this.low;
      l.scale.y = 1 - 0.18 * (f ? 0 : this.sit);
    });
  }
}
