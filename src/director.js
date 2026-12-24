// Runs a scene: takes the story's own lines one by one and has the actors play them.
// A stage direction (a cue) can be given for any line; without one, the director picks a picture and a gesture.
import * as T from 'three';
import { Shot } from './camera.js';
import { NAMES } from './data.js';
import { wear } from './cast.js';
import { bond } from './rules.js';
export const CUT = { cut: true };
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  S = Math.sin,
  C = Math.cos,
  PI = Math.PI;
const rnd = (a) => a[Math.floor(Math.random() * a.length)],
  norm = (a) => Math.atan2(S(a), C(a)),
  clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const MOOD = { calm: ['neutral'], happy: ['happy', 'grin'], worried: ['worried'], shock: ['surprised', 'afraid'] };
// lettering that makes its own noise: [sound, shake, seconds]
const NOISE = {
  'TOK! TOK!': ['knock', 0.2],
  'RIIIP!': ['rip', 0.4],
  'UBO! UBO!': ['cough', 0],
  'BZZT!': ['buzz', 0],
  'KRAK!': ['glass', 0.5],
  'KLASH!': ['glass', 0.5],
  'ARAY!': ['ouch', 0.3],
  'KLENG! KLENG!': ['kleng', 0],
  'BOOM!': ['thunder', 1.0],
  'SPLASH!': ['splash2', 0.3],
};

