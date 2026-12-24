// The stage: places, people and things are made the first time a story needs them.
import * as T from 'three';
import { U, clamp, damp } from './mat.js';
import { bendU } from './kit.js';
import { person, wear } from './cast.js';
import { Dog } from './dog.js';
import * as Sets from './sets.js';
import { Env } from './env.js';
import { PROPS, Beam, Leaves, Rings } from './props.js';
import { Cam } from './camera.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  PI = Math.PI,
  S = Math.sin;
const a = V(),
  b = V();
const YOU = { ate: 'ate', kuya: 'kuyaYou', kapitana: 'kapitana', kapitan: 'kapitan' }; // who the player is on stage
export class Stage {
  constructor(canvas, o = {}) {
    this.o = o;
    const r = (this.r = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !!o.keep,
    }));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.toneMapping = T.NeutralToneMapping;
    r.toneMappingExposure = 1.03;
    this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(34, 1, 0.12, 220);
    this.cam = new Cam(this.camera);
    this.env = new Env(this.scene, { shadow: o.shadow ?? 1024 });
    this.sets = {};
    this.people = {};
    this.props = {};
    this.W = null;
    this.look = 'ate';
    const sp = (this.spot = new T.SpotLight('#fff0c0', 0, 9, 0.42, 0.55, 1.1));
    this.spotT = new T.Object3D();
    sp.target = this.spotT;
    this.scene.add(sp, this.spotT);
    this.beam = new Beam();
    this.leaves = new Leaves();
    this.rings = new Rings();
    this.scene.add(this.beam.o, this.leaves.o, this.rings.o);
    this.holds = [];
    this.free = {};
    this.ts = this.tsT = 1;
    this.t = 0;
    this.focus = V();
    this.stepT = {};
    this.water = null;
    this.gust = 0;
    this.pr = Math.min(window.devicePixelRatio || 1, o.maxPR ?? 2);
    this.slow = 0;
    this.light = {};
    this.size();
    this.calm(false);
  }
  calm(v) {
    this.cam.calm = v;
    this.env.calm = v;
  }
  place(name) {
    if (!this.sets[name]) {
      this.sets[name] = Sets[name](this.scene);
      this.sets[name].name = name;
    }
    for (const k in this.sets) this.sets[k].g.visible = k === name;
    this.W = this.sets[name];
    this.W.reset?.();
    return this.W;
  }
  who(id) {
    if (id === 'you') id = YOU[this.look] ?? 'ate';
    if (!this.people[id]) {
      const c = id === 'dog' || id === 'bantay' ? new Dog() : person(id.replace(/\d$/, ''));
      c.id = id;
      this.people[id] = c;
      c.root.visible = false;
      c.place(-90, 0, 0);
      this.scene.add(c.root);
      const l = Object.values(this.people);
      for (const x of l) x.mates = l;
    }
    return this.people[id];
  }
  get cast() {
    return Object.values(this.people).filter((c) => c.root.visible);
  }
  thing(id) {
    if (!this.props[id]) {
      const g = PROPS[id.split('#')[0]]();
      g.visible = false;
      this.scene.add(g);
      this.props[id] = g;
    }
    return this.props[id];
  }
  set(id, x, y, z, ry = 0, rx = 0, rz = 0) {
    const p = this.thing(id);
    this.drop(id);
    p.visible = true;
    p.position.set(this.W.x + x, y, z);
    p.rotation.set(rx, ry, rz);
    p.scale.setScalar(1);
    return p;
  }
  hide(id) {
    this.drop(id);
    if (this.props[id]) this.props[id].visible = false;
  }
  // things in hands: o.both, or one hand; x,y,z from the body, off = where the thing sits from the hand
  hold(c, id, o = {}) {
    this.drop(id);
    const p = this.thing(id),
      H = c.H;
    const from = p.visible ? p.position.clone() : null;
    p.visible = true;
    const tag = 'p:' + id;
    const set = (s, q) => {
      const n = s === 'R' ? 'holdR' : 'holdL';
      c[n] = { tag, ...q };
    };
    const y = o.y ?? (o.both ? H.shY - H.al * 1.05 : H.shY - H.al * 1.25),
      z = o.z ?? (o.both ? H.al * 1.35 + 0.02 : H.al * 1.1);
    if (o.both) {
      const g = o.gap ?? 0.12;
      set('R', { x: -g, y, z });
      set('L', { x: g, y, z });
    } else {
      const s = o.hand ?? 'R',
        sg = s === 'R' ? -1 : 1;
      set(s, { x: o.x ?? sg * (H.sw + 0.04), y, z });
    }
    this.holds.push({ id, c, p, o, tag, t: 0, from });
    return p;
  }
  drop(id) {
    this.holds = this.holds.filter((h) => {
      if (h.id !== id) return true;
      for (const n of ['holdR', 'holdL']) if (h.c[n]?.tag === h.tag) h.c[n] = null;
      return false;
    });
  }
  carry(dt) {
    for (const h of this.holds) {
      const { c, p, o } = h;
      h.t += dt;
      if (o.both) {
        c.handPos('R', a);
        c.handPos('L', b);
        a.add(b).multiplyScalar(0.5);
      } else c.handPos(o.hand ?? 'R', a);
      const f = o.off ?? [0, 0, 0],
        q = c.yaw,
        s = S(q),
        k = Math.cos(q);
      b.set(a.x + f[0] * k + f[2] * s, a.y + f[1], a.z - f[0] * s + f[2] * k);
      const u = h.from ? clamp(h.t / 0.32) : 1;
      if (u < 1) {
        const e = u * u * (3 - 2 * u);
        p.position.lerpVectors(h.from, b, e);
        p.position.y += 0.06 * S(e * PI);
      } else p.position.copy(b);
      p.rotation.set(o.rx ?? 0, q + (o.ry ?? 0), o.rz ?? 0, 'YXZ');
    }
  }
  clear() {
    // an empty stage between scenes
    for (const id in this.people) {
      const c = this.people[id];
      c.root.visible = false;
      c.place(-90, 0, 0);
      c.look = null;
      if (c.H) {
        if (c.gear) wear(c);
        c.holdR = c.holdL = null;
        c.limp = c.tired = 0;
        c.low(null);
        c.face.set('neutral');
        c.face.tearT = c.face.tear = 0;
        c.face.hush();
      } else {
        c.sitT = c.sit = c.lowT = c.low = 0;
        c.wag = 1;
      }
    }
    this.holds = [];
    for (const id in this.props) {
      const p = this.props[id];
      p.visible = false;
      p.userData.lit?.(false);
      p.userData.on = false;
      p.userData.openT = p.userData.open = 0;
    }
    this.free = {};
    this.ts = this.tsT = 1;
    this.light = {};
    this.spot.intensity = 0;
    this.beam.set(0);
    this.env.lampA.intensity = this.env.lampB.intensity = 0;
    this.leaves.kT = this.leaves.k = 0;
    this.water = null;
    this.gust = 0;
    this.cam.rum = 0;
    this.cam.floor = 0.22;
    U.power.value = 1;
  }
  size() {
    const w = innerWidth,
      h = innerHeight;
    this.r.setPixelRatio(this.pr);
    this.r.setSize(w, h, false);
    this.cam.size(w, h);
  }
  head(c) {
    if (c.headPos) c.headPos(a);
    else {
      c.getWorldPosition(a);
      a.y += 0.2;
    }
    a.project(this.camera);
    return [a.x * 0.5 + 0.5, 0.5 - a.y * 0.5, a.z < 1];
  } // where a head is on the screen, 0..1
  update(raw) {
    this.ts = damp(this.ts, this.tsT, 9, raw);
    const dt = raw * this.ts;
    U.time.value += dt;
    this.t += dt;
    const t = this.t;
    U.cam.value.copy(this.camera.position);
    for (const id in this.people) {
      const c = this.people[id];
      if (c.root.visible) c.update(dt);
    }
    this.carry(dt);
    for (const id in this.props) {
      const p = this.props[id];
      if (p.visible) p.userData.tick?.(dt, t);
    }
    this.W?.update?.(dt, t, this);
    for (const n in this.free) this.free[n]?.(dt);
    // wind leans the palms, with gusts
    const w = U.wind.value;
    bendU.value = damp(bendU.value, w * 0.17 * (0.78 + 0.22 * S(t * 0.9) + 0.16 * S(t * 2.3 + 1)) + this.gust, 3, dt);
    // lights in hands: {p: where, c: colour, i: strength, d: reach}, or an aimed torch
    const e = this.env,
      L = this.light;
    for (const [n, l] of [
      ['a', e.lampA],
      ['b', e.lampB],
    ]) {
      const q = L[n];
      if (q) {
        if (q.follow) {
          q.follow(a);
          l.position.copy(a);
        } else l.position.set(...q.p);
        l.color.set(q.c ?? '#ffcf8a');
        l.distance = q.d ?? 7;
        l.intensity = damp(
          l.intensity,
          q.i * (q.flick ? 0.86 + 0.14 * S(t * 11) * S(t * 5.3) + 0.06 * S(t * 23) : 1),
          9,
          dt,
        );
      } else l.intensity = damp(l.intensity, 0, 12, dt);
    }
    if (L.torch) {
      const q = L.torch,
        o = this.thing(q.id);
      o.getWorldPosition(a);
      q.at(b);
      if (!q.still) {
        o.lookAt(b);
        a.lerp(b, 0.1 / Math.max(0.3, a.distanceTo(b)));
      }
      this.spot.position.copy(a);
      this.spotT.position.copy(b);
      this.spot.intensity = damp(this.spot.intensity, q.i ?? 16, 9, dt);
      this.beam.o.position.copy(a);
      this.beam.o.lookAt(b);
      this.beam.set(damp(this.beam.m.uniforms.k.value, 1, 8, dt));
    } else {
      this.spot.intensity = damp(this.spot.intensity, 0, 14, dt);
      if (this.beam.o.visible) this.beam.set(damp(this.beam.m.uniforms.k.value, 0, 12, dt));
    }
    for (const c of this.cast)
      if (c.H && c.walkW > 0.6) {
        const n = Math.floor(c.phase);
        if (this.stepT[c.name] !== n) {
          this.stepT[c.name] = n;
          this.onStep?.(c);
          if (this.water != null && c.pos.y < this.water) this.rings.add(c.pos.x, this.water + 0.012, c.pos.z, 0.34);
        }
      }
    this.rings.update(raw);
    this.cam.update(raw);
    this.focus.copy(this.cam.t3);
    this.leaves.update(dt, t, this.focus);
    e.update(dt, this.focus);
  }
  render() {
    this.r.render(this.scene, this.camera);
  }
  tune(ms) {
    // lighten the load on slower phones
    this.slow = this.slow * 0.97 + ms * 0.03;
    if (this.slow > 26 && this.t - (this.tuned ?? -9) > 2.5) {
      if (this.pr > 1) {
        this.pr = Math.max(1, this.pr - 0.25);
        this.size();
      } else if (this.env.sun.castShadow && this.slow > 34) this.env.sun.castShadow = false;
      else return;
      this.tuned = this.t;
      this.slow = 18;
    }
  }
}
