// How the mini game and the guide look on the cover, and how a round of sorting is set up. Everything happens at the MRF.
import { framed } from './items.js';
import * as T from 'three';
const S = Math.sin,
  C = Math.cos;
const place = (D) => {
  const W = D.s.place('mrf');
  D.sky('sunny');
  D.music('play');
  return W;
};
// a few things turning in the air over the bins
const juggle = (D, ids, o = {}) => {
  const g = new T.Group(),
    l = ids.map((id) => {
      const m = framed(id, o.k ?? 0.4);
      g.add(m);
      return m;
    });
  D.s.scene.add(g);
  D.s.free.juggle = () => {
    const t = D.s.t;
    l.forEach((m, i) => {
      const u = (i / l.length + t * 0.055) % 1,
        a = Math.PI * (1.04 - 1.08 * u),
        e = Math.min(1, Math.min(u, 1 - u) * 9);
      m.position.set(D.X + C(a) * (o.rx ?? 0.98), (o.y ?? 0.84) + S(a) * (o.ry ?? 0.98), o.z ?? 0.2);
      m.rotation.set(0.15 * S(t * 1.3 + i), t * 0.5 + i, 0.18 * S(t + i * 2));
      m.scale.setScalar(Math.max(0.01, e));
    });
  };
  D.s.free.juggle();
  const kill = D.kill.bind(D);
  D.kill = () => {
    D.s.scene.remove(g);
    kill();
  };
};
const crate = (D, x = 0) => D.put('kahoy', x, 0, -0.32, 0);
export const laroFilm = {
  cover(D) {
    place(D).signs.visible = false;
    ['b', 'r', 't', 's'].forEach((k, i) => {
      D.put('bin_' + k, (i - 1.5) * 0.53, 0, 0.42, 0);
    });
    crate(D);
    D.on({ sweet: [0, -0.32, 0, { mood: 'joy', y: 0.442 }] });
    D.look('sweet', 'cam');
    D.act('sweet', 'cheer', { hold: false });
    juggle(D, ['saging', 'bote', 'tsitsirya', 'bumbilya', 'karton', 'itlog', 'lata', 'tetra', 'baterya'], {
      rx: 0.96,
      ry: 0.86,
      y: 0.98,
      k: 0.36,
    });
    D.cam(D.wide(0, 0.2, { w: 2.42, h: 1.95, y: 0.94, push: 0.02 }));
  },
  play(D) {
    place(D).signs.visible = false;
    crate(D, 0.8);
    /* she stands to one side, so that nothing floats in front of her face */ D.on({
      sweet: [0.8, -0.32, -0.12, { mood: 'happy', y: 0.442 }],
    });
    D.look('sweet', 'cam');
    D.cam(D.full('sweet', { w: 1.5, h: 1.45, y: 0.55 }));
  },
  async done(D, g) {
    D.look('sweet', 'cam');
    for (const k of 'brts') {
      const b = D.s.props['bin_' + k];
      if (b?.visible) b.userData.openT = g.dahon > 1 ? 1 : 0;
    }
    D.cam(D.wide(0, 0, { w: 2.25, h: 1.9, y: 0.92, push: 0.02 }), 0.7);
    D.mood('sweet', g.dahon ? 'joy' : 'happy');
    D.act('sweet', g.dahon > 1 ? 'cheer' : 'nod');
    await D.say(
      {
        who: 'sweet',
        mood: 'happy',
        say: [
          'Huwag susuko! Mas madali na ito sa susunod.',
          'Magandang simula! Isa pa?',
          'Ang galing mo! Kaunti na lang, SWEETizen ka na!',
          'Swabe! Certified SWEETizen ka na!',
        ][g.dahon],
      },
      { shot: null, act: g.dahon > 1 ? 'yay' : 'talkB' },
    );
  },
};
export const gabayFilm = {
  cover(D) {
    place(D).signs.visible = false;
    ['b', 'r', 't', 's'].forEach((k, i) => D.put('bin_' + k, (i - 1.5) * 0.53, 0, -0.62, 0));
    D.on({ sweet: [-0.42, 0.22, 0.35, { mood: 'happy' }], you: [0.46, 0.18, -0.45, { mood: 'happy' }] });
    D.give('clip', 'you', { both: true, gap: 0.08, y: 0.6, z: 0.22, rx: -0.6 });
    D.look('sweet', 'you');
    D.look('you', 'sweet');
    D.act('sweet', 'talkB', { hold: true });
    D.cam(D.wide(0, 0, { w: 2.42, h: 1.62, y: 0.8, push: 0.03 }));
  },
};
