// Ang paghihiwalay: one thing at a time floats over a row of bins. Drag it with a finger, or tap a bin.
// The stories use it with a family's pails, and the mini game with the school's bins.
import * as T from 'three';
import { basura, URI, SUB, GAWA, framed } from './items.js';
import { iconSVG } from './bins.js';
import { damp, lerp, clamp, smooth } from './mat.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos,
  V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  W = V();
export const shuffle = (l, r = Math.random) => {
  const a = l.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// little leaves and sparks that jump out of a bin
class Bits {
  constructor(scene, n = 40) {
    this.n = n;
    const g = new T.CircleGeometry(0.03, 5);
    this.o = new T.InstancedMesh(
      g,
      new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide, toneMapped: false }),
      n,
    );
    this.o.frustumCulled = false;
    this.o.renderOrder = 8;
    const c = new T.Color();
    this.l = Array.from({ length: n }, (_, i) => {
      this.o.setColorAt(i, c.set('#fff'));
      return { t: 9, p: V(), v: V(), s: 1, w: 0 };
    });
    this.i = 0;
    this.q = new T.Object3D();
    this.o.visible = false;
    scene.add(this.o);
    this.scene = scene;
  }
  go(x, y, z, cs, n = 14, k = 1) {
    const c = new T.Color();
    for (let j = 0; j < n; j++) {
      const i = this.i++ % this.n,
        b = this.l[i],
        a = Math.random() * 6.28,
        u = 0.5 + Math.random();
      b.t = 0;
      b.d = 0.65 + Math.random() * 0.35;
      b.p.set(x + (Math.random() - 0.5) * 0.2, y, z + 0.05);
      b.v.set(C(a) * u * 0.9 * k, (1.7 + Math.random() * 1.3) * k, 0.3 + S(a) * 0.4);
      b.s = 0.7 + Math.random() * 0.8;
      b.w = (Math.random() - 0.5) * 14;
      this.o.setColorAt(i, c.set(cs[j % cs.length]));
    }
    this.o.instanceColor.needsUpdate = true;
    this.o.visible = true;
  }
  update(dt) {
    if (!this.o.visible) return;
    let on = false;
    this.l.forEach((b, i) => {
      b.t += dt;
      const u = b.t / (b.d ?? 1);
      if (u < 1) {
        on = true;
        b.v.y -= 5.2 * dt;
        b.p.addScaledVector(b.v, dt);
        this.q.position.copy(b.p);
        this.q.rotation.set(b.w * b.t * 0.6, b.w * b.t, b.w * b.t * 0.4);
        this.q.scale.setScalar(b.s * (1 - u * u));
      } else this.q.scale.setScalar(0.0001);
      this.q.updateMatrix();
      this.o.setMatrixAt(i, this.q.matrix);
    });
    this.o.instanceMatrix.needsUpdate = true;
    this.o.visible = on;
  }
  end() {
    this.scene.remove(this.o);
    this.o.geometry.dispose();
    this.o.material.dispose();
  }
}
const CLUE = {
  kompost: 'Galing ito sa halaman o itlog. Puwede itong maging pataba.',
  patulo: 'Basa ito at madaling bumaho. Paano ito hindi lalangawin?',
  banlaw: 'May natira pang laman. Paano ito lilinis?',
  tupi: 'Malinis ito, pero malaki. Paano ito liliit?',
  itali: 'Hindi na ito magagamit. Paano ito hindi kakalat?',
  ipon: 'May potential pa ito. Paano ito hindi babaho?',
  tawag: 'Delikado ito para sa bata.',
};
const I = (d, f = 'none') =>
  `<svg viewBox="0 0 24 24" fill="${f}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
export const GAWA_ICON = {
  kompost: I('M12 21v-9M12 12C5 12 4 7 4 4c5 0 8 2 8 8zM12 14c0-5 3-7 8-7 0 4-2 7-8 7z'),
  patulo: I('M5 9h14M7 9l1 6h8l1-6M12 18.500v2.500M8.500 18v1.500M15.500 18v1.500M9 6c1-2 5-2 6 0'),
  banlaw: I('M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9.500 14.500c0 1.600 1 2.700 2.500 3'),
  tupi: I('M4 7l8-3 8 3-8 3zM4 12l8 3 8-3M4 17l8 3 8-3'),
  itali: I('M9 8C6 9 4 13 4 16c0 3.500 3 5 8 5s8-1.500 8-5c0-3-2-7-5-8M9 8h6M9.500 8L8 3l4 2 4-2-1.500 5'),
  ipon: I('M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6M12 3v11M7.500 10l4.500 4.500 4.500-4.500'),
  tawag: I(
    'M8 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 2.500-6 5.500-6s5.500 2 5.500 6M16.500 8.500a5 5 0 0 1 0 5M19.500 6a9 9 0 0 1 0 10',
  ),
};

// o: { items, bins, style, at: [x, z], gap, game, care, secs, auto, sub, uri, tama(id), bakit(id), react(kind, item), hint, line }
// sub: a residual thing gets one more question, whether it still has potential. Then it goes into the sack or into the bin
export async function sortRound(D, ui, audio, o) {
  const U = o.uri ?? URI,
    saan = (id) => o.tama?.(id) ?? basura(id).uri;
  const st = D.s,
    X = D.X,
    bins = o.bins,
    n = bins.length,
    gap = o.gap ?? (o.style === 'balde' ? 0.47 : 0.52),
    [ax, az] = o.at ?? [0, 0.2],
    canvas = st.r.domElement,
    land = () => innerWidth > innerHeight && innerHeight <= 560;
  const xs = bins.map((_, i) => ax + (i - (n - 1) / 2) * gap),
    B = bins.map((k, i) => D.put((o.style ?? 'bin') + '_' + k, xs[i], 0, az, 0)),
    mouth = B[0].userData.mouth;
  const G = { hv: 1, cy: 1, d: 6 },
    fov = 30,
    tn = Math.tan((fov * PI) / 360),
    goal = {
      name: 'sort',
      w: null,
      need: () => n * gap + 0.06,
      h: 1.56,
      fov,
      push: 0,
      exact: true,
      fn: (p, t, d, cam) => {
        const f = Math.max(0.3, 1 - cam.top - cam.bot);
        G.hv = tn * d * f;
        G.cy = G.hv - 0.1;
        G.d = d;
        t.set(X + ax, G.cy, az);
        p.set(X + ax, G.cy + d * 0.085, az + d);
      },
    };
  const bits = new Bits(st.scene),
    out = { first: {}, wrong: [], right: 0, total: 0, streak: 0, best: 0, acts: {} };
  let thing = null,
    held = null,
    hover = -1,
    lastX = '',
    left = o.secs ?? 0,
    over = false,
    tick = 9,
    spin = 0;
  const restY = () => (land() ? Math.min(1.24, G.cy + G.hv - 0.3) : Math.min(o.top ?? 1.86, G.cy + G.hv - 0.44)),
    size = () => (land() ? 0.42 : 0.62),
    rest = () => V(X + ax, restY(), az + 0.46);
  const pos = V(),
    to = V(),
    vel = V();
  let mode = 'none',
    hov = null; // none, rest, drag, fly. hov: where it waits during the second question
  st.free.sorting = (dt) => {
    bits.update(dt);
    if (over) return;
    if (o.secs && ui.pend && !ui.covered) {
      left -= dt;
      const q = Math.ceil(left);
      if (q !== tick) {
        tick = q;
        o.clock?.(Math.max(0, q));
        if (q <= 5 && q > 0) audio.sfx('orasan');
      }
      if (left <= 0 && mode !== 'fly') {
        over = true;
        ui.give({ time: true });
      }
    }
    if (thing && mode !== 'fly') {
      const r = hov ?? rest(),
        k = mode === 'drag' ? 26 : hov ? 7 : 9;
      if (mode === 'rest') {
        to.copy(r);
        to.y += 0.018 * S(st.t * 2.1);
      }
      W.copy(pos);
      pos.set(damp(pos.x, to.x, k, dt), damp(pos.y, to.y, k, dt), damp(pos.z, to.z, k, dt));
      vel.copy(pos).sub(W).divideScalar(Math.max(dt, 0.001));
      thing.position.copy(pos);
      spin += dt;
      const s0 = size() * (hov ? 0.72 : 1),
        near = mode === 'drag' ? lerp(1, 0.72, smooth(mouth + 0.75, mouth + 0.2, pos.y)) : 1;
      thing.scale.setScalar(damp(thing.scale.x, s0 * near, 12, dt));
      thing.rotation.set(
        damp(thing.rotation.x, clamp(-vel.y * 0.05, -0.3, 0.3), 8, dt),
        mode === 'rest' ? 0.42 * S(spin * 0.9) : damp(thing.rotation.y, 0, 6, dt),
        damp(thing.rotation.z, clamp(-vel.x * 0.12, -0.5, 0.5), 10, dt),
      );
    }
    B.forEach((b, i) => {
      b.userData.openT = b.userData.stay || i === hover ? 1 : 0;
    });
    if (st.cam.ez) return;
    const l = xs.map((x) => {
        W.set(X + x, 0.2, az + 0.18).project(st.camera);
        return (W.x * 0.5 + 0.5) * innerWidth;
      }),
      key = l.map((x) => x.toFixed(0)).join();
    if (key !== lastX) {
      lastX = key;
      ui.sortPlace(l, n > 1 ? Math.abs(l[1] - l[0]) : 160);
    }
  };
  // --- fingers
  const at = (e, z) => {
    const q = W.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, 0.5)
        .unproject(st.camera)
        .sub(st.camera.position),
      k = (z - st.camera.position.z) / q.z;
    return V(st.camera.position.x + q.x * k, st.camera.position.y + q.y * k, z);
  };
  const over1 = (p, tap) => {
    const x = p.x - X;
    let i = 0;
    xs.forEach((q, j) => {
      if (Math.abs(q - x) < Math.abs(xs[i] - x)) i = j;
    });
    return Math.abs(xs[i] - x) < gap * 0.62 && p.y < mouth + (tap ? 0.12 : 0.44) ? i : -1;
  };
  let acting = false,
    reading = false,
    off = V(),
    down = null;
  const ready = () => !!ui.pend && !ui.covered && mode !== 'fly' && !acting && !reading;
  const pd = (e) => {
    if (reading && ui.pend && !ui.covered) {
      ui.give({ next: true });
      return;
    }
    if (!ready() || !thing) return;
    const p = at(e, az + 0.46),
      r = size();
    down = { x: e.clientX, y: e.clientY, id: e.pointerId };
    if (Math.hypot(p.x - pos.x, p.y - pos.y) < r * 0.78) {
      mode = 'drag';
      held = e.pointerId;
      off = V(pos.x - p.x, pos.y - p.y, 0);
      to.copy(pos);
      audio.sfx('tap');
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        /* fine without it */
      }
      canvas.style.cursor = 'grabbing';
    }
  };
  const pm = (e) => {
    if (mode === 'drag' && e.pointerId === held) {
      const p = at(e, az + 0.46);
      to.set(p.x + off.x, Math.max(mouth * 0.55, p.y + off.y), az + 0.46);
      const i = over1(to);
      if (i !== hover) {
        hover = i;
        if (i >= 0) audio.sfx('tap', 0.6);
      }
    } else if (!e.buttons && ready() && thing) {
      const p = at(e, az + 0.46);
      canvas.style.cursor =
        Math.hypot(p.x - pos.x, p.y - pos.y) < size() * 0.78
          ? 'grab'
          : over1(at(e, az + 0.18), true) >= 0
            ? 'pointer'
            : '';
    }
  };
  const pu = (e) => {
    if (mode === 'drag' && e.pointerId === held) {
      held = null;
      canvas.style.cursor = '';
      const i = hover;
      hover = -1;
      mode = 'rest';
      if (i >= 0 && ready()) ui.give({ bin: bins[i] });
      down = null;
      return;
    }
    if (down && down.id === e.pointerId && ready() && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 14) {
      const i = over1(at(e, az + 0.18), true);
      if (i >= 0) ui.give({ bin: bins[i] });
    }
    down = null;
  };
  const pc = () => {
      if (mode === 'drag') {
        mode = 'rest';
        hover = -1;
        held = null;
      }
      down = null;
    },
    key = (e) => {
      if (ui.covered || e.ctrlKey || e.metaKey || e.altKey) return;
      const i = +e.key - 1;
      if (acting) {
        const b = document.querySelectorAll('#sa [data-act]')[i];
        if (b) {
          e.preventDefault();
          b.click();
        }
        return;
      }
      if (i >= 0 && i < n && ready()) {
        e.preventDefault();
        ui.give({ bin: bins[i] });
      }
    };
  canvas.addEventListener('pointerdown', pd);
  canvas.addEventListener('pointermove', pm);
  addEventListener('pointerup', pu);
  addEventListener('pointercancel', pc);
  addEventListener('keydown', key);
  canvas.style.touchAction = 'none';
  ui.onBin = (k) => {
    if (ready()) ui.give({ bin: k });
  };
  const end = () => {
    canvas.removeEventListener('pointerdown', pd);
    canvas.removeEventListener('pointermove', pm);
    removeEventListener('pointerup', pu);
    removeEventListener('pointercancel', pc);
    removeEventListener('keydown', key);
    canvas.style.touchAction = '';
    canvas.style.cursor = '';
    ui.onBin = null;
    delete st.free.sorting;
    bits.end();
    if (thing) st.scene.remove(thing);
    for (const id of ['tubig', 'puti', 'kahon']) if (o.care) D.hide(id);
    if (o.sub) D.hide('ipunan');
  };
  const fly = async (i, inn) => {
    // along an arc to a bin: in, or against a closed lid and back
    mode = 'fly';
    const b = B[i],
      a = pos.clone(),
      s0 = thing.scale.x,
      u = b.userData,
      top = V(X + xs[i], mouth + (inn ? 0.3 : 0.16), az + (inn ? 0.02 : 0.16));
    audio.sfx('whoosh', 0.7);
    if (inn) {
      u.stay = true;
      await D.each(o.auto ? 0.26 : 0.34, (t) => {
        const e = smooth(0, 1, t);
        thing.position.lerpVectors(a, top, e);
        thing.position.y += 0.22 * 4 * t * (1 - t);
        thing.scale.setScalar(lerp(s0, 0.34, e));
        thing.rotation.z = 0.5 * S(e * PI) * (i < n / 2 ? 1 : -1);
      });
      await D.each(0.16, (t) => {
        thing.position.y = lerp(top.y, mouth - 0.1, t * t);
        thing.scale.setScalar(lerp(0.34, 0.22, t));
      });
      thing.visible = false;
      u.stay = false;
      u.bump(1);
      audio.sfx('hulog');
    } else {
      await D.each(0.3, (t) => {
        const e = smooth(0, 1, t);
        thing.position.lerpVectors(a, top, e);
        thing.position.y += 0.16 * 4 * t * (1 - t);
        thing.scale.setScalar(lerp(s0, 0.36, e));
      });
      u.bump(0.6);
      audio.sfx('mali');
      pos.copy(top);
      const c = top.clone(),
        r = rest();
      await D.each(0.42, (t) => {
        const e = 1 - (1 - t) ** 2;
        thing.position.lerpVectors(c, r, e);
        thing.position.y += 0.3 * 4 * t * (1 - t);
        thing.scale.setScalar(lerp(0.36, size(), e));
        thing.rotation.z = -6.28 * e * (i < n / 2 ? 1 : -1);
      });
      thing.rotation.z = 0;
      pos.copy(r);
      to.copy(r);
      vel.set(0, 0, 0);
      mode = 'rest';
    }
  };
  // a residual thing: can it still be saved up? The picture moves closer to the black bin, and a sack appears beside it. Gives back whether the first answer was right
  const hati = async (i, it) => {
      const k = it.may ? 'may' : 'wala',
        sx = xs[i] - 0.4,
        sz = az + 0.26,
        bin = B[i].userData,
        cx = xs[i] - 0.19,
        sako = D.put('ipunan', sx, 0, sz, 0.14),
        su = sako.userData;
      su.k = 0.01;
      hov = V(X + cx, mouth + (land() ? 0.42 : 0.62), az + 0.4);
      mode = 'rest';
      bin.stay = true;
      acting = true;
      D.cam(
        {
          name: 'sort2',
          w: null,
          need: () => 1.16,
          h: mouth + 1.06,
          fov,
          push: 0,
          exact: true,
          fn: (p, t, d, cam) => {
            const f = Math.max(0.3, 1 - cam.top - cam.bot),
              y = tn * d * f - 0.08;
            t.set(X + cx, y, az);
            p.set(X + cx, y + d * 0.1, az + d);
          },
        },
        0.5,
      );
      ui.sortHint(null, 'hint', false);
      ui.sortSay('ask', it.name, 'Residual nga ito.');
      ui.sortActs(
        ['may', 'wala'].map((a) => ({ id: a, name: SUB[a].name, icon: iconSVG(a), c: SUB[a].c, c2: SUB[a].c2 })),
        'May potential pa ba ito?',
        'hati',
      );
      D.wait(0.18)
        .then(() => {
          audio.sfx('pop');
          D.each(0.32, (t) => {
            su.k = Math.max(0.01, smooth(0, 1, t) + 0.16 * S(t * PI));
          });
        })
        .catch(() => {});
      let first = true;
      for (;;) {
        const v = await ui.wait();
        D.ok();
        if (!v.act) continue;
        if (v.act === k) break;
        first = false;
        audio.sfx('mali');
        o.react?.('no', it);
        ui.sortSay('no', 'Isipin ulit.', SUB[k].clue);
        for (const b of document.querySelectorAll('#sa [data-act]')) if (b.dataset.act === v.act) b.disabled = true;
      }
      su.k = 1;
      const a = pos.clone(),
        s0 = thing.scale.x;
      if (k === 'wala') await fly(i, true);
      else {
        mode = 'fly';
        const top = V(X + sx, 0.43 + 0.3, sz + 0.02);
        audio.sfx('whoosh', 0.7);
        await D.each(0.32, (t) => {
          const e = smooth(0, 1, t);
          thing.position.lerpVectors(a, top, e);
          thing.position.y += 0.2 * 4 * t * (1 - t);
          thing.scale.setScalar(lerp(s0, 0.27, e));
          thing.rotation.z = -0.5 * S(e * PI);
        });
        await D.each(0.16, (t) => {
          thing.position.y = lerp(top.y, 0.36, t * t);
          thing.scale.setScalar(lerp(0.27, 0.2, t));
        });
        thing.visible = false;
        su.bump(1);
        audio.sfx('hulog');
      }
      hov = null;
      D.ok();
      audio.sfx('tama');
      bits.go(
        X + (k === 'may' ? sx : xs[i]),
        k === 'may' ? 0.48 : mouth + 0.05,
        k === 'may' ? sz : az,
        [SUB[k].c, '#ffd23c', '#8bdc5c', '#ffffff'],
        first ? 16 : 8,
      );
      return [first, k];
    },
    balik = async () => {
      B.forEach((b) => {
        b.userData.stay = false;
      });
      const su = st.props.ipunan?.userData;
      acting = false;
      ui.sortActs(null);
      D.cam(goal, 0.5);
      await D.each(0.22, (t) => {
        if (su) su.k = Math.max(0.01, 1 - t);
      });
      D.hide('ipunan');
    };
  const swap = (m) => {
      const s = thing.scale.x;
      st.scene.remove(thing);
      thing = m;
      thing.scale.setScalar(s);
      thing.position.copy(pos);
      st.scene.add(thing);
    },
    inFrame = (id, k, y) => {
      const g = D.s.thing(id);
      st.hide(id);
      const w = new T.Group(),
        c = g.clone(true);
      c.visible = true;
      c.position.set(0, -y * k, 0);
      c.rotation.set(0, 0, 0);
      c.scale.setScalar(k);
      w.add(c);
      return w;
    };
  const read = async (t) => {
    const v = ui.voice?.('sweet', t);
    reading = true;
    try {
      await Promise.race([D.hold(v ? 60 : ui.readTime(t) * 0.86), ui.wait(), ...(v ? [v] : [])]);
    } finally {
      reading = false;
      ui.pend = null;
      if (v) ui.hushVoice?.();
    }
  }; // until it has been read, or the picture or the button is tapped
  try {
    ui.sortOpen(bins, { game: o.game, uri: U, hint: o.hint ?? 'Hilahin, o pindutin ang lalagyan' });
    if (o.show !== false) D.cam(goal, o.ease ?? 0.7);
    const list = o.items;
    let k = 0;
    const dots = list.map(() => '');
    for (;;) {
      if (o.secs ? over : k >= list.length) break;
      const id = o.secs ? o.next() : list[k],
        it = basura(id),
        t = saan(id),
        why = o.bakit?.(id) ?? it.why;
      k++;
      out.total++;
      if (thing) st.scene.remove(thing);
      thing = framed(id, 1);
      thing.scale.setScalar(0.01);
      spin = Math.random() * 6;
      pos.copy(rest());
      pos.y += 0.35;
      to.copy(rest());
      mode = 'rest';
      st.scene.add(thing);
      D.sfx('pop');
      o.show1?.(it, k);
      let tries = 0,
        done = false;
      const count = o.secs ? `Score: ${out.right}` : `${k} sa ${list.length}`,
        card = (line) => {
          ui.voice?.('sweet', it.name + '. ' + line);
          ui.sortItem({
            name: it.name,
            count,
            line,
            dots: o.secs ? null : dots.map((d, i) => (i === k - 1 ? 'cur' : d)),
          });
        };
      if (o.auto) {
        card('Replay');
        await D.wait(0.45);
        D.ok();
        await fly(bins.indexOf(t), true);
        D.ok();
        dots[k - 1] = 'ok';
        bits.go(X + xs[bins.indexOf(t)], mouth + 0.05, az, [U[t].c, '#ffd23c', '#8bdc5c'], 8, 0.8);
        continue;
      }
      if (o.care && it.gawa) {
        // first: what should be done with it before it goes into a bin?
        const g = it.gawa,
          opts = shuffle([g, ...shuffle(GAWA[g].off).slice(0, 2)]);
        let first = true;
        acting = true;
        card('Paano ito hahawakan?');
        ui.sortActs(opts.map((a) => ({ id: a, name: GAWA[a].name, icon: GAWA_ICON[a] })));
        for (;;) {
          const v = await ui.wait();
          D.ok();
          if (!v.act) continue;
          if (v.act === g) {
            if (first) {
              out.acts[id] = true;
              out.right++;
            }
            out.total += first ? 1 : 0;
            break;
          }
          if (first) {
            first = false;
            out.total++;
            out.wrong.push({ id, act: v.act });
          }
          audio.sfx('mali');
          o.react?.('no', it);
          ui.sortSay('no', 'Isipin ulit.', CLUE[g]);
          for (const b of document.querySelectorAll('#sa [data-act]')) if (b.dataset.act === v.act) b.disabled = true;
        }
        ui.sortActs(null);
        acting = false;
        ui.sortSay('ok', GAWA[g].name, GAWA[g].yes);
        audio.sfx('tama');
        o.react?.('ok', it);
        mode = 'rest';
        await gawa(g);
        D.ok();
        await read(GAWA[g].yes);
        D.ok();
        card('Ngayon, saang lalagyan?');
      } else card(o.line ?? 'Saan ito itatapon?');
      while (!done) {
        const v = await ui.wait();
        D.ok();
        if (v.time) break;
        if (!v.bin) continue;
        const i = bins.indexOf(v.bin);
        if (!(id in out.first)) out.first[id] = v.bin;
        if (v.bin === t) {
          if (o.sub && t === 't') {
            // the second question
            const [first, k2] = await hati(i, it),
              ok = first && !tries;
            if (ok) {
              out.right++;
              out.streak++;
              out.best = Math.max(out.best, out.streak);
            } else out.streak = 0;
            if (!first && !tries) {
              out.first[id] = 't!';
              out.wrong.push({ id, bin: 't' });
            }
            dots[k - 1] = ok ? 'ok' : 'late';
            o.react?.(ok ? 'ok' : 'late', it);
            for (const b of document.querySelectorAll('#sa [data-act]')) {
              b.disabled = true;
              b.classList.toggle('yes', b.dataset.act === k2);
            }
            ui.sortSay('ok', 'Tama! ' + SUB[k2].name, why, true);
            await read(why);
            D.ok();
            await balik();
            D.ok();
            done = true;
            continue;
          }
          if (!tries) {
            out.right++;
            out.streak++;
            out.best = Math.max(out.best, out.streak);
          }
          dots[k - 1] = tries ? 'late' : 'ok';
          ui.sortHint(null, 'hint', false);
          ui.sortHint(v.bin, 'yes');
          await fly(i, true);
          D.ok();
          audio.sfx('tama');
          bits.go(X + xs[i], mouth + 0.05, az, [U[t].c, '#ffd23c', '#8bdc5c', '#ffffff'], tries ? 8 : 16);
          o.react?.(tries ? 'late' : 'ok', it);
          ui.sortSay('ok', 'Tama! ' + (U[t].ulo ?? U[t].name), why, !o.secs);
          if (!o.secs) {
            await read(why);
            D.ok();
          } else await D.wait(0.42);
          D.ok();
          ui.sortHint(v.bin, 'yes', false);
          done = true;
        } else {
          if (!tries) {
            out.wrong.push({ id, bin: v.bin });
            out.streak = 0;
          }
          tries++;
          ui.sortHint(v.bin, 'no');
          o.react?.('no', it);
          await fly(i, false);
          D.ok();
          ui.sortSay('no', 'Hindi rito.', U[t].clue);
          ui.sortHint(v.bin, 'no', false);
          if (o.secs) {
            const j = bins.indexOf(t);
            ui.sortSay('no', `Sa ${U[t].name} ito.`, U[t].clue);
            ui.sortHint(t, 'hint');
            await D.wait(0.75);
            D.ok();
            await fly(j, true);
            D.ok();
            ui.sortHint(null, 'hint', false);
            done = true;
          } else if (tries >= 2) {
            ui.sortHint(t, 'hint');
            B[bins.indexOf(t)].userData.bump(1.2);
          }
        }
      }
    }
    if (thing) thing.visible = false;
    if (!o.secs) await D.wait(o.auto ? 0.4 : 0.25);
    D.ok();
    return out;
  } finally {
    end();
  }
  // each way of handling has its own small moment
  async function gawa(g) {
    const r = rest(),
      cs = {
        kompost: ['#6cae48', '#c98536', '#8b5a2f'],
        patulo: ['#5cc3ff', '#ffffff'],
        banlaw: ['#5cc3ff', '#ffffff', '#bfeaf7'],
        tupi: ['#ffd23c', '#ffffff'],
        itali: ['#ffffff', '#ffd23c'],
        ipon: ['#5cc3ff', '#ffffff', '#8bdc5c'],
        tawag: ['#ff9a2e', '#ffd23c'],
      }[g];
    if (g === 'banlaw' || g === 'patulo' || g === 'ipon') {
      audio.sfx('buhos');
      D.put('tubig', ax, r.y + (g === 'patulo' ? -0.16 : 0.12), az + 0.5, 0);
      await D.wait(g === 'banlaw' ? 1.0 : 0.8);
      D.hide('tubig');
    }
    if (g === 'tupi') {
      audio.sfx('page');
      const c = thing.children[0],
        y = c.scale.y;
      await D.each(0.45, (t) => {
        c.scale.y = y * lerp(1, 0.42, smooth(0, 1, t));
      });
    }
    if (g === 'itali') {
      audio.sfx('rip');
      await D.each(0.22, (t) => thing.scale.setScalar(size() * (1 - 0.5 * t)));
      swap(inFrame('puti', 2.2, 0.17));
    }
    if (g === 'tawag') {
      await o.adult?.();
      D.ok();
      audio.sfx('cloth');
      await D.each(0.22, (t) => thing.scale.setScalar(size() * (1 - 0.5 * t)));
      const m = inFrame('kahon', 2.0, 0.13);
      swap(m);
    }
    if (g === 'kompost') audio.sfx('flap');
    bits.go(r.x, r.y, r.z, cs, 14, 0.7);
  }
}
