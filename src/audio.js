// All sound but the two songs is made here: plucked strings, weather, small noises and wordless voices.
import { Music } from './music.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// pitch, vowel colour, loudness, and whether the voice comes through a speaker or a door
const VOICES = {
  ate: [345, 1.18, 0.9],
  kuyaYou: [300, 1.12, 0.9],
  migo: [408, 1.26, 0.85],
  tonton: [286, 1.1, 0.95],
  isay: [330, 1.16, 0.92],
  mama: [232, 1.05, 1],
  papa: [130, 0.87, 1.1],
  lola: [224, 1.02, 1, 'old'],
  teacher: [246, 1.06, 1],
  neighbor: [262, 1.08, 1],
  sweet: [382, 1.3, 0.95],
  dado: [142, 0.9, 1.1],
  tino: [124, 0.86, 1.05, 'old'],
  kapitana: [236, 1.05, 1.05],
  kapitan: [134, 0.88, 1.1],
  lita: [222, 1.03, 1],
  gusting: [118, 0.85, 1.12],
  tess: [252, 1.08, 1],
};
// how loud a song is: on its own, and behind the voices of a story
const SONG = { full: 0.26, low: 0.115 };
export class Audio {
  constructor() {
    this.songs = new Music();
    this.low = () => false; // main.js says when a song has to stay behind the voices
    this.trying = false; // the player is trying the songs in Settings
    this.on = true;
    this.ctx = null;
    this.mood = 'play';
    this.amb = {};
    this.bar = 0;
  }
  start() {
    if (this.ctx) {
      this.ctx.resume?.();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const c = (this.ctx = new AC());
      this.out = c.createGain();
      this.out.gain.value = this.on ? 1.5 : 0;
      const cp = c.createDynamicsCompressor();
      cp.threshold.value = -16;
      cp.ratio.value = 4;
      this.out.connect(cp);
      cp.connect(c.destination);
      const bus = (v) => {
        const g = c.createGain();
        g.gain.value = v;
        g.connect(this.out);
        return g;
      };
      this.music = bus(0.3);
      this.songB = bus(1);
      this.sfxB = bus(0.75);
      this.voiceB = bus(0.36);
      this.ambB = bus(0.5);
      {
        const flt = (hp, lp, v) => {
          const a = this.ctx.createBiquadFilter(),
            z = this.ctx.createBiquadFilter(),
            g = this.ctx.createGain();
          a.type = 'highpass';
          a.frequency.value = hp;
          z.type = 'lowpass';
          z.frequency.value = lp;
          g.gain.value = v;
          a.connect(z);
          z.connect(g);
          g.connect(this.voiceB);
          return a;
        };
        this.boxB = flt(620, 2300, 1.5);
        this.wallB = flt(60, 720, 1.3);
      }
      const n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
        d = n.getChannelData(0);
      let b = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        d[i] = w;
      }
      this.noise = n;
      const br = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
        e = br.getChannelData(0);
      for (let i = 0; i < e.length; i++) {
        b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        e[i] = b * 3.5;
      }
      this.brown = br;
      const dl = c.createDelay(0.6),
        fb = c.createGain(),
        lp = c.createBiquadFilter();
      dl.delayTime.value = 0.29;
      fb.gain.value = 0.28;
      lp.type = 'lowpass';
      lp.frequency.value = 2400;
      dl.connect(lp);
      lp.connect(fb);
      fb.connect(dl);
      lp.connect(this.music);
      this.echo = dl;
      this.strings = {};
      this.next = c.currentTime + 0.1;
      this.timer = setInterval(() => this.sched(), 90);
      this.layer('rain', this.noise, 'bandpass', 2600, 0.5);
      this.layer('roof', this.noise, 'bandpass', 900, 0.7);
      this.layer('rainLow', this.brown, 'lowpass', 500, 0.8);
      this.layer('wind', this.brown, 'bandpass', 420, 1.3);
      this.layer('howl', this.noise, 'bandpass', 520, 14);
      this.layer('street', this.brown, 'lowpass', 300, 0.1);
      this.layer('fire', this.brown, 'bandpass', 260, 0.35);
      this.layer('flow', this.noise, 'bandpass', 620, 0.8);
      this.layer('surf', this.noise, 'lowpass', 640, 0.4);
      this.layer('deep', this.brown, 'lowpass', 190, 0.6);
      this.setAmb(this.ambName ?? 'gold');
      this.bed(this.bedO);
    } catch {
      this.ctx = null;
    }
  }
  set(on) {
    this.on = on;
    if (this.ctx) this.out.gain.setTargetAtTime(on ? 1.5 : 0, this.ctx.currentTime, 0.08);
  }
  pause(p) {
    if (!this.ctx) return;
    p ? this.ctx.suspend?.() : this.ctx.resume?.();
  }
  layer(k, buf, type, f, q) {
    const c = this.ctx,
      s = c.createBufferSource(),
      b = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = buf;
    s.loop = true;
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    g.gain.value = 0;
    s.connect(b);
    b.connect(g);
    g.connect(this.ambB);
    s.start();
    this.amb[k] = g;
    (this.filt ??= {})[k] = b;
  }
  setAmb(name, inside = false) {
    // how the weather sounds, outdoors or under an iron roof
    this.ambName = name;
    this.inside = inside;
    if (!this.ctx) return;
    const t = this.ctx.currentTime,
      W = {
        sunny: [0, 0, 0, 0, 0, 0.1],
        cloudy: [0, 0, 0, 0.16, 0.01, 0.06],
        gusty: [0, 0, 0, 0.42, 0.05, 0.04],
        rainy: [0.12, 0, 0.36, 0.16, 0.01, 0.03],
        dusk: [0.15, 0, 0.45, 0.34, 0.04, 0],
        night: [0.16, 0, 0.5, 0.55, 0.09, 0],
        clear: [0, 0, 0, 0.04, 0, 0.03],
        eye: [0, 0, 0, 0, 0, 0.015],
        morning: [0, 0, 0, 0.04, 0, 0.08],
      },
      v = (W[name] ?? W.sunny).slice();
    if (inside) {
      v[1] = v[0] * 2.1;
      v[0] *= 0.25;
      v[2] *= 0.6;
      v[3] *= 0.62;
      v[5] *= 0.3;
    }
    ['rain', 'roof', 'rainLow', 'wind', 'howl', 'street'].forEach((k, i) =>
      this.amb[k].gain.setTargetAtTime(v[i] * (this.duck ?? 1), t, 0.7),
    );
    this.gale = v[3];
  }
  bed(o = {}) {
    this.bedO = o;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.amb.fire.gain.setTargetAtTime((o.fire ?? 0) * 0.9, t, 0.6);
    this.amb.flow.gain.setTargetAtTime((o.water ?? 0) * 0.16, t, 0.8);
    this.amb.surf.gain.setTargetAtTime((o.sea ?? 0) * 0.05, t, 0.6);
    this.amb.deep.gain.setTargetAtTime((o.sea ?? 0) * 0.22, t, 0.8);
    this.swellT = 0;
  }
  swell() {
    const k = this.bedO?.sea;
    if (!this.ctx || !k) return;
    const t = this.ctx.currentTime;
    if (t < (this.swellT ?? 0)) return;
    const d = 3.4 + Math.random() * 2.2;
    this.swellT = t + d;
    this.amb.surf.gain.setTargetAtTime(k * (0.1 + 0.07 * Math.random()), t, 0.55);
    this.amb.surf.gain.setTargetAtTime(k * 0.022, t + 1.5, 0.8);
  } // a fire that rumbles and pops, water that runs
  pops() {
    const k = this.bedO?.fire;
    if (!this.ctx || !k) return;
    const c = this.ctx,
      t0 = c.currentTime;
    for (let i = 0; i < 11; i++) {
      const t = t0 + Math.random() * 2.4,
        s = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      s.buffer = this.noise;
      f.type = 'bandpass';
      f.frequency.value = 900 + Math.random() * 3200;
      f.Q.value = 2.5;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime((0.1 + Math.random() * 0.22) * k, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03 + Math.random() * 0.05);
      s.connect(f);
      f.connect(g);
      g.connect(this.ambB);
      s.start(t, Math.random());
      s.stop(t + 0.12);
    }
  }
  gusts() {
    this.swell();
    if (!this.ctx || !(this.gale > 0.1)) return;
    const t = this.ctx.currentTime,
      k = 0.6 + Math.random() * 0.9;
    this.howlF = this.howlF ?? 520;
    const f = 380 + Math.random() * 420;
    this.filt.howl.frequency.setTargetAtTime(f, t, 0.9);
    this.filt.wind.frequency.setTargetAtTime(300 + Math.random() * 320, t, 0.8);
    this.amb.wind.gain.setTargetAtTime(this.gale * k * (this.duck ?? 1), t, 0.8);
  }
  setMood(m) {
    this.mood = m;
  }
  pluck(f) {
    // Karplus-Strong string, made once per note
    const k = Math.round(f * 10);
    if (this.strings[k]) return this.strings[k];
    const sr = this.ctx.sampleRate,
      n = Math.floor(sr * 1.7),
      b = this.ctx.createBuffer(1, n, sr),
      d = b.getChannelData(0),
      p = Math.floor(sr / f),
      r = new Float32Array(p);
    let lp = 0;
    for (let i = 0; i < p; i++) {
      lp += 0.5 * (Math.random() * 2 - 1 - lp);
      r[i] = lp;
    }
    let j = 0;
    for (let i = 0; i < n; i++) {
      const v = r[j];
      d[i] = v * Math.min(1, i / 60) * Math.min(1, (n - i) / 3000);
      const a = 0.5 * (v + r[(j + 1) % p]);
      r[j] = a * 0.9962;
      j = (j + 1) % p;
    }
    return (this.strings[k] = b);
  }
  note(f, t, v = 0.5, pan = 0) {
    const c = this.ctx,
      s = c.createBufferSource(),
      g = c.createGain();
    s.buffer = this.pluck(f);
    g.gain.value = v;
    s.connect(g);
    if (c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      p.connect(this.music);
      p.connect(this.echo);
    } else {
      g.connect(this.music);
      g.connect(this.echo);
    }
    s.start(t);
  }
  bell(f, t, v = 0.2, d = 1.6, bus = this.sfxB) {
    const c = this.ctx;
    for (const [m, a, dd] of [
      [1, 1, d],
      [2.76, 0.35, d * 0.5],
      [5.4, 0.16, d * 0.25],
    ]) {
      const o = c.createOscillator(),
        g = c.createGain();
      o.frequency.value = Math.min(16000, f * m);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v * a, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dd);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + dd + 0.05);
    }
  }
  sched() {
    // the strings play a small serenade, one bar at a time: in serious scenes, or when no song could be had
    if (!this.ctx || this.ctx.state !== 'running') return;
    const c = this.ctx,
      light = this.trying || this.mood === 'play' || this.mood === 'warm',
      strings =
        this.on &&
        this.songs.tick(c, this.songB, light, SONG[this.low() && !this.trying ? 'low' : 'full']) === 'strings';
    if (this.next < c.currentTime - 1) this.next = c.currentTime + 0.1;
    while (this.next < c.currentTime + 0.5) {
      const m = this.mood,
        hz = (n) => 440 * 2 ** ((n - 69) / 12),
        B = this.bar++,
        G = [
          [43, 55, 59, 62, 67],
          [40, 55, 59, 64, 67],
          [36, 55, 60, 64, 67],
          [38, 54, 57, 62, 66],
        ][B % 4],
        t = this.next;
      const bt = { tense: 0.3, storm: 0.46, soft: 0.56, warm: 0.34 }[m] ?? 0.36;
      const mel = {
        play: [
          [67, 0, 71, 72, 74, 0],
          [76, 0, 74, 71, 67, 0],
          [72, 0, 76, 74, 72, 0],
          [69, 0, 71, 74, 0, 0],
          [79, 0, 76, 74, 71, 0],
          [74, 76, 74, 71, 67, 0],
          [72, 0, 71, 69, 67, 0],
          [69, 71, 69, 66, 0, 0],
        ],
        warm: [
          [79, 0, 78, 74, 71, 0],
          [76, 0, 74, 71, 67, 0],
          [72, 76, 79, 0, 76, 72],
          [78, 0, 74, 69, 74, 0],
          [83, 0, 79, 78, 79, 0],
          [81, 0, 79, 76, 74, 0],
          [76, 79, 84, 0, 83, 79],
          [81, 0, 78, 74, 0, 0],
        ],
      }[m];
      if (strings) {
        if (m === 'tense') {
          const r = [40, 40, 38, 43][B % 4];
          [0, 3, 0, 3, 0, 5].forEach((i, k) =>
            this.note(hz(r + 12 + [0, 0, 7, 10, 12, 15][k]), t + k * bt, k ? 0.13 : 0.26, (k - 2.5) * 0.14),
          );
          if (B % 2) this.note(hz([71, 70, 67, 66][(B >> 1) % 4]), t + 2 * bt, 0.17, 0.3);
        } else if (m === 'storm') {
          const r = [40, 36, 38, 35][B % 4];
          this.note(hz(r), t, 0.34, 0);
          this.note(hz(r + 12), t + bt * 1.5, 0.16, -0.2);
          this.note(hz(r + 7), t + bt * 3, 0.16, 0.2);
          if (B % 2 === 0) this.note(hz([64, 63, 59, 60][(B >> 1) % 4]), t + bt * 4, 0.12, 0.35);
        } else if (m === 'soft') {
          [0, 2, 3, 4].forEach((i, k) => this.note(hz(G[i]), t + k * bt, 0.17, (k - 2) * 0.12));
          if (B % 2 === 0) this.note(hz([74, 71, 72, 69][(B >> 1) % 4]), t + 4 * bt, 0.17, 0.2);
        } else if (m !== 'hush') {
          [0, 2, 3, 4, 3, 2].forEach((i, k) => this.note(hz(G[i]), t + k * bt, k ? 0.22 : 0.4, (k - 2.5) * 0.12));
          (mel?.[B % 8] ?? []).forEach((n, k) => {
            if (n) {
              this.note(hz(n), t + k * bt + 0.012, m === 'warm' ? 0.4 : 0.3, 0.15);
              if (m === 'warm' && k % 2 === 0) this.bell(hz(n + 12), t + k * bt, 0.03, 1.2, this.music);
            }
          });
        }
      }
      this.gusts();
      this.pops();
      if ((this.ambName === 'sunny' || this.ambName === 'morning') && !this.inside && B % 2 === 0)
        this.chirp(t + Math.random() * 2);
      if (this.ambName === 'clear' || this.ambName === 'eye') this.cricket(t + Math.random());
      this.next += bt * 6;
    }
  }
  chirp(t) {
    const c = this.ctx;
    for (let i = 0; i < 2 + Math.random() * 3; i++) {
      const o = c.createOscillator(),
        g = c.createGain(),
        s = t + i * 0.13,
        f = 2900 + Math.random() * 900;
      o.frequency.setValueAtTime(f, s);
      o.frequency.exponentialRampToValueAtTime(f * 1.35, s + 0.05);
      o.frequency.exponentialRampToValueAtTime(f * 0.9, s + 0.09);
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.022, s + 0.02);
      g.gain.linearRampToValueAtTime(0, s + 0.1);
      o.connect(g);
      g.connect(this.ambB);
      o.start(s);
      o.stop(s + 0.12);
    }
  }
  cricket(t) {
    const c = this.ctx;
    for (let i = 0; i < 4; i++) {
      const o = c.createOscillator(),
        g = c.createGain(),
        s = t + i * 0.055;
      o.frequency.value = 4300;
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.012, s + 0.012);
      g.gain.linearRampToValueAtTime(0, s + 0.035);
      o.connect(g);
      g.connect(this.ambB);
      o.start(s);
      o.stop(s + 0.05);
    }
  }
  burst(buf, type, f0, f1, d, v, o = {}) {
    const c = this.ctx,
      t = c.currentTime + (o.at ?? 0),
      s = c.createBufferSource(),
      b = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = buf;
    s.loop = true;
    b.type = type;
    b.Q.value = o.q ?? 0.8;
    b.frequency.setValueAtTime(f0, t);
    b.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + (o.a ?? 0.005));
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    s.connect(b);
    b.connect(g);
    g.connect(this.sfxB);
    s.start(t, Math.random());
    s.stop(t + d + 0.05);
  }
  tone(type, f0, f1, d, v, o = {}) {
    const c = this.ctx,
      t = c.currentTime + (o.at ?? 0),
      s = c.createOscillator(),
      g = c.createGain();
    s.type = type;
    s.frequency.setValueAtTime(f0, t);
    s.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + (o.a ?? 0.006));
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    s.connect(g);
    g.connect(this.sfxB);
    s.start(t);
    s.stop(t + d + 0.03);
  }
  sfx(n, v = 1) {
    if (!this.ctx || !this.on) return;
    const N = this.noise,
      B = this.brown,
      t = this.ctx.currentTime;
    (
      ({
        whoosh2: () => {
          this.burst(N, 'bandpass', 260, 1500, 0.9, 0.42, { a: 0.28, q: 0.8 });
          this.burst(B, 'lowpass', 200, 700, 1.0, 0.8, { a: 0.3 });
        },
        crack: () => {
          this.burst(N, 'highpass', 3200, 700, 0.1, 0.9);
          this.burst(N, 'bandpass', 1800, 300, 0.3, 0.5, { at: 0.05 });
          this.tone('triangle', 300, 70, 0.22, 0.4);
        },
        bang: () => {
          this.burst(N, 'bandpass', 900, 260, 0.5, 1.0, { q: 1.2 });
          this.tone('sine', 120, 38, 0.55, 0.9);
          for (const [f, a] of [
            [410, 0.22],
            [633, 0.16],
            [977, 0.1],
          ])
            this.tone('square', f, f * 0.96, 0.75, a * 0.35);
        },
        buzz: () => {
          this.tone('square', 120, 118, 0.16, 0.16);
          this.tone('square', 120, 118, 0.2, 0.16, { at: 0.24 });
          this.burst(N, 'highpass', 4000, 3000, 0.1, 0.2);
        },
        zap: () => {
          for (let i = 0; i < 6; i++)
            this.burst(N, 'highpass', 5200, 3000, 0.035, 0.28, { at: i * 0.055 + Math.random() * 0.02 });
          this.tone('sawtooth', 98, 96, 0.34, 0.1);
        },
        ouch: () => {
          this.tone('triangle', 620, 240, 0.28, 0.35);
        },
        splash2: () => {
          this.burst(N, 'bandpass', 700, 2400, 0.5, 0.5, { a: 0.03, q: 0.6 });
          this.burst(B, 'lowpass', 500, 160, 0.4, 0.6);
        },
        wade: () => this.burst(N, 'bandpass', 700, 420, 0.3, 0.1 * v, { a: 0.06 }),
        siren: () => {
          for (let i = 0; i < 3; i++) {
            this.tone('triangle', 640, 1150, 0.42, 0.16, { at: i * 0.86, a: 0.05 });
            this.tone('triangle', 1150, 640, 0.42, 0.16, { at: i * 0.86 + 0.43, a: 0.02 });
          }
        },
        honk: () => {
          for (const a of [0, 0.34]) {
            this.tone('sawtooth', 311, 309, 0.24, 0.12, { at: a });
            this.tone('sawtooth', 392, 390, 0.24, 0.12, { at: a });
          }
        },
        rumble: () => {
          this.burst(B, 'lowpass', 120, 60, 3.2, 1.6 * v, { a: 0.4 });
          for (let i = 0; i < 12; i++)
            this.burst(N, 'bandpass', 600 + Math.random() * 900, 300, 0.06, 0.12, {
              at: 0.2 + i * 0.2 + Math.random() * 0.1,
            });
        },
        roar: () => {
          this.burst(B, 'lowpass', 90, 420, 4.8, 1.5 * v, { a: 1.7 });
          this.burst(N, 'bandpass', 260, 900, 4.4, 0.24 * v, { a: 2.1 });
        },
        surf: () => {
          this.burst(N, 'bandpass', 1100, 380, 2.0, 0.34 * v, { a: 0.35 });
          this.burst(B, 'lowpass', 340, 110, 1.8, 0.8 * v, { a: 0.2 });
        },
        clang: () => {
          for (let i = 0; i < 5; i++) this.bell(610 + (i % 2) * 6, t + i * 0.62, 0.2 * v, 1.5);
        },
        slide: () => {
          this.burst(B, 'lowpass', 150, 70, 4.4, 1.7 * v, { a: 0.7 });
          this.burst(N, 'bandpass', 420, 160, 4.0, 0.3 * v, { a: 0.9 });
          for (let i = 0; i < 6; i++)
            this.burst(N, 'highpass', 1800, 900, 0.07, 0.34 * v, { at: 0.3 + i * 0.55 + Math.random() * 0.3 });
        },
        crash: () => {
          this.burst(N, 'bandpass', 2400, 500, 0.45, 0.8);
          for (let i = 0; i < 7; i++)
            this.tone('triangle', 900 + Math.random() * 1600, 500, 0.12, 0.12, { at: 0.04 + i * 0.05 });
          this.tone('sine', 130, 50, 0.3, 0.6);
        },
        firebell: () => {
          for (let i = 0; i < 22; i++) {
            this.bell(i % 2 ? 1568 : 1480, t + i * 0.068, 0.085 * v, 0.3);
            this.burst(N, 'highpass', 5200, 4200, 0.02, 0.05 * v, { at: i * 0.068 });
          }
        },
        drill: () => {
          this.tone('sawtooth', 86, 150, 0.95, 0.075 * v, { a: 0.08 });
          this.tone('square', 172, 300, 0.95, 0.022 * v, { a: 0.08 });
          this.burst(N, 'bandpass', 1500, 2700, 0.95, 0.1 * v, { a: 0.08, q: 1.4 });
        },
        alarm: () => {
          for (let i = 0; i < 3; i++) this.tone('square', 2950, 2945, 0.16, 0.1 * v, { at: i * 0.27 });
        },
        cough: () => {
          for (const a of [0, 0.3, 0.78, 1.05]) {
            this.burst(N, 'bandpass', 900, 420, 0.13, 0.34, { at: a, q: 1.5 });
            this.tone('sawtooth', 240, 130, 0.1, 0.1, { at: a });
          }
        },
        spray: () => {
          this.burst(N, 'bandpass', 2300, 2900, 2.1, 0.15 * v, { a: 0.25, q: 0.7 });
          this.burst(B, 'lowpass', 520, 360, 2.0, 0.3 * v, { a: 0.3 });
        },
        cloth: () => {
          this.burst(N, 'bandpass', 1300, 2300, 0.16, 0.12, { a: 0.04 });
          this.burst(N, 'bandpass', 1700, 900, 0.18, 0.1, { at: 0.14, a: 0.04 });
        },
        gasp: () => this.burst(N, 'bandpass', 900, 2100, 0.28, 0.12, { a: 0.14, q: 1.6 }),
        lock: () => {
          this.burst(N, 'highpass', 2600, 1800, 0.035, 0.3);
          this.tone('square', 520, 360, 0.05, 0.07, { at: 0.07 });
          this.burst(B, 'lowpass', 900, 240, 0.07, 0.7, { at: 0.09 });
        },
        vibe: () => {
          for (const a of [0, 0.34])
            for (let i = 0; i < 5; i++) this.tone('square', 172, 168, 0.03, 0.12, { at: a + i * 0.042 });
        },
        knock: () => {
          for (const a of [0, 0.2, 0.62, 0.82]) {
            this.tone('sine', 210, 110, 0.1, 0.55, { at: a });
            this.burst(N, 'bandpass', 700, 300, 0.05, 0.3, { at: a });
          }
        },
        zip: () => {
          for (let i = 0; i < 14; i++)
            this.burst(N, 'bandpass', 1500 + i * 190, 1800 + i * 190, 0.03, 0.17, { at: i * 0.026, q: 3 });
        },
        static: () => this.burst(N, 'bandpass', 2200, 1300, 0.55, 0.14, { q: 0.6 }),
        jingle: () => [523, 659, 784, 1047].forEach((f, i) => this.bell(f, t + i * 0.11, 0.1, 1.0)),
        match: () => {
          this.burst(N, 'highpass', 2600, 5200, 0.35, 0.26, { a: 0.03 });
        },
        blow: () => this.burst(N, 'bandpass', 900, 400, 0.4, 0.18, { a: 0.06 }),
        door: () => {
          this.burst(B, 'lowpass', 420, 120, 0.22, 0.7);
          this.tone('sawtooth', 220, 330, 0.3, 0.025, { a: 0.08 });
        },
        slam: () => {
          this.burst(B, 'lowpass', 600, 90, 0.3, 1.1);
          this.tone('sine', 110, 46, 0.25, 0.6);
        },
        clank: () => {
          this.tone('square', 720, 690, 0.2, 0.07);
          this.burst(N, 'bandpass', 2600, 1800, 0.06, 0.22);
        },
        can: () => {
          for (const a of [0, 0.1, 0.23]) {
            this.tone('square', 1250, 1180, 0.09, 0.07, { at: a });
            this.burst(N, 'bandpass', 3400, 2500, 0.05, 0.16, { at: a });
          }
        },
        flap: () => {
          for (let i = 0; i < 5; i++) this.burst(N, 'bandpass', 700, 420, 0.07, 0.16, { at: i * 0.1 });
        },
        stamp: () => {
          this.tone('sine', 170, 60, 0.16, 0.7);
          this.burst(B, 'lowpass', 800, 200, 0.1, 0.6);
          [784, 1047].forEach((f, i) => this.bell(f, t + 0.08 + i * 0.07, 0.07, 0.9));
        },
        stampBad: () => {
          this.tone('sine', 150, 55, 0.18, 0.7);
          this.burst(B, 'lowpass', 700, 160, 0.12, 0.6);
          this.tone('triangle', 330, 262, 0.32, 0.12, { at: 0.1 });
        },
        rooster: () => {
          for (const [f, g2, a, d] of [
            [520, 700, 0, 0.14],
            [700, 760, 0.17, 0.12],
            [760, 980, 0.32, 0.22],
            [980, 560, 0.55, 0.55],
          ])
            this.tone('sawtooth', f, g2, d, 0.045, { at: a, a: 0.03 });
        },
        snap: () => {
          this.burst(N, 'highpass', 2500, 900, 0.07, 0.5);
          this.tone('triangle', 520, 120, 0.12, 0.3);
        },
        thud: () => {
          this.tone('sine', 150, 55, 0.18, 0.5);
          this.burst(B, 'lowpass', 500, 120, 0.14, 0.5);
        },
        tap: () => this.tone('sine', 420, 240, 0.05, 0.1 * v),
        step: () => this.burst(N, 'bandpass', 900, 380, 0.05, 0.035 * v),
        splash: () => this.burst(N, 'bandpass', 1400, 600, 0.16, 0.1 * v),
        rip: () => {
          for (let i = 0; i < 6; i++)
            this.burst(N, 'bandpass', 2600 - i * 180, 1800, 0.06, 0.22, { at: i * 0.035, q: 1.6 });
        },
        pop: () => {
          this.tone('sine', 220, 720, 0.09, 0.3);
          this.burst(N, 'highpass', 1400, 3000, 0.12, 0.16);
        },
        whoosh: () => this.burst(N, 'bandpass', 420, 1900, 0.42, 0.16, { a: 0.18, q: 0.9 }),
        catch: () => {
          this.tone('sine', 360, 560, 0.1, 0.25);
          [784, 988, 1175].forEach((f, i) => this.bell(f, t + 0.05 + i * 0.06, 0.07, 0.7));
        },
        thunder: () => {
          this.burst(B, 'lowpass', 240, 50, 2.6, 1.0, { a: 0.12 });
          this.burst(B, 'lowpass', 160, 45, 2.0, 0.7, { at: 0.5, a: 0.2 });
        },
        jeep: () => {
          this.burst(B, 'lowpass', 220, 130, 3.2, 0.9, { a: 1.4 });
          this.tone('sawtooth', 74, 62, 3.0, 0.07, { a: 1.3 });
          this.tone('square', 392, 390, 0.16, 0.05, { at: 0.9 });
          this.tone('square', 494, 492, 0.22, 0.05, { at: 1.1 });
        },
        bark: () => {
          for (const a of [0, 0.22]) {
            this.tone('sawtooth', 520, 230, 0.1, 0.16, { at: a });
            this.burst(N, 'bandpass', 1100, 600, 0.09, 0.14, { at: a, q: 1.4 });
          }
        },
        whine: () => {
          this.tone('sine', 820, 560, 0.42, 0.09, { a: 0.1 });
          this.tone('sine', 760, 520, 0.38, 0.08, { at: 0.55, a: 0.08 });
        },
        creak: () => {
          this.tone('sawtooth', 640, 520, 0.16, 0.03, { a: 0.04 });
          this.tone('sawtooth', 560, 700, 0.14, 0.026, { at: 0.55, a: 0.04 });
        },
        page: () => {
          this.burst(N, 'bandpass', 1600, 4200, 0.2, 0.13, { a: 0.05 });
        },
        tear: () => {
          for (let i = 0; i < 8; i++) this.burst(N, 'bandpass', 3200, 2400, 0.04, 0.13, { at: i * 0.028, q: 2 });
        },
        pick: () => {
          this.bell(659, t, 0.09, 0.5);
          this.bell(988, t + 0.07, 0.08, 0.6);
        },
        note: () => {
          this.bell(1318, t, 0.05, 0.6);
          this.bell(1760, t + 0.08, 0.04, 0.7);
        },
        click: () => this.burst(N, 'highpass', 3000, 2000, 0.03, 0.35),
        ring: () => {
          for (const a of [0, 0.5])
            for (let i = 0; i < 6; i++)
              this.tone('sine', i % 2 ? 1320 : 1100, i % 2 ? 1318 : 1098, 0.05, 0.05, { at: a + i * 0.05 });
        },
        kleng: () => {
          for (let i = 0; i < 6; i++) {
            this.bell(i % 2 ? 988 : 880, t + i * 0.2, 0.17 * v, 0.9);
            this.bell(i % 2 ? 2489 : 2217, t + i * 0.2, 0.05 * v, 0.4);
          }
        },
        glass: () => {
          this.burst(N, 'highpass', 4200, 2600, 0.16, 0.42 * v);
          for (let i = 0; i < 9; i++)
            this.bell(1900 + Math.random() * 2600, t + 0.02 + i * 0.035 + Math.random() * 0.02, 0.055 * v, 0.35);
          this.tone('sine', 160, 70, 0.12, 0.35);
        },
        tama: () => {
          this.bell(784, t, 0.1, 0.6);
          this.bell(1175, t + 0.08, 0.1, 0.9);
        },
        mali: () => {
          this.tone('triangle', 262, 208, 0.16, 0.2);
          this.tone('triangle', 208, 165, 0.22, 0.18, { at: 0.13 });
        },
        hulog: () => {
          this.tone('sine', 210, 96, 0.13, 0.42);
          this.burst(B, 'lowpass', 700, 180, 0.1, 0.5);
        },
        orasan: () => this.tone('square', 1180, 1160, 0.035, 0.05),
        buhos: () => {
          this.burst(N, 'bandpass', 1200, 2600, 0.9, 0.2, { a: 0.1, q: 0.6 });
          this.burst(B, 'lowpass', 700, 420, 0.8, 0.3, { a: 0.1 });
        },
        star: () => [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => this.bell(f, t + i * 0.085, 0.13, 2.4)),
        twinkle: () => this.bell([1047, 1175, 1319, 1568, 1760][Math.floor(Math.random() * 5)], t, 0.055, 1.3),
        warm: () => [392, 494, 587, 784].forEach((f, i) => this.bell(f, t + i * 0.09, 0.08, 1.6)),
        iris: () => this.burst(N, 'bandpass', 600, 1800, 0.35, 0.05, { a: 0.12 }),
      })[n] ?? (() => {})
    )();
  }
  voice(who, text, dur, soft = false) {
    // wordless babble that follows the vowels of the line
    if (!this.ctx || !this.on) return;
    const c = this.ctx,
      P = VOICES[who];
    if (!P) return;
    const ch = text.toLowerCase().replace(/[^a-z .,!?']/g, ''),
      n = Math.max(1, ch.length),
      t0 = c.currentTime + 0.03,
      F = { a: [800, 1250], e: [520, 1850], i: [320, 2300], o: [500, 900], u: [350, 800], y: [320, 2200] },
      q = /\?\s*$/.test(text),
      ex = /!\s*$/.test(text);
    let last = -9;
    let bus = this.voiceB;
    if (P[3] === 'box') {
      bus = this.boxB;
    } else if (P[3] === 'wall') bus = this.wallB;
    const loud = soft ? 0.38 : 1;
    for (let i = 0; i < ch.length; i++) {
      const f = F[ch[i]];
      if (!f || i - last < 2) continue;
      last = i;
      const u = i / n,
        t = t0 + u * dur;
      let p = P[0] * (1 + 0.1 * Math.sin(i * 1.7 + n) + 0.06 * Math.sin(i * 0.53)) * (1 - 0.1 * u);
      if (q && u > 0.72) p *= 1 + (u - 0.72) * 1.3;
      if (ex) p *= 1.08;
      const d = clamp((dur / n) * 2.1, 0.07, 0.15),
        o = c.createOscillator(),
        g = c.createGain();
      o.type = P[3] === 'old' ? 'triangle' : 'sawtooth';
      o.frequency.setValueAtTime(p, t);
      o.frequency.linearRampToValueAtTime(p * (0.94 + 0.1 * Math.sin(i)), t + d);
      if (P[3] === 'old') {
        const v = c.createOscillator(),
          vg = c.createGain();
        v.frequency.value = 6.2;
        vg.gain.value = p * 0.022;
        v.connect(vg);
        vg.connect(o.frequency);
        v.start(t);
        v.stop(t + d + 0.03);
      }
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.9 * P[2] * loud, t + 0.012);
      g.gain.setValueAtTime(0.75 * P[2] * loud, t + d * 0.55);
      g.gain.linearRampToValueAtTime(0, t + d);
      for (let k = 0; k < 2; k++) {
        const b = c.createBiquadFilter();
        b.type = 'bandpass';
        b.frequency.value = f[k] * P[1];
        b.Q.value = k ? 7 : 5;
        const bg = c.createGain();
        bg.gain.value = k ? 0.55 : 1;
        o.connect(b);
        b.connect(bg);
        bg.connect(g);
      }
      g.connect(bus);
      o.start(t);
      o.stop(t + d + 0.02);
    }
  }
}
