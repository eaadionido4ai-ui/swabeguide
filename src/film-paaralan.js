// Ang pag-arte sa Ang Baradong Kanal. Every line of stories/story-paaralan.js has a place here, in the same order.
// Distances are in meters from the middle of each set; a line with no cue of its own is staged by the director.
import { run, brisk, S, PI, KINDS, toYou, cut, mood } from './acts.js';
import { SET } from './mga-set.js';
const { field, silid, mrf } = SET;

const G = [7.45, -3.86],
  kids3 = ['you', 'tonton', 'isay'];
// the loose litter near the gate; one piece at a time can be picked up
const kalat = (D, x = 7.64, z = -3.16, k = 0.84) => {
  const p = D.put('kalat', x, 0.006, z, 0);
  p.scale.setScalar(k);
  p.children.forEach((c) => (c.visible = true));
  return p;
};
const pulutin = (D, p, to, sec = 0.42) => {
  let q = Promise.resolve();
  p.children.forEach((c) => {
    q = q.then(() => {
      D.ok();
      const a = c.position.clone(),
        b = p.worldToLocal(D.V(...to));
      D.sfx('pick');
      return D.each(sec, (u) => {
        c.position.lerpVectors(a, b, u);
        c.position.y += 0.9 * u * (1 - u);
        if (u >= 1) {
          c.visible = false;
          c.position.copy(a);
        }
      });
    });
  });
  return D.mute(q);
};
// a room with only the things a scene needs
const bakante = (D, ...a) => {
  const W = silid(D, ...a);
  W.desks.forEach((d) => (d.visible = false));
  W.chairs.forEach((d) => (d.visible = false));
  W.notes.visible = W.bags.visible = false;
  return W;
};
const mahaba = (D, z = 0.2) => {
  const W = D.s.W;
  [0, 1].forEach((i) => {
    W.desks[i].visible = true;
    W.desks[i].position.set(-0.39 + i * 0.78, 0, z);
  });
  return 0.665;
};
const labas = (D, x, z) => D.V(x, 0.3, z);
// the canal: how high the water stands, and what blocks the grate
const patak = (D) => {
  let t = 0;
  D.s.free.patak = (dt) => {
    t -= dt;
    if (t < 0 && D.s.W.bahaK > 0.1) {
      t = 0.09;
      const a = Math.random() * 6.28,
        r = Math.sqrt(Math.random()) * D.s.W.bahaK;
      D.s.rings.add(D.X + 7.35 + Math.cos(a) * r * 2.2, 0.062, -3.35 + S(a) * r * 0.95, 0.1 + 0.1 * Math.random());
    }
  };
};
const kanal = (D, s, k) => {
  const W = D.s.W;
  W.baha(k, true);
  patak(D);
  W.lutang.visible = !!s.flags.iwan;
  if (s.flags.iwan) D.put('bara', G[0] - 0.1, 0.05, G[1] + 0.08, 0.1).scale.setScalar(1.15);
  else {
    D.put('sanga', G[0] - 0.35, 0.05, G[1] + 0.05, 0.15).scale.setScalar(1.25);
    D.put('sanga#2', G[0] + 0.4, 0.05, G[1] + 0.02, -0.4).scale.setScalar(1.1);
  }
};
const alisin = async (D) => {
  // Mang Tino pulls the blockage out with a long rake
  const c = D.A('tino');
  D.give('kalaykay', 'tino', { both: true, gap: 0.16, y: 0.98, z: 0.36, rx: -0.55, off: [0, 0, 0.02] });
  const h = [c.holdR, c.holdL],
    z0 = h.map((q) => q.z),
    y0 = h.map((q) => q.y);
  D.s.free.rake = () => {
    const k = S(D.s.t * 3.4);
    h.forEach((q, i) => {
      q.z = z0[i] + 0.1 * k;
      q.y = y0[i] + 0.05 * k;
    });
  };
};