export class Director {
  constructor(stage, ui, audio, run) {
    this.s = stage;
    this.ui = ui;
    this.a = audio;
    this.run = run;
    this.q = [];
    this.dead = false;
    this.fast = false;
    this.eye = { position: stage.camera.position };
    this.last = null;
    this.prev = null;
    this.cuts = 0;
    this.seen = 0;
  }
  sub(t) {
    return String(t)
      .replace(/\{sib\}/g, this.run.hero === 'kuya' ? 'Kuya' : 'Ate')
      .replace(/\{name\}/g, this.run.name);
  }
  kill() {
    this.dead = true;
    for (const w of this.q.splice(0)) w.rej(CUT);
  }
  skip() {
    if (this.dead) return;
    this.fast = true;
    for (const w of this.q.splice(0)) w.res();
    for (const c of this.s.cast)
      if (c.path) {
        const p = c.path;
        c.pos.x = p.x;
        c.pos.z = p.z;
        c.path = null;
      }
    this.ui.hush();
  }
  ok() {
    if (this.dead) throw CUT;
  }
  tap() {
    const w = this.q.find((x) => x.tap && x.age > 0.25);
    if (w) {
      this.q.splice(this.q.indexOf(w), 1);
      w.res();
      return true;
    }
    return false;
  }
  update(dt) {
    if (this.dead) return;
    for (let i = this.q.length - 1; i >= 0; i--) {
      const w = this.q[i];
      if (!w) continue;
      w.age += dt;
      if (w.f ? w.f() || w.age > w.t : w.age >= w.t) {
        this.q.splice(i, 1);
        w.res();
      }
    }
  }
  hold(t, o = {}) {
    if (this.dead) return this.mute(Promise.reject(CUT));
    if (this.fast) return Promise.resolve();
    return this.mute(new Promise((res, rej) => this.q.push({ t, age: 0, res, rej, ...o })));
  }
  mute(p) {
    p.catch(() => {});
    return p;
  }
  wait(t) {
    return this.hold(t);
  }
  until(f, max = 12) {
    return this.hold(max, { f });
  }
  all(...p) {
    return this.mute(Promise.all(p));
  }
  // --- pictures. Places are measured from the middle of the set.
  get X() {
    return this.s.W.x;
  }
  A(x) {
    return typeof x === 'string' ? this.s.who(x) : x;
  }
  V(x, y, z) {
    return V(this.X + x, y, z);
  }
  cam(g, sec = 0) {
    this.ok();
    if (g) {
      this.s.cam.aim(g, this.fast ? 0 : sec);
      this.seen = 0;
    }
  }
  cu(id, o) {
    const a = this.A(id);
    return Shot.cu(a, { ...o, abs: o?.abs ?? this.clear(a, o?.ang ?? 0) });
  }
  full(id, o) {
    return Shot.full(this.A(id), o);
  }
  two(a, b, o) {
    return Shot.all([this.A(a), this.A(b)], o);
  }
  group(l, o) {
    return Shot.all(
      l.map((x) => this.A(x)),
      o,
    );
  }
  ots(a, b, o) {
    return Shot.ots(this.A(a), this.A(b), o);
  }
  on3(id, o) {
    return Shot.thing(typeof id === 'string' ? this.s.thing(id) : id, o);
  }
  free(p, t, f, o = {}) {
    const m = (v) => [this.X + v[0], v[1], v[2]];
    return Shot.free(m(p), m(t), f, o.to ? { ...o, to: o.to.map(m) } : o);
  }
  wide(x, z, o) {
    return Shot.wide(this.X + x, z, o);
  }
  clear(a, ang) {
    // an angle on a face with nobody in the way
    const y0 = clamp(norm(a.yawT ?? 0), -0.72, 0.72) * 0.75 + ang,
      h = a.headPos(V()),
      others = this.s.cast.filter((c) => c !== a && c.headPos);
    for (const d of [0, 0.28, -0.28, 0.55, -0.55, 0.85, -0.85]) {
      const y = clamp(y0 + d, -1.05, 1.05),
        dx = S(y),
        dz = C(y);
      if (
        !others.some((o) => {
          const p = o.headPos(V()),
            vx = p.x - h.x,
            vz = p.z - h.z,
            u = vx * dx + vz * dz;
          return u > 0.12 && Math.abs(vx * dz - vz * dx) < 0.3 && p.y > h.y - 0.42;
        })
      )
        return y;
    }
    return y0;
  }
  sfx(n, v) {
    if (!this.fast) this.a.sfx(n, v);
  }
  music(m) {
    this.a.setMood(m);
  }
  sky(n, sec = 0, room = null) {
    this.s.env.set(n, this.fast ? 0 : sec, room, this.s.W);
    this.a.setAmb(n, !!room);
  }
  shake(k) {
    if (!this.fast) this.s.cam.shake(k);
  }
  // --- actors
  on(m) {
    const l = [];
    for (const id in m) {
      const [x, z, f, o = {}] = m[id],
        c = this.A(id);
      c.root.visible = true;
      c.place(this.X + x, z, 0, o.y ?? 0);
      if (o.low) c.low(...[].concat(o.low), true);
      if (o.mood) this.mood(id, o.mood);
      l.push([c, f, o]);
    }
    for (const [c, f, o] of l) {
      if (f != null) {
        this.face(c, f, o.open);
        c.yaw = c.yawT;
        c.root.rotation.y = c.yaw;
      }
    }
  }
  jump(set, sky, room, m) {
    // a cut to another place in the middle of a scene
    for (const c of this.s.cast) this.off(c.id);
    for (const id in this.s.props) this.s.hide(id);
    this.s.light = {};
    this.s.free = {};
    this.s.gust = 0;
    this.ui.quiet();
    this.a.bed();
    this.s.water = null;
    this.s.place(set);
    this.sky(sky, 0, room);
    this.on(m ?? {});
    this.last = null;
    this.prev = null;
  }
  wear(l, o) {
    for (const id of [].concat(l)) wear(this.A(id), o);
  } // { cape, boots }
  off(...l) {
    for (const id of l) {
      const c = this.A(id);
      c.root.visible = false;
      c.place(-90, 0, 0);
    }
  }
  face(id, t, open = 1.0) {
    const c = this.A(id);
    if (typeof t === 'number') c.yawT = t;
    else {
      const p = t?.isVector3 ? t : this.A(t).root.position;
      let y = Math.atan2(p.x - c.pos.x, p.z - c.pos.z);
      if (open !== false) y = clamp(y, -open, open);
      c.yawT = y;
    }
    if (this.fast) c.yaw = c.yawT;
  }
  look(id, t) {
    const c = this.A(id);
    c.lookAt(t === 'cam' ? this.eye : t == null ? null : typeof t === 'string' ? this.A(t) : t);
  }
  eyes(t, ...l) {
    for (const c of l.length ? l.map((x) => this.A(x)) : this.s.cast) {
      const q = typeof t === 'string' ? this.A(t) : t;
      if (c !== q) c.lookAt(q);
    }
  }
  mood(id, m) {
    this.A(id)?.face?.set?.(m);
  }
  act(id, g, o = {}) {
    const c = this.A(id);
    if (!c) return Promise.resolve();
    if (!c.H) {
      if (g === 'bark') {
        c.bark(o.n ?? 2);
        this.sfx('bark');
      }
      if (g === 'sit') c.sitT = 1;
      if (g === 'up') c.sitT = 0;
      if (g === 'low') c.lowT = o.k ?? 1;
      return this.hold(0.6);
    }
    if (typeof o.with === 'string') o = { ...o, with: this.A(o.with) };
    if (Array.isArray(o.at)) o = { ...o, at: this.V(...o.at) };
    if (this.fast && !o.hold) return Promise.resolve();
    const d = c.act(g, o);
    return this.hold(o.hold ? 0.3 : d);
  }
  rest(id, g) {
    this.A(id).release(g);
  }
  pose(id, n, o) {
    this.A(id).low(n, o, this.fast);
    return this.hold(0.5);
  }
  to(id, x, z, o = {}) {
    const c = this.A(id);
    this.ok();
    c.root.visible = true;
    const end = () => {
      if (o.face != null) this.face(c, o.face, o.open);
    };
    if (this.fast) {
      c.pos.x = this.X + x;
      c.pos.z = z;
      c.path = null;
      end();
      c.yaw = c.yawT;
      return Promise.resolve();
    }
    c.go(this.X + x, z, o.v);
    return this.mute(
      this.until(() => !c.moving, 30).then(() => {
        if (!this.dead) end();
      }),
    );
  }
  each(sec, f) {
    if (this.fast) {
      f(1);
      return Promise.resolve();
    }
    let t = 0;
    const n = 'e' + Math.random();
    return this.mute(
      new Promise((res, rej) => {
        this.s.free[n] = (dt) => {
          if (this.dead) {
            delete this.s.free[n];
            rej(CUT);
            return;
          }
          t += dt;
          const u = this.fast ? 1 : Math.min(1, t / sec);
          f(u, dt);
          if (u >= 1) {
            delete this.s.free[n];
            res();
          }
        };
      }),
    );
  }
  // --- things
  put(id, x, y, z, ry, rx, rz) {
    return this.s.set(id, x, y, z, ry, rx, rz);
  }
  give(id, to, o) {
    const p = this.s.hold(this.A(to), id, o);
    if (this.fast) this.s.holds.at(-1).t = 9;
    return p;
  }
  hide(...l) {
    for (const id of l) this.s.hide(id);
  }
  toss(id, to, sec, o = {}) {
    const p = this.s.thing(id);
    this.s.drop(id);
    p.visible = true;
    const a = p.position.clone(),
      b = this.V(...to),
      r0 = p.rotation.clone();
    return this.each(sec, (u) => {
      p.position.lerpVectors(a, b, u);
      p.position.y += (o.arc ?? 0.4) * 4 * u * (1 - u);
      if (o.spin) p.rotation.set(r0.x + o.spin[0] * u, r0.y + o.spin[1] * u, r0.z + o.spin[2] * u);
    });
  }
  torch(id, at) {
    this.s.light.torch = { id, at: (v) => v.copy(typeof at === 'function' ? at() : this.V(...at)) };
    this.s.thing(id).userData.lit?.(true);
  }
  glow(n, q) {
    if (q?.on) {
      const c = this.A(q.on),
        y = q.y ?? 0;
      q.follow = (v) => {
        c.handPos(q.hand ?? 'R', v);
        v.y += 0.1 + y;
        v.x += S(c.yaw) * 0.16;
        v.z += C(c.yaw) * 0.16 + 0.1;
      };
    } else if (q?.p) q.p = [this.X + q.p[0], q.p[1], q.p[2]];
    this.s.light[n] = q;
  }
  arms(a, b) {
    // one carries the other
    const p = this.A(a),
      k = this.A(b);
    p.holdR = { tag: 'arm', x: -0.13, y: p.H.shY - 0.26, z: 0.3 };
    p.holdL = { tag: 'arm', x: 0.13, y: p.H.shY - 0.18, z: 0.3 };
    k.acts.length = 0;
    this.s.free.arms = () => {
      k.path = null;
      k.yaw = k.yawT = p.yaw + PI + 0.5;
      k.pos.set(
        p.pos.x + S(p.yaw) * 0.27,
        p.pos.y + 0.4 + 0.02 * Math.abs(S(p.phase * PI)) * p.walkW,
        p.pos.z + C(p.yaw) * 0.27,
      );
    };
    k.act('hug', { with: p, hold: true, hy: 0.92, lean: 0.1, side: 0.35 });
  }
  armsEnd(a, b) {
    delete this.s.free.arms;
    const p = this.A(a),
      k = this.A(b);
    p.holdR = p.holdL = null;
    k.release();
    k.pos.y = 0;
  }
  hands(a, b) {
    const p = this.A(a),
      k = this.A(b);
    if (!b) return;
    const mid = (w) => {
      w.copy(p.pos).add(k.pos).multiplyScalar(0.5);
      w.y = Math.min(p.H.shY, k.H.shY) * 0.8;
      return w;
    };
    const L = p.pos.x < k.pos.x;
    p[L ? 'holdL' : 'holdR'] = { tag: 'hh', world: mid };
    k[L ? 'holdR' : 'holdL'] = { tag: 'hh', world: mid };
  }
  handsEnd() {
    for (const c of this.s.cast) if (c.H) for (const n of ['holdR', 'holdL']) if (c[n]?.tag === 'hh') c[n] = null;
  }
  // --- the story's lines
  async scene(lines, cues = []) {
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      if (l) await this.perform(l, cues[i]);
      this.ok();
    }
  }
  async perform(l, cue) {
    this.ok();
    if (typeof cue === 'function') {
      let said = false;
      await cue(
        this,
        (o) => {
          said = true;
          return this.say(l, o);
        },
        this.run,
        l,
      );
      if (!said) await this.say(l);
    } else await this.say(l, cue);
  }
  say(l, o = {}) {
    return this.mute(this.line(l, o));
  }
  async line(l, o) {
    this.ok();
    const kind = typeof l === 'string' ? 'narr' : l.sfx ? 'sfx' : l.think ? 'think' : l.whisper ? 'whisper' : 'say';
    if (kind === 'sfx') {
      const n = NOISE[l.sfx] ?? ['pop', 0];
      if (o.shot) this.cam(o.shot, o.ease ?? 0);
      if (!this.fast) {
        if (o.sound !== null) this.sfx(o.sound ?? n[0]);
        this.shake(o.shake ?? n[1]);
        this.ui.burst(l.sfx, o);
        if (n[1] > 0.6) this.ui.buzz(n[1] * 60);
      }
      await this.wait(o.sec ?? 1.25);
      return;
    }
    const text = this.sub(l.think ?? l.say ?? l),
      who = l.who,
      c = who ? this.A(who) : null,
      a = c?.root.visible ? c : null;
    if (a) {
      const to = o.to
        ? this.A(o.to)
        : this.last && this.last !== a && this.last.root.visible
          ? this.last
          : this.nearest(a);
      if (o.look !== undefined) this.look(a, o.look);
      else if (to && kind !== 'think') a.lookAt(to);
      for (const k of this.s.cast) if (k !== a && !k.busy) k.lookAt(a);
    }
    if (o.shot !== undefined) this.cam(o.shot, o.ease ?? 0);
    else this.cam(this.auto(a, l, kind));
    this.seen++;
    if (a) {
      this.mood(a, o.mood ?? rnd(MOOD[l.mood ?? 'calm']));
    }
    if (this.fast) {
      if (a) {
        this.last = a;
        if (who !== 'you' && !this.run.met.includes(who)) this.run.met.push(who);
      }
      return;
    }
    this.ui.balloon({ kind, who, text, name: kind === 'narr' ? '' : this.label(l, kind), of: a });
    const n = text.length,
      v = kind === 'narr' && !this.ui.set.tts ? null : this.ui.voice?.(kind === 'narr' ? 'n' : who, text),
      talk = Math.min(8, 0.35 + n * 0.054);
    if (kind !== 'think' && kind !== 'narr' && !v) this.a.voice(a?.id ?? who, text, talk, kind === 'whisper');
    if (a && kind !== 'think') {
      a.face.speak(text, talk);
      if (o.act !== null) this.gesture(a, l, text, o);
    } else if (a && kind === 'think') {
      if (o.act !== null && !a.acts.length) a.act(o.act ?? (l.mood === 'shock' ? 'cheeks' : 'think'));
    } else if (o.act && o.of) this.act(o.of, o.act, o.ao);
    const read = this.ui.readTime(text);
    if (v) await Promise.race([this.hold(60, { tap: true }), this.mute(v.then(() => this.hold(0.3)))]);
    else await this.hold(read, { tap: true });
    this.ok();
    if (v) this.ui.hushVoice?.();
    if (a) {
      this.last = a;
      if (who !== 'you' && !this.run.met.includes(who)) this.run.met.push(who);
    }
    if (o.after) await this.wait(o.after);
  }
  label(l, kind) {
    const who = l.who === 'you' ? (this.story?.kap ? 'Kap ' : '') + this.run.name : (NAMES[l.who] ?? '');
    return kind === 'think' ? 'Iniisip ni ' + who : kind === 'whisper' ? who + ', pabulong' : who;
  }
  nearest(a) {
    let b = null,
      d = 9;
    for (const c of this.s.cast)
      if (c !== a && c.H) {
        const q = Math.hypot(c.pos.x - a.pos.x, c.pos.z - a.pos.z);
        if (q < d) {
          d = q;
          b = c;
        }
      }
    return b;
  }
  auto(a, l, kind) {
    // pick a picture for a line nobody gave one for
    if (!a) return kind === 'narr' && this.s.cam.goal?.name === 'cu' ? Shot.all(this.near(this.s.cam.goal.of)) : null;
    const g = this.s.cam.goal;
    if (l.mood === 'shock') return this.cu(a, { push: 0.14 });
    if (g?.name === 'cu' && g.of === a) return null;
    if (this.prev !== a) this.cuts++;
    this.prev = a;
    const b = this.last && this.last !== a && this.last.root.visible ? this.last : this.nearest(a);
    if (b && this.cuts % 3 === 1 && Math.hypot(b.pos.x - a.pos.x, b.pos.z - a.pos.z) < 1.7) return Shot.all([a, b]);
    return this.cu(a);
  }
  near(a) {
    return this.s.cast.filter((c) => c.H && Math.hypot(c.pos.x - a.pos.x, c.pos.z - a.pos.z) < 1.5).slice(0, 4);
  }
  gesture(a, l, text, o) {
    if (o.act) {
      this.act(a, o.act, o.ao ?? {});
      return;
    }
    if (a.acts.length || a.lowK.crawl > 0.3 || a.lowK.duck > 0.3) return;
    const R = !a.holdR,
      L = !a.holdL;
    if (!R || !L) {
      a.act(R ? 'talkR' : L ? 'talkL' : 'nod');
      return;
    }
    const p =
      l.mood === 'shock'
        ? ['open', 'talkB', 'cheeks']
        : l.mood === 'worried'
          ? ['heart', 'talkR', 'talkB']
          : /\?$/.test(text)
            ? ['shrug', 'talkB', 'talkL']
            : l.mood === 'happy'
              ? ['talkB', 'clap', 'nod', 'yay']
              : ['talkB', 'talkL', 'talkR', 'nod'];
    a.act(rnd(p));
  }
  bond(m) {
    for (const id in m ?? {}) bond(this.run, id, m[id]);
  }
}