export default {
  cover(D) {
    field(D);
    D.s.W.people('recess');
    D.on({
      teacher: [-0.8, -0.62, 0.3, { mood: 'happy' }],
      you: [-0.3, 0.08, 0.12, { mood: 'happy' }],
      tonton: [0.22, 0.02, -0.1, { mood: 'grin' }],
      isay: [0.8, 0.1, -0.32, { mood: 'happy' }],
    });
    D.look('teacher', 'you');
    D.look('you', 'cam');
    D.look('isay', 'cam');
    D.look('tonton', 'cam');
    D.give('w_bote', 'you', { hand: 'R' });
    D.act('isay', 'wave', { hold: true });
    D.cam(D.wide(0.02, 0, { w: 2.45, h: 1.75, y: 0.86, push: 0.03 }));
  },
  scenes: {
    // ------------------------------------------------ Lunes, 9:30 AM
    recess: (() => {
      const upo = (D) => {
        D.put('bangko', -0.3, 0, -0.42);
        D.on({
          you: [-0.62, -0.38, 0.35, { low: ['sit', { h: 0.33 }], mood: 'happy' }],
          tonton: [0.02, -0.38, -0.05, { low: ['sit', { h: 0.33 }], mood: 'happy' }],
          isay: [0.78, -0.1, -0.55, { mood: 'happy' }],
        });
      };
      return {
        near: 'isay',
        set(D) {
          field(D);
          D.s.W.people('recess');
          D.put('palamigan', -1.42, 0, -1.3, 0.12);
          D.on({ you: [2.3, -0.85, -1.2, { mood: 'grin' }], tonton: [2.9, -0.6, -1.2, { mood: 'grin' }] });
          D.cam(D.wide(0.0, -0.8, { w: 2.9, h: 2.3, y: 1.05 }));
          D.sfx('ring');
        },
        cues: [
          async (D, say) => {
            D.to('you', 0.1, -0.12, { v: run, face: 0.1 });
            D.to('tonton', -0.52, 0.02, { v: run + 0.5, face: 0.4 });
            await say({ shot: null });
          },
          async (D, say) => {
            D.look('you', 'tonton');
            D.face('tonton', -0.5);
            await say({
              shot: D.wide(-0.98, -0.6, { w: 1.95, h: 1.85, y: 0.92 }),
              act: 'point',
              ao: { at: [-1.42, 0.9, -1.1] },
              mood: 'grin',
              to: 'you',
            });
          },
          async (D, say) => {
            D.on({ isay: [2.2, 0.0, -1.3, { mood: 'happy' }] });
            D.s.thing('baunan').userData.laman(1);
            D.look('you', 'isay');
            D.look('tonton', 'isay');
            D.cam(D.wide(0.5, 0, { w: 2.0, h: 1.55, y: 0.76 }), 0.4);
            await D.to('isay', 0.8, 0.04, { v: 1.9, face: -0.35 });
            D.give('baunan', 'isay', { both: true, gap: 0.09, y: 0.58, z: 0.3 });
            await say({ shot: D.full('isay', { w: 1.28, h: 1.3, abs: -0.1, y: 0.62 }), act: null, to: 'you' });
          },
        ],
        hold(D) {
          D.cam(D.wide(0.02, -0.1, { w: 2.35, h: 1.65, y: 0.8 }), 0.5);
        },
        ways: [
          {
            like: /baon|baunan|sariling|sarili|bote|kain|tubig|tumbler|refill|lunch ?box|own bottle|own food|water|packed/,
            sure: /\b(?:baon|baunan|sariling bote)\b/,
            bond: { isay: 1 },
            you: { act: 'yay', mood: 'grin' },
            cues: [
              async (D, say) => {
                upo(D);
                D.s.thing('baunan#2').userData.laman(1);
                D.give('baunan#2', 'you', { both: true, gap: 0.09, y: 0.58, z: 0.26 });
                D.give('baunan', 'isay', { both: true, gap: 0.09, y: 0.58, z: 0.3 });
                D.put('tumbler', -0.28, 0.33, -0.34);
                const t = say({ shot: D.wide(0.0, -0.3, { w: 2.1, h: 1.55, y: 0.74 }) });
                await D.wait(1.6);
                D.s.thing('baunan#2').userData.laman(0);
                D.sfx('pop');
                D.mood('you', 'joy');
                await t;
              },
              async (D, say) => {
                D.s.thing('baunan').userData.laman(0);
                await say({ shot: D.full('isay', { w: 1.28, h: 1.3, abs: -0.18, y: 0.62 }), act: null, to: 'you' });
              },
              async (D, say) => {
                await say({ shot: D.cu('tonton', { w: 1.05, abs: 0.05 }), act: 'think', mood: 'think', to: 'you' });
              },
            ],
          },
          {
            like: /palamig|bili|bibili|straw|supot|plastik|tara|tonton|buy|drink|juice|soda|softdrinks/,
            bond: { tonton: 1 },
            async go(D) {
              D.to('you', -0.85, -0.72, { v: run, face: -0.6 });
              D.to('tonton', -1.3, -0.55, { v: run, face: 0.2 });
            },
            you: async (D, say) => {
              await say({ shot: D.wide(-1.0, -0.8, { w: 1.95, h: 1.85, y: 0.92 }), act: 'cheer', mood: 'joy' });
            },
            cues: [
              async (D, say) => {
                upo(D);
                const a = D.s.thing('palamig'),
                  b = D.s.thing('palamig#2');
                a.userData.laman(1);
                b.userData.laman(1);
                D.give('palamig', 'you', { hand: 'R', x: -0.06, y: 0.74, z: 0.24 });
                D.give('palamig#2', 'tonton', { hand: 'R', x: -0.06, y: 0.74, z: 0.24 });
                const t = say({ shot: D.wide(-0.15, -0.3, { w: 1.9, h: 1.5, y: 0.74 }) });
                await D.wait(1.7);
                a.userData.laman(0);
                b.userData.laman(0);
                D.sfx('pop');
                mood(D, 'joy', 'you', 'tonton');
                await t;
              },
              async (D, say) => {
                D.hide('palamig');
                D.put('palamig', -0.42, 0.332, -0.36, 0.3);
                D.put('w_straw', -0.24, 0.345, -0.3, 0.4, PI / 2 - 0.1, 0.5);
                D.put('w_supot', -0.05, 0.33, -0.36, 0).scale.setScalar(0.8);
                D.off('tonton');
                D.on({
                  you: [-0.86, -0.38, 0.6, { low: ['sit', { h: 0.33 }], mood: 'surprised' }],
                  tonton: [-1.15, -0.8, 0.8],
                });
                D.on({ isay: [0.52, -0.1, -0.75, { mood: 'worried' }] });
                D.face('isay', -0.8);
                await say({
                  shot: D.wide(-0.1, -0.3, { w: 1.75, h: 1.45, y: 0.66 }),
                  act: 'point',
                  ao: { at: [-0.24, 0.4, -0.32] },
                  to: 'you',
                  look: D.V(-0.24, 0.4, -0.32),
                });
              },
              async (D, say) => {
                D.on({ tonton: [0.02, 0.42, 0.3, { mood: 'think' }] });
                await say({ shot: D.cu('tonton', { w: 1.08, abs: 0.05 }), act: 'think', mood: 'think', to: 'isay' });
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ 9:50 AM, a wrapper blows toward the canal
    kalat: {
      near: 'isay',
      set(D) {
        field(D);
        D.s.leaves.kT = 0.25;
        D.on({
          tonton: [6.4, -2.62, 0.35, { mood: 'joy' }],
          you: [6.94, -2.4, 0.1, { mood: 'happy' }],
          isay: [8.36, -2.46, -0.45, { mood: 'happy' }],
        });
        D.put('bin_t', 9.05, 0, -2.95, -0.25);
        D.give('w_tsitsirya', 'tonton', { hand: 'R', x: -0.04, y: 0.66, z: 0.26, off: [0, -0.06, 0.03] });
        D.look('you', 'tonton');
        D.look('isay', 'tonton');
        D.cam(D.wide(7.36, -2.4, { w: 2.6, h: 1.75, y: 0.86 }));
      },
      cues: [
        async (D, say) => {
          await say({
            shot: D.full('tonton', { w: 1.22, h: 1.28, abs: 0.1, y: 0.64 }),
            act: null,
            mood: 'joy',
            to: 'you',
          });
        },
        async (D, say) => {
          D.s.leaves.kT = 0.8;
          D.sfx('whoosh2');
          D.cam(D.wide(7.42, -2.9, { w: 2.55, h: 1.6, y: 0.5, up: 0.24 }), 0.4);
          const t = say({ shot: null });
          await D.toss('w_tsitsirya', [7.3, 0.05, -2.75], 0.9, { arc: 0.45, spin: [3, 5, 4] });
          await D.toss('w_tsitsirya', [7.62, 0.04, -3.25], 0.7, { arc: 0.12, spin: [2, 4, 1] });
          D.hide('w_tsitsirya');
          kalat(D);
          for (const c of kids3) D.look(c, D.V(7.64, 0.1, -3.2));
          D.face('you', 1.5, false);
          D.face('tonton', 1.6, false);
          D.face('isay', -1.3, false);
          await t;
        },
        async (D, say) => {
          D.s.leaves.kT = 0.2;
          D.face('you', 0.5);
          D.face('tonton', 0.6);
          D.face('isay', -0.5);
          await say({
            shot: D.cu('isay', { w: 1.1, h: 1.0, abs: -0.2, dy: -0.12 }),
            act: 'think',
            mood: 'worried',
            to: 'you',
          });
        },
        async (D, say) => {
          await say({ shot: D.two('tonton', 'you', { pad: 0.72, h: 1.45, y: 0.82 }), act: 'shrug', to: 'you' });
        },
      ],
      hold(D) {
        D.look('you', D.V(7.64, 0, -3.2));
        D.look('tonton', 'you');
        D.look('isay', 'you');
        D.cam(D.wide(7.4, -2.7, { w: 2.66, h: 1.72, y: 0.7, up: 0.18 }), 0.6);
      },
      aside: [
        [
          /\b(guro|teacher|ma'?am|sir|tino|isumbong|sabihin)\b/,
          'Puwede rin nating sabihin ’yon! Pero kaya naman natin itong pulutin ngayon.',
        ],
      ],
      ways: [
        {
          like: /pulot|pulut|dampot|damput|linis|tapon sa basurahan|itapon|ipon|paunahan|yayain|tulong|pick|clean|trash|bin|collect/,
          sure: /\b(?:(?:pu)?pulutin|pulot|pick)\b/,
          bond: { isay: 1, tonton: 1 },
          you: async (D, say) => {
            D.look('you', 'tonton');
            D.look('tonton', 'you');
            await say({
              shot: D.two('tonton', 'you', { pad: 0.72, h: 1.45, y: 0.82 }),
              act: 'cheer',
              mood: 'joy',
              to: 'tonton',
            });
          },
          cues: [
            async (D, say) => {
              D.on({ tino: [8.66, -2.72, -0.7, { mood: 'happy' }] });
              D.off('isay');
              D.on({ isay: [6.42, -2.42, 0.6, { mood: 'happy' }] });
              for (const c of ['you', 'tonton']) D.wear(c, { gloves: true });
              D.s.thing('bin_t').userData.openT = 1;
              D.to('tonton', 7.1, -2.72, { v: brisk, face: 0.5 });
              D.to('you', 8.02, -2.76, { v: brisk, face: -0.4 });
              D.cam(D.wide(7.62, -2.9, { w: 2.75, h: 1.95, y: 0.86 }), 0.4);
              const t = say({ shot: null });
              await D.wait(0.5);
              D.act('you', 'pick', { dur: 3.4 });
              D.act('tonton', 'crouch', { dur: 3.4 });
              await pulutin(D, D.s.thing('kalat'), [9.05, 0.7, -2.95], 0.4);
              D.s.thing('bin_t').userData.bump(1.5);
              D.sfx('hulog');
              await t;
            },
            async (D, say) => {
              D.s.thing('bin_t').userData.openT = 0;
              D.hide('kalat');
              await say({
                shot: D.full('tonton', { w: 1.3, h: 1.45, abs: 0.05, y: 0.72 }),
                act: 'cheer',
                mood: 'joy',
                to: 'you',
              });
            },
            async (D, say) => {
              D.on({
                isay: [7.42, -2.18, 0, { mood: 'happy' }],
                you: [7.98, -2.52, -0.35, { mood: 'happy' }],
                tonton: [6.88, -2.55, 0.35, { mood: 'happy' }],
              });
              await say({
                shot: D.group(['tonton', 'isay', 'you'], { pad: 0.66, h: 1.55, y: 0.8 }),
                act: 'open',
                mood: 'joy',
                to: 'you',
              });
            },
          ],
        },
        {
          sure: /\b(?:huwag|wag|hindi|ayaw|ayoko)(?: \w+){0,2} (?:pu)?(?:pulut|dampot|damput)\w*/,
          like: /hayaan|bayaan|iwan|pasok|silid|klase|bahala|tapos na|balik|leave|ignore|class|later|mamaya/,
          bond: { isay: 0 },
          you: { act: 'shrug' },
          cues: [
            async (D, say) => {
              D.to('tonton', 4.2, -1.9, { v: brisk });
              D.to('you', 4.8, -1.7, { v: brisk });
              D.to('isay', 5.4, -1.8, { v: 1.3 });
              D.cam(D.wide(7.2, -3.0, { w: 2.35, h: 1.45, y: 0.42, up: 0.16 }), 0.6);
              await say({ shot: null });
            },
            async (D, say) => {
              D.on({ isay: [6.62, -2.4, 0.8, { mood: 'worried' }] });
              await say({
                shot: D.wide(7.12, -2.8, { w: 1.95, h: 1.5, y: 0.62, up: 0.1 }),
                act: null,
                look: D.V(7.6, 0, -3.2),
              });
            },
          ],
        },
        {
          like: /sipa|sipain|itago|kanal|tabunan|kick|hide|canal/,
          sure: /\b(?:sipain|sisipain|kick)\b/,
          bond: { isay: -1 },
          async go(D) {
            D.to('you', 7.42, -2.7, { v: brisk, face: 2.8, open: false });
            await D.wait(0.6);
          },
          you: async (D, say) => {
            const p = D.s.thing('kalat'),
              a = p.position.clone();
            D.act('you', 'kick');
            D.sfx('whoosh');
            D.each(0.5, (u) => {
              p.position.z = a.z - 0.68 * u;
              p.position.y = 0.006 + 0.16 * S(u * PI);
              p.scale.set(0.84, 0.84, 0.84 - 0.45 * u);
            });
            await say({ shot: D.wide(7.34, -3.0, { w: 2.0, h: 1.55, y: 0.62 }), act: null, mood: 'grin' });
          },
          cues: [
            async (D, say) => {
              D.hide('kalat');
              D.put('bara', G[0] - 0.1, 0.04, G[1] + 0.05, 0.1).scale.setScalar(1.2);
              D.sfx('hulog', 0.7);
              D.on({ you: [6.66, -2.92, 1.2, { mood: 'happy', open: false }], tonton: [6.12, -2.7, 1.0] });
              D.off('isay');
              D.look('you', D.s.thing('bara'));
              await say({ shot: D.wide(7.3, -3.4, { w: 1.75, h: 1.25, y: 0.34, up: 0.3 }) });
            },
            async (D, say) => {
              D.on({ you: [7.02, -2.42, 0.6, { mood: 'happy' }], isay: [7.72, -2.36, -0.6, { mood: 'worried' }] });
              D.look('you', 'isay');
              await say({
                shot: D.two('isay', 'you', { pad: 0.74, h: 1.45, y: 0.78 }),
                act: 'think',
                mood: 'worried',
                to: 'you',
              });
            },
          ],
        },
      ],
    },
    // ------------------------------------------------ 10:30 AM, the YES-O challenge
    silid: {
      near: 'teacher',
      pal: 'teacher',
      set(D) {
        const W = bakante(D);
        W.kids('row');
        D.put('basurahan', 0.02, 0, 0.22, 0.1).scale.setScalar(1.06);
        D.on({
          teacher: [-0.82, -0.62, 0.45, { mood: 'happy' }],
          isay: [0.8, -0.2, -0.45, { mood: 'happy' }],
          tonton: [0.42, -0.86, -0.2],
          you: [-0.3, -0.72, 0.15],
        });
        for (const c of kids3) D.look(c, 'teacher');
        D.cam(D.wide(0, -0.2, { w: 2.45, h: 1.95, y: 0.92 }));
      },
      cues: [
        async (D, say) => {
          await say({
            shot: D.group(['teacher', 'you'], { pad: 0.8, h: 1.7, y: 1.0 }),
            act: 'open',
            mood: 'happy',
            to: 'you',
          });
        },
        async (D, say) => {
          await say({
            shot: D.wide(0.46, 0, { w: 1.62, h: 1.35, y: 0.72 }),
            act: 'point',
            ao: { at: [0.02, 0.6, 0.22] },
            to: 'you',
          });
        },
        async (D, say) => {
          D.look('tonton', D.s.thing('basurahan'));
          await say({
            shot: D.cu('tonton', { w: 1.05, abs: 0.05 }),
            act: 'cheeks',
            mood: 'surprised',
            look: D.s.thing('basurahan'),
          });
        },
        async (D, say) => {
          D.hide('basurahan');
          D.off('isay');
          D.on({ isay: [0.92, -0.34, -0.45, { mood: 'happy' }], tonton: [0.42, -0.86, -0.2] });
          D.cam(D.wide(0.04, 0, { w: 2.35, h: 1.85, y: 0.9 }), 0.3);
          const t = say({ shot: null, act: 'open', mood: 'happy', to: 'you' });
          for (let i = 0; i < 4; i++) {
            const b = D.put('bin_' + KINDS[i], (i - 1.5) * 0.52, 0, 0.35, 0);
            b.userData.bump(1.4);
            D.sfx('pop');
            await D.wait(0.22);
          }
          await t;
        },
        async (D, say) => {
          const s = D.put('ipunan', 1.22, 0, 0.4, -0.08);
          D.on({ isay: [1.7, 0.16, -0.4, { mood: 'happy' }] });
          D.give('w_tetra', 'isay', { hand: 'R', x: -0.12, y: 0.78, z: 0.3, off: [0, 0.02, 0.02] });
          D.look('isay', 'cam');
          D.sfx('pop');
          s.userData.bump(1.6);
          await say({ shot: D.wide(1.4, 0.2, { w: 1.42, h: 1.34, y: 0.66 }), act: null, mood: 'joy' });
        },
      ],
      ready(D) {
        D.hide('ipunan', 'w_tetra');
        D.on({
          teacher: [-0.9, -0.74, 0.45, { mood: 'happy' }],
          you: [-0.42, -0.48, 0.1, { mood: 'sure' }],
          tonton: [0.46, -0.74, -0.2, { mood: 'happy' }],
          isay: [0.98, -0.34, -0.45, { mood: 'happy' }],
        });
      },
      sort: (D) => ({
        style: 'bin',
        at: [0, 0.35],
        gap: 0.52,
        react: (k) => {
          if (k === 'ok') {
            D.act('tonton', Math.random() < 0.5 ? 'cheer' : 'clap');
            mood(D, 'joy', 'tonton', 'isay');
            mood(D, 'happy', 'teacher', 'you');
          } else if (k === 'no') {
            mood(D, 'think', 'you', 'tonton');
            D.act('teacher', 'think');
          } else {
            D.act('teacher', 'nod');
            mood(D, 'happy', 'you', 'tonton');
          }
        },
      }),
      after: async (D, say, s) => {
        const ok = s.log.at(-1).kind === 'good';
        D.look('you', 'teacher');
        mood(D, ok ? 'joy' : 'happy', 'you', 'tonton', 'isay');
        if (ok) {
          D.act('you', 'cheer');
          D.act('tonton', 'clap');
        }
        await say({ shot: D.wide(0.02, 0, { w: 2.4, h: 1.85, y: 0.92 }), act: ok ? 'clap' : 'talkB', to: 'you' });
      },
    },
    // ------------------------------------------------ 1:00 PM, bottles that still have a use
    proyekto: (() => {
      const Y = 0.665,
        bote = [-0.62, -0.42, -0.2, 0.02, 0.24, 0.46],
        lay = (D) =>
          bote.forEach((x, i) => D.put('w_bote' + (i ? '#' + i : ''), x, Y, 0.2 + 0.07 * (i % 2 ? 1 : -1), i * 1.3)),
        clear = (D) => bote.forEach((x, i) => D.hide('w_bote' + (i ? '#' + i : '')));
      return {
        near: 'teacher',
        set(D) {
          bakante(D);
          mahaba(D);
          lay(D);
          D.on({
            teacher: [0.02, -0.55, 0, { mood: 'happy' }],
            isay: [0.98, -0.18, -0.6, { mood: 'happy' }],
            you: [-0.62, -0.42, 0.45],
            tonton: [0.58, -0.62, -0.25],
          });
          for (const c of kids3) D.look(c, 'teacher');
          D.cam(D.wide(0.08, 0, { w: 2.35, h: 1.95, y: 0.96 }));
        },
        cues: [
          async (D, say) => {
            await say({
              shot: D.group(['you', 'teacher', 'tonton'], { pad: 0.6, h: 1.7, y: 1.02 }),
              act: 'open',
              mood: 'happy',
              to: 'you',
            });
          },
          async (D, say) => {
            D.give('w_bote#5', 'isay', { hand: 'R', x: -0.1, y: 0.74, z: 0.3 });
            await say({ shot: D.wide(0.74, -0.1, { w: 1.45, h: 1.3, y: 0.8 }), act: null, mood: 'grin', to: 'you' });
          },
          async (D, say) => {
            await say({ shot: D.cu('tonton', { w: 1.05, abs: -0.05 }), act: 'shrug', to: 'you' });
          },
        ],
        hold(D) {
          D.cam(D.wide(0.12, 0, { w: 2.35, h: 1.85, y: 0.92 }), 0.6);
        },
        ways: [
          {
            like: /paso|gamit|gawin|tanim|taniman|halaman|hardin|ulit|reuse|pot|plant|garden|recycl/,
            sure: /\b(?:gawin(?:g| nating| natin)?|gawing|reuse|gamitin ulit)\b/,
            bond: { teacher: 1, isay: 1 },
            you: async (D, say) => {
              D.look('you', 'teacher');
              await say({ shot: D.cu('you', { w: 1.05, abs: 0.25 }), act: 'yay', mood: 'joy' });
            },
            cues: [
              async (D, say) => {
                D.s.drop('w_bote#5');
                clear(D);
                lay(D);
                D.put('lupa', 0.66, Y, 0.2);
                D.cam(D.wide(0.04, 0, { w: 1.95, h: 1.55, y: 0.9, up: 0.12 }), 0.4);
                const t = say({ shot: null });
                D.act('teacher', 'reach', {
                  at: [-0.05, Y + 0.16, 0.14],
                  both: true,
                  at2: D.V(0.06, Y + 0.14, 0.14),
                  dur: 1.5,
                });
                D.sfx('cloth');
                await D.wait(1.3);
                clear(D);
                const a = D.put('pasobote', -0.4, Y, 0.2),
                  b = D.put('pasobote#2', 0.18, Y, 0.2, 0.2);
                for (const p of [a, b]) p.scale.set(1.25, 0.01, 1.25);
                D.act('you', 'reach', { at: [-0.45, Y + 0.18, 0.2], dur: 1.4 });
                D.act('tonton', 'reach', { at: [0.24, Y + 0.18, 0.2], dur: 1.4 });
                D.sfx('pop');
                await D.each(0.6, (u) => {
                  const k = 1.25 * (u + 0.16 * S(u * PI));
                  a.scale.set(1.25, Math.max(0.01, k), 1.25);
                  b.scale.set(1.25, Math.max(0.01, k), 1.25);
                });
                D.sfx('twinkle');
                mood(D, 'joy', 'you', 'tonton', 'isay');
                await t;
              },
              async (D, say) => {
                await say({
                  shot: D.wide(0.62, -0.1, { w: 1.62, h: 1.35, y: 0.82 }),
                  act: 'heart',
                  mood: 'joy',
                  to: 'you',
                });
              },
              async (D, say) => {
                await say({
                  shot: D.group(['you', 'teacher', 'tonton'], { pad: 0.6, h: 1.7, y: 1.02 }),
                  act: 'talkB',
                  mood: 'happy',
                  to: 'you',
                });
              },
            ],
          },
          {
            like: /tapon|itapon|bili|bumili|bago|bagong|tindahan|throw|buy|new|store/,
            bond: { teacher: 0 },
            you: { act: 'talkB', mood: 'happy' },
            cues: [
              async (D, say) => {
                D.s.drop('w_bote#5');
                D.hide('w_bote#5');
                const b = D.put('bin_t', -1.12, 0, 0.36, 0.2);
                b.userData.openT = 1;
                D.cam(D.wide(-0.22, 0.1, { w: 2.25, h: 1.75, y: 0.84 }), 0.3);
                const t = say({ shot: null });
                for (let i = 0; i < 5; i++) {
                  const id = 'w_bote' + (i ? '#' + i : '');
                  D.toss(id, [-1.12, 0.62, 0.36], 0.42, { arc: 0.35, spin: [5, 2, 3] })
                    .then(() => {
                      D.hide(id);
                      b.userData.bump(0.8);
                      D.sfx('hulog', 0.6);
                    })
                    .catch(() => {});
                  await D.wait(0.16);
                }
                await D.wait(0.7);
                b.userData.openT = 0;
                ['pot', 'pot#2', 'pot#3'].forEach((p, i) => {
                  D.put(p, -0.36 + i * 0.36, Y, 0.14).scale.setScalar(0.8);
                });
                D.put('w_supot', 0.66, Y, 0.26, 0.2);
                D.put('w_supot#1', -0.46, 0, 0.72, 0.4).scale.setScalar(1.3);
                D.put('w_supot#2', 0.02, 0, 0.8, -0.3).scale.setScalar(1.2);
                D.put('w_supot#3', 0.48, 0, 0.7, 0.9).scale.setScalar(1.3);
                D.sfx('pop');
                mood(D, 'surprised', 'you', 'tonton', 'isay');
                for (const c of kids3) D.look(c, labas(D, 0, 0.75));
                await t;
              },
              async (D, say) => {
                await say({
                  shot: D.wide(0.02, 0.1, { w: 1.95, h: 1.85, y: 0.94 }),
                  act: 'open',
                  mood: 'neutral',
                  to: 'you',
                });
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ 2:30 PM, a lamp is not a sword
    ilaw: (() => {
      const P = [-1.42, -2.33],
        espada = (D) =>
          D.give('tubo', 'tonton', { hand: 'R', x: -0.2, y: 0.72, z: 0.3, off: [0, 0.38, 0.02], rx: 0.12, rz: 0.1 });
      return {
        near: 'isay',
        tone: 'tense',
        set(D) {
          bakante(D);
          D.put('tubo', P[0], 0.47, P[1] + 0.05, 0, -0.09, 0.07);
          D.on({ tonton: [-0.52, -1.35, -1.0, { mood: 'grin' }], isay: [0.42, -1.05, -0.8], you: [-0.1, -1.62, -0.8] });
          for (const c of kids3) D.look(c, D.V(P[0], 0.6, P[1]));
          D.cam(D.wide(P[0] + 0.02, P[1], { w: 1.25, h: 1.65, y: 0.72 }));
        },
        cues: [
          async (D, say) => {
            const p = say({ shot: null });
            await D.wait(2.2);
            D.cam(D.wide(-0.62, -1.6, { w: 2.3, h: 1.85, y: 0.9 }), 0.9);
            await p;
          },
          async (D, say) => {
            await D.to('tonton', -1.12, -1.92, { v: run, face: 0.35 });
            D.sfx('pick');
            espada(D);
            D.look('you', 'tonton');
            D.look('isay', 'tonton');
            await say({
              shot: D.full('tonton', { w: 1.35, h: 1.72, abs: 0.12, y: 0.82 }),
              act: null,
              mood: 'joy',
              to: 'you',
            });
          },
          async (D, say) => {
            await say({
              shot: D.cu('isay', { w: 1.1, h: 1.0, abs: -0.45, dy: -0.12 }),
              act: 'open',
              mood: 'afraid',
              to: 'tonton',
            });
          },
        ],
        hold(D) {
          D.look('you', 'tonton');
          D.look('tonton', 'you');
          D.cam(D.wide(-0.55, -1.5, { w: 2.2, h: 1.9, y: 0.92 }), 0.6);
        },
        ways: [
          {
            like: /pigil|pigilan|tawag|tino|ibaba|baba|hinto|tigil|ingat|huwag|guro|nakatatanda|matanda|stop|put it down|careful|adult|teacher|janitor|patulong|call/,
            sure: /\b(?:tino|ibaba|itigil|tigil|pigilan)\b/,
            bond: { tonton: 1, isay: 1 },
            you: async (D, say) => {
              D.to('you', -0.46, -1.62, { v: brisk, face: -0.9 });
              D.mood('tonton', 'surprised');
              await say({
                shot: D.two('tonton', 'you', { pad: 0.8, h: 1.62, y: 0.86 }),
                act: 'open',
                mood: 'worried',
                to: 'tonton',
              });
            },
            cues: [
              async (D, say) => {
                D.s.W.doorT = 1;
                D.sfx('door');
                D.hide('tubo');
                D.put('tubo', P[0], 0.47, P[1] + 0.05, 0, -0.09, 0.07);
                D.on({ tino: [-2.36, -2.85, 0, { mood: 'happy' }], tonton: [-0.96, -1.62, 0.2, { mood: 'worried' }] });
                D.cam(D.wide(-1.35, -1.8, { w: 2.35, h: 2.0, y: 0.98 }), 0.3);
                await D.to('tino', -1.72, -1.72, { v: 1.9, face: 0.75 });
                for (const c of kids3) D.look(c, 'tino');
                await say({
                  shot: D.group(['tino', 'tonton', 'you'], { pad: 0.62, h: 1.75, y: 0.98 }),
                  act: 'open',
                  mood: 'happy',
                  to: 'you',
                });
              },
              async (D, say) => {
                D.wear('tino', { gloves: true });
                D.sfx('cloth');
                const t = say({ shot: D.full('tino', { w: 1.55, h: 1.82, abs: 0.05, y: 0.96 }) });
                D.face('tino', 0.1);
                await D.wait(0.9);
                D.give('tubo', 'tino', { both: true, gap: 0.24, y: 0.98, z: 0.32, rz: PI / 2, off: [0, 0.02, 0.02] });
                D.put('kahon', -1.1, 0, -0.95, 0.15).userData.sara(1);
                D.sfx('pick');
                await t;
              },
              async (D, say) => {
                D.look('tonton', 'tino');
                await say({ shot: D.cu('tonton', { w: 1.05, abs: 0.05 }), act: 'bow', mood: 'sad', to: 'tino' });
              },
            ],
          },
          {
            like: /espada|laban|laro|walis|sige|tusok|away|sword|fight|play|broom/,
            bond: { isay: -1 },
            async go(D) {
              D.give('walis', 'you', { hand: 'R', x: -0.16, y: 0.74, z: 0.32, rx: 3.0, off: [0, 0.1, 0.04] });
              D.to('you', -0.42, -1.66, { v: run, face: -1.1, open: 1.2 });
              D.face('tonton', 1.1, 1.2);
            },
            you: async (D, say) => {
              await say({
                shot: D.two('tonton', 'you', { pad: 0.95, h: 1.8, y: 0.88 }),
                act: null,
                mood: 'grin',
                to: 'tonton',
              });
            },
            cues: [
              async (D, say) => {
                const a = D.A('you').holdR,
                  b = D.A('tonton').holdR,
                  ya = a?.y ?? 0,
                  yb = b?.y ?? 0;
                await D.each(0.9, (u) => {
                  const k = Math.abs(S(u * PI * 2.5));
                  if (a) {
                    a.z = 0.32 + 0.14 * k;
                    a.y = ya + 0.1 * k;
                  }
                  if (b) {
                    b.z = 0.3 + 0.12 * k;
                    b.y = yb + 0.08 * k;
                  }
                });
                D.hide('tubo', 'walis');
                D.put('tubobasag', -0.82, 0, -1.28, 0.1).scale.set(1.15, 1.5, 1.15);
                await say({ c: '#5b6470' });
                for (const c of kids3) {
                  D.mood(c, 'surprised');
                  D.look(c, D.V(-0.82, 0, -1.28));
                }
                D.act('tonton', 'wobble');
              },
              async (D, say) => {
                D.s.W.doorT = 1;
                D.sfx('door');
                D.to('you', -1.7, -2.05, { v: run });
                D.to('tonton', -2.1, -2.1, { v: run });
                await say({
                  shot: D.cu('isay', { w: 1.12, h: 1.0, abs: -0.45, dy: -0.12 }),
                  act: 'open',
                  mood: 'surprised',
                  to: 'you',
                });
              },
              async (D, say) => {
                cut(D, 'field', 'sunny', null, {
                  you: [-1.65, -4.55, 0.1, { mood: 'worried' }],
                  tonton: [-2.2, -4.62, 0.2, { mood: 'worried' }],
                  isay: [-1.05, -4.42, -0.2, { mood: 'worried' }],
                  teacher: [-0.55, -4.85, -0.35, { mood: 'worried' }],
                });
                D.s.W.ramp.visible = true;
                D.on({ tino: [-4.1, -5.05, 1.2] });
                D.wear('tino', { gloves: true });
                D.give('walis', 'tino', { hand: 'R', y: 0.78 });
                D.cam(D.wide(-1.62, -4.8, { w: 2.7, h: 2.1, y: 1.0 }));
                const t = say({ shot: null });
                await D.wait(1.8);
                D.to('tino', -2.95, -4.85, { v: 1.1, face: 0.5 });
                await t;
              },
              async (D, say) => {
                D.hide('walis');
                D.on({ tino: [-2.86, -4.46, 0.75, { mood: 'worried' }] });
                D.wear('tino', { gloves: true });
                for (const c of kids3) D.look(c, 'tino');
                await say({
                  shot: D.group(['tino', 'tonton', 'you'], { pad: 0.66, h: 1.75, y: 0.96 }),
                  act: 'open',
                  to: 'tonton',
                });
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ Martes, 9:00 AM, swap day
    mrf: (() => {
      const Y = 0.645,
        MZ = 0.1,
        ayos = (D) => {
          const W = mrf(D);
          W.mesa.visible = true;
          W.signs.visible = false;
          W.people('pila');
          D.put('tarp', 0, 0, -1.05);
          D.put('kahoy', 0.2, 0, -0.42, 0);
          D.put('timbangan', -0.42, Y, MZ - 0.02, 0.05).userData.kg(0);
          D.put('sakobote', 1.02, 0, -0.42, 0);
          D.put('sakopapel', 1.36, 0, 0.02, 0.2);
          return W;
        };
      return {
        near: 'sweet',
        set(D) {
          ayos(D);
          D.on({
            sweet: [0.2, -0.42, 0, { mood: 'happy', y: 0.442 }],
            you: [-0.98, 0.42, 0.65, { mood: 'happy' }],
            tonton: [-1.5, 0.16, 0.75, { mood: 'happy' }],
            isay: [1.02, 0.52, -0.55, { mood: 'happy' }],
          });
          for (const c of kids3) D.look(c, 'sweet');
          D.give('w_bote', 'you', { hand: 'R' });
          D.cam(D.wide(0, -0.3, { w: 2.35, h: 2.2, y: 1.08 }));
        },
        cues: [
          async (D, say) => {
            await say({ shot: D.wide(0.06, -0.5, { w: 1.95, h: 2.0, y: 1.14 }), act: 'open', mood: 'joy', to: 'you' });
          },
          async (D, say) => {
            D.look('you', 'isay');
            D.look('tonton', 'isay');
            D.give('tarheta', 'isay', { hand: 'R', x: -0.12, y: 0.72, z: 0.3 });
            await say({
              shot: D.full('isay', { w: 1.3, h: 1.32, abs: -0.12, y: 0.66 }),
              act: null,
              mood: 'grin',
              to: 'you',
            });
          },
          async (D, say) => {
            await say({
              shot: D.two('tonton', 'you', { pad: 0.74, h: 1.45, y: 0.84 }),
              act: 'yay',
              mood: 'joy',
              to: 'isay',
            });
          },
          async (D, say) => {
            D.hide('tarheta');
            D.look('you', D.s.thing('w_bote'));
            await say({
              shot: D.cu('you', { w: 1.12, h: 1.0, abs: 0.25, dy: -0.12 }),
              act: null,
              mood: 'think',
              look: D.s.thing('w_bote'),
            });
          },
        ],
        hold(D) {
          D.look('you', 'sweet');
          D.cam(D.wide(-0.18, 0, { w: 2.45, h: 1.95, y: 0.92 }), 0.6);
        },
        ways: [
          {
            like: /ubos|ubusin|banlaw|banlawan|hugas|hugasan|linis|linisin|patuyo|patuyuin|yupi|yupiin|rinse|wash|clean|dry|flatten/,
            sure: /\b(?:banlawan|babanlawan|hugasan|huhugasan|linisin|lilinisin|rinse|wash)\b/,
            bond: { sweet: 1 },
            you: { act: 'nod', mood: 'sure' },
            cues: [
              async (D, say) => {
                D.hide('w_bote', 'timbangan', 'tarp');
                D.s.W.mesa.visible = false;
                D.s.W.people(null);
                D.off('isay', 'tonton', 'sweet');
                D.hide('kahoy');
                const X0 = -0.42,
                  Z0 = 0.62;
                D.put('pail', X0, 0, Z0);
                D.on({ you: [X0 - 0.02, 0.12, 0.08, { mood: 'sure' }], tonton: [0.55, 0.1, -0.2, { mood: 'happy' }] });
                D.look('tonton', 'you');
                D.give('w_bote', 'you', { both: true, gap: 0.05, y: 0.52, z: 0.4, off: [0, -0.02, 0.04], rx: 0.5 });
                const w = D.put('tubig', X0, 0.42, Z0 - 0.02);
                w.scale.setScalar(1.2);
                D.sfx('buhos');
                D.cam(D.wide(0.0, 0.3, { w: 1.95, h: 1.55, y: 0.66, up: 0.1 }));
                const t = say({ shot: null });
                await D.wait(1.6);
                D.hide('tubig');
                const l = [0.14, 0.36, 0.58, 0.8].map((x, i) =>
                  D.put('w_bote#' + (i + 1), x, 0, Z0 + 0.04 * (i % 2), i),
                );
                l.forEach((b) => b.scale.setScalar(1.1));
                D.sfx('twinkle');
                await D.wait(1.0);
                D.act('you', 'nod');
                for (const b of l) {
                  D.sfx('can', 0.6);
                  await D.each(0.18, (u) => b.scale.set(1.1 + 0.25 * u, 1.1 - 0.68 * u, 1.1 + 0.2 * u));
                }
                await t;
              },
              async (D, say) => {
                ayos(D);
                D.hide('pail', 'w_bote', 'w_bote#1', 'w_bote#2', 'w_bote#3', 'w_bote#4');
                D.s.thing('tubig').visible = false;
                const g = D.s.thing('timbangan').userData;
                D.put('sakobote', -0.42, Y + 0.34, MZ - 0.02, 0).scale.setScalar(0.72);
                D.on({
                  sweet: [0.2, -0.42, -0.1, { mood: 'joy', y: 0.442 }],
                  you: [-1.06, 0.28, 0.65, { mood: 'happy' }],
                  tonton: [-1.42, -0.2, 0.7, { mood: 'happy' }],
                  isay: [1.02, 0.52, -0.55, { mood: 'happy' }],
                });
                D.cam(D.wide(-0.12, -0.2, { w: 1.95, h: 1.85, y: 1.06 }));
                await D.each(0.9, (u) => g.kg(2 * u + 0.25 * S(u * PI * 3) * (1 - u)));
                D.sfx('ring', 0.6);
                await say({ shot: null, act: 'yay', mood: 'joy', to: 'you' });
              },
              async (D, say) => {
                D.on({ tonton: [-0.26, 0.72, 0.1, { mood: 'joy' }], you: [-0.86, 0.64, 0.4, { mood: 'joy' }] });
                D.give('w_kuwaderno', 'tonton', {
                  both: true,
                  gap: 0.09,
                  y: 0.62,
                  z: 0.27,
                  rx: 1.22,
                  off: [0, 0.02, 0.03],
                });
                D.look('you', 'tonton');
                await say({
                  shot: D.two('you', 'tonton', { pad: 0.74, h: 1.45, y: 0.82 }),
                  act: null,
                  mood: 'joy',
                  to: 'you',
                });
              },
            ],
          },
          {
            like: /ibigay|bigay|agad|puwede na|pwede na|okay na|hayaan|give|now|already|fine|skip/,
            bond: { sweet: 0 },
            async go(D) {
              D.to('you', -0.1, 0.72, { v: brisk, face: 0.4 });
              await D.wait(0.6);
            },
            you: async (D, say) => {
              await say({ shot: D.cu('you', { w: 1.1, h: 1.0, abs: 0.1, dy: -0.1 }), act: null });
            },
            cues: [
              async (D, say) => {
                D.hide('w_bote');
                const x = 0.34,
                  z = 0.74;
                D.put('sakopapel', x, 0, z, 0.2);
                D.on({ you: [-0.3, 0.52, 0.9, { mood: 'surprised' }], isay: [1.1, 0.36, -0.7, { mood: 'worried' }] });
                D.off('tonton');
                const p = D.s.thing('sakopapel').position;
                D.put('w_bote#1', x - 0.18, 0.36, z + 0.1, 0.4, 0.3, 1.9);
                D.sfx('splash', 0.8);
                D.put('katas', x - 0.06, 0, z + 0.22).scale.setScalar(1.35);
                D.put('langgam', x - 0.02, 0.004, z + 0.34);
                D.look('you', p);
                D.mood('you', 'surprised');
                D.act('you', 'cheeks');
                await say({ shot: D.wide(x - 0.1, z, { w: 1.62, h: 1.3, y: 0.46, up: 0.22 }) });
              },
              async (D, say) => {
                D.look('sweet', D.s.thing('sakopapel').position);
                await say({
                  shot: D.wide(0.16, 0, { w: 1.75, h: 1.75, y: 0.92 }),
                  act: 'open',
                  mood: 'worried',
                  to: 'you',
                });
              },
              async (D, say) => {
                D.on({ tonton: [-0.92, 0.5, 0.6] });
                await say({
                  shot: D.two('tonton', 'you', { pad: 0.76, h: 1.45, y: 0.82 }),
                  act: 'think',
                  mood: 'think',
                  to: 'you',
                });
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ 3:30 PM, the rain
    ulan: (() => {
      const FY = 0.08,
        silong = {
          you: [1.5, -6.2, 0.4, { y: FY, mood: 'worried' }],
          tonton: [1.04, -6.32, 0.45, { y: FY, mood: 'worried' }],
          isay: [2.02, -6.16, 0.4, { y: FY, mood: 'worried' }],
        };
      return {
        near: 'isay',
        tone: 'tense',
        set(D, s) {
          field(D, 'rainy', 'tense');
          kanal(D, s, s.flags.iwan ? 0.85 : 0.4);
          D.on(silong);
          for (const c of kids3) D.look(c, labas(D, 7.4, -3.4));
          D.cam(D.wide(1.6, -6.0, { w: 3.0, h: 2.7, y: 1.25 }));
        },
        cues: [
          async (D, say) => {
            D.s.env.flash?.();
            for (const c of kids3) {
              D.mood(c, 'surprised');
              D.act(c, 'cover', { dur: 1.6 });
            }
            await say({ c: '#2b5fa8', y: 0.34 });
          },
          async (D, say) => {
            D.s.W.people('parents');
            await say({ shot: D.wide(7.55, -4.4, { w: 3.0, h: 2.5, y: 1.05 }) });
          },
          async (D, say, s) => {
            const t = say({
              shot: D.full('isay', { w: 1.35, h: 1.35, abs: 0.05, y: 0.66 }),
              act: 'point',
              ao: { at: [6.0, 0.9, -4.0] },
              look: labas(D, 7.4, -3.4),
              mood: s.flags.iwan ? 'surprised' : 'worried',
            });
            await D.wait(1.5);
            D.s.W.baha(s.flags.iwan ? 1 : 0.55);
            D.cam(D.wide(7.38, -3.5, { w: 2.5, h: 1.75, y: 0.34, up: 0.42 }), 0);
            await t;
          },
          async (D, say) => {
            await say({ shot: D.two('tonton', 'you', { pad: 0.72, h: 1.45, y: 0.9 }), act: 'heart', to: 'you' });
          },
        ],
        hold(D) {
          for (const c of ['tonton', 'isay']) D.look(c, 'you');
          D.look('you', labas(D, 7.4, -3.4));
          D.cam(D.wide(1.56, -6.1, { w: 1.95, h: 1.65, y: 0.9 }), 0.6);
        },
        aside: [
          [
            /\b(payong|kapote|umbrella|raincoat|uwi|umuwi)\b/,
            'Malakas pa ang ulan, at baha sa gate. Hintayin muna nating bumaba ang tubig.',
          ],
        ],
        ways: [
          {
            like: /manatili|silong|sumilong|dito|tino|tawag|sabihin|hintay|guro|nakatatanda|stay|wait|call|tell|adult|teacher|janitor|shelter|roof/,
            sure: /\b(?:tino|sumilong|manatili|hintayin|maghintay)\b/,
            bond: { isay: 1 },
            you: async (D, say) => {
              await say({ shot: D.cu('you', { w: 1.1, abs: 0.15 }), act: 'call', mood: 'worried' });
            },
            cues: [
              async (D, say) => {
                D.on({ tino: [6.55, -2.45, 0.9, { mood: 'sure' }] });
                D.wear('tino', { boots: true, gloves: true, cape: true });
                D.cam(D.wide(7.25, -3.0, { w: 2.45, h: 2.1, y: 0.92, up: 0.1 }));
                const t = say({ shot: null });
                D.to('tino', 7.22, -2.92, { v: 1.4, face: 2.7, open: false });
                await D.wait(0.7);
                await alisin(D);
                D.sfx('splash');
                await D.wait(1.1);
                for (const p of ['bara', 'sanga', 'sanga#2'])
                  if (D.s.props[p]?.visible) {
                    const q = D.s.props[p],
                      a = q.position.clone();
                    D.each(0.9, (u) => {
                      q.position.set(a.x + 0.9 * u, a.y + 0.5 * S(u * PI), a.z + 0.9 * u);
                      q.rotation.y += 0.02;
                    });
                  }
                D.sfx('buhos');
                D.s.W.lutang.visible = false;
                D.s.W.baha(0);
                await t;
              },
              async (D, say) => {
                delete D.s.free.rake;
                D.s.W.baha(0, true);
                D.face('tino', -0.35);
                D.give('kalaykay', 'tino', { hand: 'R', y: 0.96, x: -0.3, z: 0.1 });
                await say({
                  shot: D.full('tino', { w: 1.55, h: 1.85, abs: -0.1, y: 0.98 }),
                  act: null,
                  mood: 'grin',
                  look: D.V(5.2, 1.0, -1.0),
                });
              },
            ],
          },
          {
            like: /lusong|lulusong|kamay|alisin|aalisin|ako na|tanggal|tanggalin|takbo|labas|go|remove|hand|wade|run out|pull/,
            bond: { teacher: -1 },
            you: { act: null, mood: 'sure' },
            cues: [
              async (D, say) => {
                D.on({ you: [5.6, -2.5, 1.2, { mood: 'sure' }] });
                D.cam(D.wide(6.75, -2.9, { w: 2.35, h: 1.75, y: 0.72, up: 0.08 }));
                D.s.water = 0.05;
                await D.to('you', 6.85, -3.05, { v: run, face: 0.6 });
                D.act('you', 'stumble');
                D.mood('you', 'surprised');
                await say({ c: '#8a6a3a' });
              },
              async (D, say) => {
                D.s.water = null;
                D.on({ teacher: [1.62, -6.02, 0.8, { y: FY, mood: 'surprised' }] });
                D.look('teacher', labas(D, 6.8, -3));
                await say({
                  shot: D.cu('teacher', { w: 1.25, h: 1.12, abs: 0.2, dy: -0.14 }),
                  act: 'open',
                  mood: 'surprised',
                  look: labas(D, 6.8, -3),
                });
              },
              async (D, say) => {
                D.s.W.people(null);
                D.put('bangko', 1.46, FY, -6.45);
                D.off('tonton', 'isay');
                D.on({
                  you: [1.34, -6.4, 0.25, { y: FY, low: ['sit', { h: 0.33 }], mood: 'tender' }],
                  teacher: [2.0, -6.05, -1.1, { y: FY, mood: 'tender', open: false }],
                });
                D.act('teacher', 'crouch', { dur: 9 });
                D.put('pail', 1.42, FY, -5.98);
                D.put('tubig', 1.38, 0.46, -6.05);
                D.sfx('buhos');
                const t = say({ shot: D.wide(1.56, -6.1, { w: 1.75, h: 1.65, y: 0.8 }) });
                await D.wait(3.4);
                D.hide('tubig');
                D.off('teacher');
                D.on({ tino: [7.22, -2.92, 2.7, { open: false }] });
                D.wear('tino', { boots: true, gloves: true, cape: true });
                await alisin(D);
                D.s.W.baha(0.1);
                D.cam(D.wide(7.25, -3.0, { w: 2.45, h: 2.1, y: 0.92, up: 0.1 }));
                await t;
              },
            ],
          },
        ],
      };
    })(),
  },
  // ------------------------------------------------ the four endings
  ending(D, s, k) {
    D.music('warm');
    const W = field(D, 'morning', 'warm');
    if (k === 'baha') {
      W.baha(1, true);
      W.lutang.visible = true;
      D.put('bara', G[0] - 0.1, 0.06, G[1] + 0.08, 0.1).scale.setScalar(1.15);
      W.people('parents');
      D.on({
        tonton: [6.86, -1.88, 0.35, { mood: 'worried' }],
        you: [7.52, -1.8, -0.25, { mood: 'worried' }],
        isay: [8.24, -1.78, -0.5, { mood: 'worried' }],
      });
      for (const c of ['you', 'isay']) D.look(c, D.V(7.35, 0, -3.3));
      D.cam(D.wide(7.45, -2.4, { w: 2.75, h: 2.0, y: 0.84, up: 0.08 }));
      return;
    }
    if (k === 'lucky') {
      W.people('linis');
      D.on({
        tino: [6.72, -2.62, 0.4, { mood: 'happy' }],
        you: [7.42, -2.35, -0.35, { mood: 'tender' }],
        tonton: [7.98, -2.55, -0.5, { mood: 'happy' }],
        isay: [8.56, -2.22, -0.6, { mood: 'happy' }],
      });
      D.wear('tino', { gloves: true });
      D.give('walis', 'tino', { hand: 'R', y: 0.8, z: 0.26 });
      D.put('itim', 6.2, 0, -2.75);
      for (const c of kids3) D.look(c, 'tino');
      D.cam(D.wide(7.35, -2.5, { w: 2.7, h: 2.0, y: 0.94 }));
      return;
    }
    [0, 1, 2].forEach((i) => {
      const p = D.put('pasobote' + (i ? '#' + i : ''), 4.72 + i * 0.55, 1.55, -4.55);
      p.scale.setScalar(1.3);
    });
    W.people('linis');
    if (k === 'hero') {
      ['pasobote#3', 'pasobote#4'].forEach((p, i) => D.put(p, 6.55 + i * 2.05, 0, -3.1).scale.setScalar(1.7));
      D.on({
        teacher: [6.5, -2.34, 0.35, { mood: 'happy' }],
        tonton: [6.98, -2.02, 0.2, { mood: 'joy' }],
        you: [7.44, -1.94, 0.05, { mood: 'joy' }],
        sweet: [7.96, -1.92, -0.1, { mood: 'joy' }],
        isay: [8.54, -2.08, -0.35, { mood: 'joy' }],
        tino: [8.24, -2.8, -0.3, { mood: 'happy' }],
      });
      for (const c of ['teacher', ...kids3, 'sweet', 'tino']) D.look(c, 'cam');
      D.give('w_kuwaderno', 'tonton', { both: true, gap: 0.09, y: 0.62, z: 0.27, rx: 1.22, off: [0, 0.02, 0.03] });
      D.cam(D.wide(7.54, -2.2, { w: 2.85, h: 2.0, y: 0.94, push: 0.04 }));
      let t = 0;
      D.s.free.saya = (dt) => {
        t -= dt;
        if (t < 0) {
          t = 1.7;
          const l = ['you', 'isay', 'sweet', 'teacher', 'tino'],
            c = l[Math.floor(Math.random() * l.length)];
          D.act(c, /you|isay|sweet/.test(c) ? 'cheer' : 'clap');
        }
      };
      return;
    }
    D.put('w_kendi', 8.6, 0, -2.5, 0.4);
    D.on({
      isay: [7.2, -2.2, 0.35, { mood: 'happy' }],
      you: [7.82, -2.25, -0.35, { mood: 'happy' }],
      tonton: [8.34, -2.52, -0.5, { mood: 'happy' }],
    });
    D.cam(D.wide(7.6, -2.4, { w: 2.5, h: 1.85, y: 0.9 }));
  },
  endCue: async (D, say, s, l) => {
    delete D.s.free.saya;
    if (l.who === 'teacher') {
      D.look('teacher', 'you');
      D.look('you', 'teacher');
      await say({
        shot: D.group(['teacher', 'tonton', 'you', 'isay'], { pad: 0.62, h: 1.85, y: 0.98 }),
        act: 'clap',
        mood: 'joy',
        to: 'you',
      });
      return;
    }
    await say(toYou(D, l.who));
  },
};
