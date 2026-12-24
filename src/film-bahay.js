// Ang pag-arte sa Ang Umaapaw na Basurahan. Every line of stories/story-bahay.js has a place here, in the same order.
// Distances are in meters from the middle of each set; a line with no cue of its own is staged by the director.
import { run, brisk, S, PI, KINDS, hanay, drive, toYou, cut, mood } from './acts.js';
import { SET } from './mga-set.js';
const { sala, yard, clear } = SET;

// the four pails in a row with the family behind them. Used after either choice in the first scene
const apat = (D, x = 0, z = 0.12) => hanay(D, x, z, 0.44, 'balde', 0);
const pintura = (D, p, sec = 0.62) => {
  let q = Promise.resolve();
  p.forEach((b, i) => {
    q = q
      .then(() => {
        D.ok();
        D.sfx('cloth', 0.6);
        D.look('you', b);
        D.look('migo', b);
        return D.each(sec, (u) => b.userData.paint(u < 1 ? u * 0.98 : 1));
      })
      .then(() => {
        b.userData.bump(0.8);
        D.sfx('pick');
      });
    void i;
  });
  return D.mute(q);
};
const kulay = async (D, say, o = {}) => {
  // SWEET names the four colors, and each pail answers
  const at = [0.35, 1.75, 3.15, 4.4],
    p = KINDS.map((k) => D.s.thing('balde_' + k)),
    t = say({ act: 'open', mood: 'happy', ...o });
  at.forEach((s, i) =>
    D.wait(s)
      .then(() => {
        D.look('sweet', D.V((p[i].position.x - D.X) * 1.7, 0.62, 1.5));
        p[i].userData.bump(1.5);
        D.sfx('twinkle');
      })
      .catch(() => {}),
  );
  await t;
  D.look('sweet', 'you');
};
// a bag of everything, stuffed until it tears
const itim = (D, x, z, k = 1.35) => {
  const b = D.put('itim', x, 0, z, 0.2);
  b.scale.setScalar(k);
  return b;
};
const punit = (D, x, z, k = 1.2) => {
  D.hide('itim');
  const p = D.put('punit', x, 0, z, 0);
  p.scale.setScalar(k);
  return p;
};
// lights out, lights on
const ilaw = (D, v) => {
  D.s.W.ilawan(v);
  D.sky('clear', 0.25, v ? 'lit' : 'hush');
};

export default {
  cover(D) {
    sala(D);
    D.put('basurahan', 0.62, 0, 0.34, 0.1).scale.setScalar(1.12);
    D.on({
      mama: [-0.86, -0.42, 0.35, { mood: 'worried' }],
      you: [-0.34, 0.12, 0.3, { mood: 'worried' }],
      migo: [0.16, 0.34, 0.55, { mood: 'ouch' }],
      sweet: [1.16, -0.1, -0.42, { mood: 'happy' }],
    });
    D.act('migo', 'cough', { hold: true });
    D.act('sweet', 'wave', { hold: true });
    D.look('mama', D.s.thing('basurahan'));
    D.look('you', 'cam');
    D.look('sweet', 'cam');
    D.cam(D.wide(0.12, 0, { w: 2.62, h: 1.7, y: 0.8, push: 0.03 }));
  },
  scenes: {
    // ------------------------------------------------ Biyernes, 4:00 PM
    apaw: {
      near: 'mama',
      set(D) {
        sala(D);
        D.put('basurahan', 0.42, 0, -0.02, 0.1);
        D.on({
          you: [-0.74, 0.02, 0.75, { mood: 'worried' }],
          migo: [-0.16, 0.16, 0.75, { mood: 'worried' }],
          mama: [0.92, -0.62, -0.45, { mood: 'worried' }],
        });
        for (const c of ['you', 'migo', 'mama']) D.look(c, D.V(0.42, 0.5, -0.02));
        D.cam(D.on3('basurahan', { w: 0.98, h: 1.02, dy: 0.44, up: 0.16, push: 0.1 }));
      },
      cues: [
        async (D, say) => {
          const p = say({ shot: null });
          await D.wait(2.4);
          D.cam(D.wide(0.12, 0, { w: 2.2, h: 1.7, y: 0.8 }), 1.3);
          await p;
        },
        async (D, say) => {
          D.act('migo', 'cough', { dur: 3.4 });
          D.mood('mama', 'worried');
          await say({ shot: D.wide(0.08, 0, { w: 1.36, h: 1.22, y: 0.62 }), act: null, to: 'you', mood: 'ouch' });
        },
        async (D, say) => {
          D.look('migo', 'mama');
          D.face('migo', 0.5);
          await say({
            shot: D.group(['migo', 'mama', 'you'], { pad: 0.62, h: 1.55, y: 0.92 }),
            act: 'talkB',
            to: 'you',
          });
        },
        async (D, say) => {
          const d = D.V(1.5, 0.9, -2.2);
          for (const c of ['you', 'migo', 'mama']) {
            D.look(c, d);
            D.mood(c, 'surprised');
          }
          D.face('mama', 2.4, false);
          D.cam(D.wide(1.12, -1.6, { w: 1.7, h: 2.0, y: 0.98 }));
          await say({ c: '#1d7a37', y: 0.4 });
        },
        async (D, say) => {
          D.s.W.doorT = 1;
          D.sfx('door');
          D.on({ sweet: [1.5, -2.62, 0, { mood: 'happy' }] });
          D.face('mama', 0.6);
          await D.wait(0.35);
          const w = D.to('sweet', 1.56, -0.95, { v: brisk }).then(() =>
            D.to('sweet', 1.18, 0.2, { v: brisk, face: -0.45 }),
          );
          D.cam(D.wide(1.42, -0.9, { w: 1.5, h: 1.65, y: 0.72 }), 0.5);
          await w;
          D.look('sweet', 'you');
          D.music('play');
          mood(D, 'happy', 'you', 'migo', 'mama');
          await say({ shot: D.full('sweet', { w: 1.35, h: 1.3, abs: -0.18 }), act: 'wave', to: 'you' });
        },
        async (D, say) => {
          D.look('you', D.s.thing('basurahan'));
          D.face('you', 0.55);
          await say({ shot: D.cu('you', { abs: 0.18, w: 0.98 }), act: 'think', mood: 'think' });
        },
      ],
      hold(D) {
        for (const c of ['migo', 'mama', 'sweet']) D.look(c, 'you');
        D.look('you', 'sweet');
        D.cam(D.wide(0.22, 0, { w: 2.42, h: 1.62, y: 0.78 }), 0.6);
      },
      ways: [
        {
          like: /lalagyan|balde|timba|kulay|label|pintura|hiwalay|bukod|apat|gawa|bucket|pail|separate|paint|sort|segregat|recycl|bin/,
          bond: { mama: 1, migo: 1 },
          you: async (D, say) => {
            D.look('you', 'mama');
            D.look('mama', 'you');
            await say({ shot: D.cu('you', { w: 1.0 }), act: 'yay', mood: 'grin' });
          },
          cues: [
            async (D, say) => {
              cut(D, 'sala', 'sunny', 'day', {
                mama: [0.02, -1.12, 0, { mood: 'happy' }],
                you: [-0.64, -0.4, 0.25, { mood: 'sure' }],
                migo: [0.62, -0.36, -0.3, { mood: 'happy' }],
              });
              clear(D);
              const p = apat(D);
              D.give('brotsa', 'you', { hand: 'R', x: -0.02, y: 0.56, z: 0.34, rx: 0.9 });
              D.cam(D.wide(0, 0, { w: 2.0, h: 1.62, y: 0.74, up: 0.16 }));
              const t = say({ shot: null });
              await pintura(D, p, 0.78);
              D.act('migo', 'clap');
              D.mood('migo', 'joy');
              D.mood('you', 'joy');
              await t;
            },
            async (D, say) => {
              D.hide('brotsa');
              D.on({ sweet: [1.35, -0.62, -1.2, { mood: 'happy' }] });
              await D.to('sweet', 0.02, -0.52, { v: 1.7, face: 0 });
              await kulay(D, say, { shot: D.wide(0, 0, { w: 1.96, h: 1.4, y: 0.6, up: 0.1 }) });
            },
            async (D, say) => {
              D.look('mama', 'you');
              await say({
                shot: D.group(['you', 'mama', 'migo', 'sweet'], { pad: 0.62, h: 1.72, y: 0.92 }),
                act: 'clap',
                mood: 'joy',
              });
            },
          ],
        },
        {
          like: /siksik|isang supot|malaking supot|supot|trash bag|garbage bag|plastic bag|halo|halu|sabay|sama|isahan|plastik|one bag|stuff|together|everything/,
          bond: { migo: 0 },
          you: async (D, say) => {
            D.hide('basurahan');
            itim(D, 0.42, 0.1, 1.45);
            D.to('you', 0.02, 0.02, { v: run, face: 0.9 });
            D.to('migo', 0.8, 0.02, { v: run, face: -0.9 });
            await say({ shot: D.wide(0.4, 0, { w: 1.7, h: 1.45, y: 0.66 }), act: 'talkB', mood: 'grin' });
          },
          cues: [
            async (D, say) => {
              const b = D.s.thing('itim');
              D.act('you', 'pull', { dur: 2.2 });
              D.act('migo', 'pull', { dur: 2.2 });
              D.mood('you', 'sure');
              D.cam(D.wide(0.4, 0.05, { w: 1.55, h: 1.25, y: 0.52 }), 0.4);
              await D.each(1.1, (u) => {
                b.scale.set(1.45 + 0.35 * u, 1.45 + 0.12 * u, 1.45 + 0.3 * u);
                b.rotation.z = 0.05 * S(u * 38);
              });
              punit(D, 0.42, 0.12, 1.35);
              await say({ c: '#30343f' });
              for (const c of ['you', 'migo']) {
                D.mood(c, 'surprised');
                D.act(c, 'wobble');
              }
            },
            async (D, say) => {
              await say({
                shot: D.wide(0.62, 0, { w: 1.28, h: 1.16, y: 0.56 }),
                act: 'cheeks',
                mood: 'surprised',
                to: 'you',
              });
            },
            async (D, say) => {
              D.on({ papa: [-2.45, -1.0, 1.4] });
              D.s.thing('balde_b').userData.paint(0);
              D.give('balde_b', 'papa', { both: true, gap: 0.19, off: [0, -0.18, 0.05] });
              D.cam(D.wide(-0.25, -0.2, { w: 2.35, h: 1.8, y: 0.94 }), 0.6);
              await D.to('papa', -0.74, -0.34, { v: 2.0, face: 0.7 });
              for (const c of ['you', 'migo', 'mama']) D.look(c, 'papa');
              D.mood('you', 'worried');
              await say({ shot: D.two('papa', 'you', { pad: 0.66, h: 1.72, y: 0.98 }), act: null, to: 'you' });
            },
            async (D, say) => {
              cut(D, 'sala', 'sunny', 'day', {
                papa: [-0.6, -0.92, 0.2, { mood: 'happy' }],
                you: [-0.74, -0.42, 0.25, { mood: 'happy' }],
                migo: [0.72, -0.4, -0.3, { mood: 'happy' }],
                sweet: [0.02, -0.48, 0, { mood: 'happy' }],
                mama: [0.52, -0.95, -0.1, { mood: 'happy' }],
              });
              clear(D);
              apat(D).forEach((b) => b.userData.paint(1));
              await kulay(D, say, { shot: D.wide(0, 0, { w: 2.02, h: 1.72, y: 0.8, up: 0.08 }) });
            },
          ],
        },
      ],
    },
    // ------------------------------------------------ 4:30 PM, the first sorting
    hiwalay: {
      near: 'mama',
      pal: 'migo',
      set(D) {
        sala(D);
        hanay(D, 0, 0.35, 0.47);
        D.on({
          mama: [-0.84, -0.84, 0.35],
          you: [-0.42, -0.5, 0.12, { mood: 'sure' }],
          migo: [0.52, -0.52, -0.35, { mood: 'happy' }],
        });
        D.give('w_saging', 'migo', { both: true, gap: 0.07, off: [0, 0.02, 0.02] });
        D.look('mama', 'you');
        D.look('migo', 'you');
        D.cam(D.wide(0, 0, { w: 2.1, h: 1.8, y: 0.86, push: 0.03 }));
      },
      cues: [
        async (D, say) => {
          await say({ shot: D.two('mama', 'you', { pad: 0.7, h: 1.45, y: 1.0 }), act: 'think' });
        },
        async (D, say) => {
          await say({ shot: D.cu('migo', { w: 1.12, h: 1.0, abs: -0.18, dy: -0.12 }), act: null, mood: 'grin' });
          D.hide('w_saging');
        },
        async (D, say) => {
          const s = D.put('ipunan', 0.98, 0, 0.44, 0.1);
          D.on({ sweet: [1.42, 0.3, -0.35, { mood: 'happy' }] });
          D.off('mama');
          for (const c of ['you', 'migo']) D.look(c, 'sweet');
          D.look('sweet', 'cam');
          D.sfx('pop');
          s.userData.bump(1.6);
          await say({
            shot: D.wide(1.16, 0.3, { w: 1.34, h: 1.28, y: 0.62 }),
            act: 'point',
            ao: { at: [0.98, 0.42, 0.44] },
            mood: 'joy',
          });
        },
      ],
      ready(D) {
        D.hide('ipunan');
        D.off('sweet');
        D.on({
          mama: [-0.84, -0.84, 0.35],
          you: [-0.42, -0.5, 0.12, { mood: 'sure' }],
          migo: [0.52, -0.52, -0.35, { mood: 'happy' }],
        });
        D.look('mama', 'you');
      },
      sort: (D) => ({
        style: 'balde',
        at: [0, 0.35],
        gap: 0.47,
        react: (k) => {
          if (k === 'ok') {
            D.act('migo', ['cheer', 'clap', 'hop'][Math.floor(Math.random() * 3)]);
            mood(D, 'joy', 'migo');
            mood(D, 'happy', 'mama', 'you');
          } else if (k === 'no') {
            mood(D, 'think', 'you', 'migo');
            D.act('mama', 'think');
          } else {
            D.act('mama', 'nod');
            mood(D, 'happy', 'you', 'migo');
          }
        },
      }),
      after: async (D, say, s) => {
        const ok = s.log.at(-1).kind === 'good';
        D.look('mama', 'you');
        D.look('you', 'mama');
        mood(D, ok ? 'joy' : 'happy', 'you', 'migo');
        if (ok) D.act('you', 'cheer');
        await say({ shot: D.wide(0, 0, { w: 2.0, h: 1.7, y: 0.88 }), act: ok ? 'clap' : 'talkB', to: 'you' });
      },
    },
    // ------------------------------------------------ 5:00 PM, what goes into the compost
    kompost: (() => {
      const X = 1.32,
        Z = -0.86,
        SP = {
          gulay: [-0.7, -0.26],
          supot: [-0.24, -0.28],
          dahon: [0.24, -0.28],
          kanin: [0.7, -0.26],
          saging: [-0.66, 0.08],
          baterya: [-0.22, 0.1],
          itlog: [0.24, 0.1],
          damo: [0.68, 0.08],
        },
        K = 1.15;
      const lay = (D, id) => {
        const [x, z] = SP[id],
          p = D.put('w_' + id, X + x, 0.012, z, 0.1 * S(x * 9));
        p.scale.setScalar(K);
        return p;
      };
      return {
        near: 'lola',
        pal: 'lola',
        set(D) {
          const W = yard(D);
          W.gulayan(0.45);
          D.put('drum', X, 0, Z).userData.lid(1);
          D.on({ lola: [-0.62, -1.1, 1.3, { mood: 'happy' }], you: [-1.22, -0.92, 1.3], migo: [-1.66, -1.02, 1.3] });
          D.cam(D.wide(0.9, -0.8, { w: 2.6, h: 1.95, y: 0.86 }));
        },
        cues: [
          async (D, say) => {
            const t = say({ shot: null });
            D.to('lola', X - 0.62, Z - 0.06, { v: 1.2, face: 0.5 });
            D.wait(0.2).then(() => D.to('you', X + 0.58, Z + 0.22, { v: 1.9, face: -0.7 }));
            await D.wait(0.5).then(() => D.to('migo', X + 1.02, Z + 0.36, { v: 1.9, face: -0.8 }));
            D.look('you', D.s.thing('drum'));
            D.look('migo', D.s.thing('drum'));
            await t;
          },
          async (D, say) => {
            for (const id in SP) lay(D, id);
            D.look('you', 'lola');
            D.look('migo', 'lola');
            await say({ shot: D.cu('lola', { w: 1.05, h: 0.95, abs: 0.12 }), act: 'talkB', to: 'you' });
          },
          async (D, say) => {
            await say({
              shot: D.cu('migo', { w: 1.05, h: 0.95, abs: -0.25 }),
              act: 'shrug',
              mood: 'think',
              to: 'lola',
            });
          },
          async (D, say) => {
            D.act('lola', 'laugh');
            D.mood('lola', 'joy');
            D.sfx('twinkle');
            D.cam(D.group(['lola', 'you', 'migo'], { pad: 0.7, h: 1.6, y: 0.86 }), 0.3);
            await D.wait(0.9);
            await say({ shot: null, act: 'open', mood: 'happy' });
          },
        ],
        hold(D) {
          for (const c of ['lola', 'migo', 'you']) D.look(c, D.V(X, 0.2, 0));
          D.cam(D.wide(X, -0.35, { w: 2.0, h: 1.5, y: 0.58, up: 0.34, push: 0 }), 0.6);
        },
        toggle(D, s, id, on) {
          const k = 'w_' + id,
            p = D.s.thing(k),
            [x, z] = SP[id];
          p.visible = true;
          const a = D.A('you');
          a.acts.length = 0;
          a.act('talkR');
          D.look('you', p.position.clone());
          D.look('lola', p.position.clone());
          if (on) {
            D.toss(k, [X, 0.86, Z + 0.06], 0.42, { arc: 0.22, spin: [2, 3, 0] }).then(() => {
              if (D.ui.picks?.includes(id) || !D.ui.asking) {
                p.visible = false;
                D.sfx('hulog', 0.7);
              }
            });
          } else {
            p.position.set(D.X + X, 0.86, Z + 0.06);
            p.rotation.set(0, 0, 0);
            D.toss(k, [X + x, 0.012, z], 0.42, { arc: 0.22 });
          }
        },
        async packed(D, s, fb) {
          // what does not belong hops back out; then the lid goes on
          const bad = fb.rows.filter((r) => r[1] !== 'good').map((r) => r[0]);
          for (const id of s.picks) D.s.hide('w_' + id);
          D.cam(D.group(['lola', 'you', 'migo'], { pad: 0.55, h: 1.5, y: 0.74 }), 0.5);
          if (bad.length) {
            mood(D, 'worried', 'lola', 'you');
            await D.wait(0.4);
            for (const id of bad) {
              const p = lay(D, id),
                [x, z] = SP[id];
              p.position.set(D.X + X, 0.86, Z + 0.06);
              D.sfx('pop');
              await D.toss('w_' + id, [X + x, 0.012, z], 0.5, { arc: 0.5, spin: [6, 2, 0] });
            }
          } else {
            mood(D, 'joy', 'you', 'migo');
            D.act('migo', 'cheer');
          }
          const u = D.s.thing('drum').userData;
          await D.each(0.5, (k) => u.lid(1 - k));
          D.sfx('thud');
          await D.wait(0.2);
        },
        after: async (D, say, s) => {
          D.look('lola', 'you');
          D.look('you', 'lola');
          await say({
            shot: D.group(['lola', 'you', 'migo'], { pad: 0.6, h: 1.55, y: 0.82 }),
            act: s.log.at(-1).kind === 'good' ? 'clap' : 'talkB',
            to: 'you',
          });
        },
      };
    })(),
    // ------------------------------------------------ 5:30 PM, smoke next door
    usok: (() => {
      const F = [7.05, -0.62],
        usok = (D, k) => D.s.thing('siga').userData.k(k),
        pail = (D) => D.give('pail', 'neighbor', { both: true, gap: 0.13, y: 0.72, z: 0.3, off: [0, -0.1, 0.02] });
      return {
        near: 'lola',
        tone: 'tense',
        set(D) {
          yard(D, 'sunny', 'tense');
          D.put('siga', F[0], 0, F[1]);
          usok(D, 1);
          D.on({
            neighbor: [7.66, -0.92, -0.5, { mood: 'worried' }],
            lola: [5.3, -0.52, 1.1, { mood: 'worried' }],
            you: [5.98, -0.22, 1.1, { mood: 'worried' }],
          });
          for (const c of ['neighbor', 'lola', 'you']) D.look(c, D.V(F[0], 0.4, F[1]));
          D.cam(D.wide(F[0] - 0.1, F[1], { w: 1.75, h: 2.1, y: 0.95, push: 0.06 }));
        },
        cues: [
          undefined,
          async (D, say) => {
            D.act('lola', 'cough');
            D.wait(0.35).then(() => D.act('you', 'cough'));
            mood(D, 'ouch', 'lola', 'you');
            D.cam(D.two('lola', 'you', { pad: 0.74, h: 1.5, y: 0.86 }));
            await say({ c: '#5b6470' });
          },
          async (D, say) => {
            await say({
              shot: D.two('lola', 'you', { pad: 0.7, h: 1.45, y: 0.88 }),
              act: 'point',
              ao: { at: [F[0], 0.7, F[1]] },
              look: D.V(F[0], 0.7, F[1]),
            });
          },
          async (D, say) => {
            D.face('neighbor', -0.55);
            await say({ shot: D.cu('neighbor', { w: 1.05, abs: -0.18 }), act: 'shrug', mood: 'worried', to: 'you' });
          },
          async (D, say) => {
            D.mood('neighbor', 'worried');
            await say({ shot: D.cu('you', { w: 1.0, abs: 0.35 }), act: 'think', mood: 'think' });
          },
        ],
        hold(D) {
          D.look('you', 'neighbor');
          D.look('lola', 'you');
          D.look('neighbor', 'you');
          D.cam(D.wide(6.5, -0.55, { w: 2.62, h: 1.8, y: 0.84 }), 0.6);
        },
        aside: [
          [
            /\b(911|bumbero|barangay|tanod|kapitan|report|isumbong)\b/,
            'Puwede rin ’yon, apo. Pero kausapin muna natin si Bing. Mabait naman siya.',
          ],
          [
            /\b(\w*s(?:um)?igaw\w*|shout|scream|yell)\b/,
            'Maliit pa naman ang siga, apo. Mas mabuti kung kakausapin natin siya nang maayos.',
          ],
        ],
        ways: [
          {
            like: /bawal|kompost|sabihin|pagsabi|alok|usap|kausap|tubig|buhus|patay|tigil|pakiusap|galang|compost|tell|talk|ask|water|stop burning|illegal|law/,
            sure: /\b(?:bawal|tigil|itigil|patayin|kompost|compost|(?:huwag|wag|don't|dont|do not|stop)(?: \w+){0,3}? (?:mag|i)?(?:su)?(?:sun[ou]g\w*|burn\w*))\b/,
            bond: { neighbor: 1, lola: 1 },
            async go(D) {
              D.to('you', 6.42, -0.1, { v: brisk, face: 0.95 });
            },
            you: async (D, say) => {
              D.look('neighbor', 'you');
              await say({
                shot: D.two('you', 'neighbor', { pad: 0.66, h: 1.55, y: 0.9 }),
                act: 'talkB',
                to: 'neighbor',
              });
            },
            cues: [
              async (D, say) => {
                pail(D);
                const t = say({ shot: D.wide(F[0] + 0.05, F[1], { w: 1.75, h: 1.75, y: 0.82 }) });
                D.look('neighbor', D.V(F[0], 0.2, F[1]));
                D.face('neighbor', -1.0);
                await D.wait(0.8);
                D.act('neighbor', 'bow', { dur: 2.0 });
                D.sfx('buhos');
                const w = D.put('tubig', F[0] + 0.06, 0.52, F[1] + 0.04);
                w.scale.setScalar(1.7);
                D.sfx('spray', 0.7);
                await D.each(1.7, (u) => usok(D, 1 - u));
                D.hide('tubig');
                D.sky('sunny');
                D.music('play');
                mood(D, 'happy', 'you', 'lola', 'neighbor');
                await t;
              },
              async (D, say) => {
                D.hide('pail');
                D.face('neighbor', -0.5);
                await say({ shot: D.cu('neighbor', { w: 1.05, abs: -0.15 }), act: 'heart', to: 'you' });
              },
              async (D, say) => {
                D.to('lola', 5.72, -0.24, { v: 1.4, face: 'you' });
                D.to('you', 6.28, -0.1, { v: 0.8, face: -0.9 });
                await D.wait(0.7);
                D.look('you', 'lola');
                D.mood('you', 'joy');
                D.act('lola', 'pat', { with: 'you' });
                await say({ shot: D.two('lola', 'you', { pad: 0.8, h: 1.5, y: 0.9 }), act: null, to: 'you' });
              },
            ],
          },
          {
            like: /pasok|bintana|sara|loob|uwi|iwas|layo|inside|window|close|go home|away/,
            sure: /\b(?:umiwas|iiwas|iwasan)\b/,
            bond: { lola: 0 },
            you: async (D, say) => {
              D.look('you', 'lola');
              D.face('you', -0.6);
              await say({ shot: D.two('lola', 'you', { pad: 0.72, h: 1.45, y: 0.88 }), act: 'talkB', to: 'lola' });
            },
            cues: [
              async (D, say) => {
                cut(D, 'sala', 'sunny', 'day', {
                  you: [-0.62, -1.62, -0.5, { mood: 'worried' }],
                  lola: [-1.42, -1.5, 0.5, { mood: 'worried' }],
                });
                clear(D);
                D.put('siga', -0.98, -0.14, -4.0).scale.setScalar(1.35);
                usok(D, 1);
                D.sfx('slide');
                const o = D.V(-1.0, 1.5, -4);
                D.look('you', o);
                D.look('lola', o);
                await say({ shot: D.wide(-1.02, -1.9, { w: 1.72, h: 1.72, y: 1.08, up: 0.0 }) });
              },
              async (D, say) => {
                D.look('you', 'lola');
                await say({ shot: D.two('lola', 'you', { pad: 0.7, h: 1.45, y: 0.9 }), act: 'heart', to: 'you' });
              },
            ],
          },
          {
            like: /tulong|tulungan|sunog|sunugin|siga|sindi|apoy|dagdag|papel|help|burn|fire|add/,
            bond: { lola: -1 },
            async go(D) {
              D.to('you', 6.45, -0.1, { v: run, face: 0.95 });
              D.give('w_tsitsirya', 'you', { hand: 'R' });
            },
            you: { act: null, mood: 'grin' },
            cues: [
              async (D, say) => {
                D.toss('w_tsitsirya', [F[0], 0.2, F[1]], 0.45, { arc: 0.4, spin: [4, 3, 0] }).then(() =>
                  D.hide('w_tsitsirya'),
                );
                D.act('you', 'throw');
                await D.wait(0.5);
                usok(D, 1.7);
                D.s.thing('siga').scale.setScalar(1.45);
                D.sky('gusty', 1.2);
                D.sfx('roar');
                D.cam(D.wide(6.6, -0.5, { w: 2.5, h: 2.0, y: 0.96 }), 0.4);
                for (const c of ['you', 'lola', 'neighbor']) {
                  D.act(c, 'cough', { dur: 2.4 });
                  D.mood(c, 'ouch');
                }
                await say({ c: '#30343f' });
              },
              async (D, say) => {
                D.to('you', 5.98, -0.12, { v: run, face: 0.6 });
                await say({
                  shot: D.two('lola', 'you', { pad: 0.74, h: 1.5, y: 0.88 }),
                  act: 'open',
                  mood: 'worried',
                  to: 'you',
                });
              },
              async (D, say) => {
                pail(D);
                D.face('neighbor', -1.0);
                const t = say({ shot: D.wide(6.62, -0.5, { w: 2.5, h: 1.8, y: 0.86 }) });
                D.sfx('buhos');
                const w = D.put('tubig', F[0] + 0.06, 0.52, F[1] + 0.04);
                w.scale.setScalar(1.7);
                await D.each(1.6, (u) => usok(D, 1.7 * (1 - u)));
                D.hide('tubig');
                D.sky('sunny', 1);
                for (const c of ['you', 'lola', 'neighbor']) D.act(c, 'wipe');
                await t;
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ 7:00 PM, the burnt-out bulb
    bumbilya: (() => {
      const TB = [0.42, -0.38],
        old = (D) => D.put('w_bumbilya', TB[0] - 0.36, 0.612 + 0.055, TB[1] + 0.1, 0.3, 0, 1.25);
      return {
        near: 'papa',
        set(D) {
          const W = sala(D, 'clear', 'lit', 'soft');
          W.table.visible = true;
          W.table.position.set(TB[0], 0, TB[1]);
          D.put('kahon', TB[0] + 0.24, 0.612, TB[1] - 0.1, -0.12).userData.sara(0);
          D.on({ you: [0.52, 0.42, 0.7], migo: [0.98, 0.52, 0.5], papa: [1.42, -0.6, -0.3] });
          const l = D.V(1.62, 2.2, -0.72);
          for (const c of ['you', 'migo', 'papa']) D.look(c, l);
          D.cam(D.wide(1.52, -0.7, { w: 1.12, h: 1.12, y: 2.02, push: 0.05 }));
        },
        cues: [
          async (D, say) => {
            const t = say({ c: '#8a6d00', y: 0.4 });
            for (const v of [0, 1, 0, 1, 0]) {
              ilaw(D, v);
              await D.wait(v ? 0.16 : 0.12);
            }
            mood(D, 'surprised', 'you', 'migo');
            await t;
          },
          async (D, say) => {
            D.put('stool', 1.46, 0, -0.52);
            D.on({ papa: [1.46, -0.54, 0.05, { y: 0.3, mood: 'sure' }] });
            D.look('papa', D.V(1.62, 2.1, -0.4));
            D.cam(D.wide(1.2, -0.4, { w: 1.75, h: 2.35, y: 1.24 }));
            D.act('papa', 'reach', { at: [1.6, 2.1, -0.46], dur: 3.6, lean: -0.04 });
            const t = say({ shot: null });
            await D.wait(2.0);
            D.sfx('pick');
            ilaw(D, 1);
            mood(D, 'happy', 'you', 'migo', 'papa');
            D.act('migo', 'clap');
            await t;
          },
          async (D, say) => {
            D.hide('stool');
            D.on({
              papa: [1.34, -0.72, -0.5],
              migo: [-0.44, -0.1, 1.15, { mood: 'grin', open: false }],
              you: [1.06, 0.2, -0.7],
            });
            old(D);
            D.look('papa', 'migo');
            D.look('you', 'migo');
            D.act('migo', 'reach', { at: [TB[0] - 0.46, 0.76, TB[1] + 0.14], dur: 4.2, hand: 'L' });
            await say({
              shot: D.wide(-0.06, -0.1, { w: 1.36, h: 1.22, y: 0.74, up: 0.12 }),
              act: null,
              look: D.V(TB[0] - 0.36, 0.72, TB[1] + 0.1),
              mood: 'grin',
            });
          },
          async (D, say) => {
            D.on({ sweet: [-2.1, 0.62, 1.4, { mood: 'worried' }] });
            D.music('tense');
            D.cam(D.wide(-0.45, 0.1, { w: 2.1, h: 1.45, y: 0.72 }), 0.3);
            await D.to('sweet', -1.04, 0.34, { v: 2.0, face: 0.75 });
            D.A('migo').acts.length = 0;
            D.mood('migo', 'surprised');
            D.look('migo', 'sweet');
            D.face('migo', -0.5);
            await say({ shot: D.full('sweet', { w: 1.36, h: 1.26, abs: 0.12 }), act: 'open', to: 'migo' });
          },
        ],
        hold(D) {
          D.look('you', D.s.thing('w_bumbilya'));
          D.look('papa', 'you');
          D.look('sweet', 'you');
          D.look('migo', 'you');
          D.cam(D.wide(0.08, 0, { w: 2.62, h: 1.8, y: 0.88 }), 0.6);
        },
        aside: [
          [
            /\b(junk ?shop|ibenta|benta)\b/,
            'Hindi ito tinatanggap sa ordinaryong junk shop, anak. Saan kaya ito safe itabi?',
          ],
        ],
        ways: [
          {
            like: /tabi|kahon|papa|label|espesyal|nakatatanda|matanda|tawag|sabihin|box|adult|dad|special|mrf|barangay|ingat|don't touch|careful/,
            sure: /\b(?:papa|kahon|mrf|espesyal)\b(?!.*\bitim)/,
            bond: { papa: 1 },
            you: async (D, say) => {
              D.look('you', 'migo');
              await say({ shot: D.cu('you', { w: 1.1, abs: -0.3 }), act: 'open', mood: 'sure' });
            },
            cues: [
              async (D, say) => {
                const k = D.s.thing('kahon').userData;
                await D.to('papa', 0.6, -0.98, { v: 1.8, face: -0.15 });
                D.look('papa', D.s.thing('w_bumbilya'));
                D.act('papa', 'reach', { at: [TB[0] - 0.28, 0.76, TB[1] + 0.02], dur: 1.3 });
                const t = say({ shot: D.wide(0.36, -0.4, { w: 1.55, h: 1.7, y: 0.98, up: 0.08 }) });
                await D.wait(0.7);
                D.sfx('pick');
                D.act('papa', 'reach', { at: [TB[0] + 0.22, 0.92, TB[1] - 0.06], dur: 1.4 });
                await D.toss('w_bumbilya', [TB[0] + 0.24, 0.74, TB[1] - 0.1], 0.8, { arc: 0.16 });
                D.hide('w_bumbilya');
                await D.each(0.45, (u) => k.sara(u));
                D.sfx('thud', 0.5);
                await t;
              },
              async (D, say) => {
                D.s.W.table.visible = false;
                D.on({ papa: [0.52, -0.42, -0.1, { mood: 'happy' }] });
                D.give('kahon', 'papa', { both: true, gap: 0.2, y: 1.02, z: 0.3, off: [0, -0.12, 0.1] });
                for (const c of ['you', 'migo', 'sweet']) D.look(c, 'papa');
                await say({
                  shot: D.cu('papa', { w: 1.12, h: 1.16, dy: -0.2, abs: -0.06 }),
                  act: null,
                  look: D.V(-0.1, 1.0, 1.0),
                });
              },
              async (D, say) => {
                D.give('truck', 'migo', { both: true, gap: 0.1, off: [0, 0.0, 0.03], ry: -PI / 2 + 0.35 });
                D.face('migo', 0.12);
                D.music('play');
                await say({
                  shot: D.cu('migo', { w: 1.15, h: 1.02, dy: -0.12, abs: 0.05 }),
                  act: null,
                  mood: 'joy',
                  to: 'you',
                });
              },
            ],
          },
          {
            like: /itim|hulog|hawak|tapon|basurahan|residual|laro|laru|black|throw|trash|play|bin/,
            bond: { papa: 0 },
            async go(D) {
              D.s.W.table.visible = false;
              D.hide('kahon');
              D.put('balde_t', 0.62, 0, 0.34).userData.paint(1);
              D.on({ you: [0.06, 0.1, 0.9, { mood: 'grin' }], migo: [-0.46, -0.16, 0.8] });
              D.give('w_bumbilya', 'you', { hand: 'R', off: [0, 0.02, 0.02] });
            },
            you: { act: null, mood: 'grin' },
            cues: [
              async (D, say) => {
                D.cam(D.wide(0.45, 0.15, { w: 1.55, h: 1.5, y: 0.66 }), 0.3);
                D.act('you', 'throw');
                await D.wait(0.35);
                await D.toss('w_bumbilya', [0.62, 0.34, 0.34], 0.4, { arc: 0.3, spin: [3, 0, 2] });
                D.hide('w_bumbilya');
                const b = D.s.thing('balde_t');
                b.userData.bump(2);
                D.put('cflbasag', 0.98, 0, 0.44).scale.set(1.3, 1.6, 1.3);
                await say({ c: '#5b6470' });
                for (const c of ['you', 'migo', 'papa']) {
                  D.mood(c, 'surprised');
                }
                D.act('you', 'wobble');
              },
              async (D, say) => {
                D.to('you', -0.42, -0.42, { v: run, face: 0.7 });
                D.to('migo', -0.8, -0.36, { v: run, face: 0.7 });
                await say({
                  shot: D.full('sweet', { w: 1.34, h: 1.26, abs: 0.12 }),
                  act: 'open',
                  mood: 'surprised',
                  to: 'you',
                });
              },
              async (D, say) => {
                const t0 = [
                    ['you', -0.66, -0.66, 0.1],
                    ['migo', -0.2, -0.34, -0.1],
                    ['sweet', 0.42, -0.3, -0.3],
                    ['papa', 0.98, -0.72, -0.3],
                  ],
                  m = {};
                for (const [c, x, z, f] of t0) m[c] = [x, z, f, { mood: 'worried' }];
                cut(D, 'yard', 'clear', null, m);
                yard.ready(D);
                D.s.W.doorT = D.s.W.doorK = 1;
                D.s.W.glow.visible = true;
                D.on({ mama: [0.02, -2.02, 0, { mood: 'neutral' }] });
                D.to('mama', 0.12, -1.3, { v: 1.2, face: 0 });
                D.sfx('slide');
                await say({ shot: D.wide(0.16, -0.6, { w: 2.45, h: 2.05, y: 0.98 }) });
              },
              async (D, say) => {
                D.wear('papa', { gloves: true });
                D.look('papa', 'you');
                await say({ shot: D.cu('papa', { w: 1.25, h: 1.18, dy: -0.18, abs: -0.05 }), act: 'open', to: 'you' });
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ 8:00 PM, the broken glass
    basag: (() => {
      const B = [0.42, 0.36],
        bubog = (D) => {
          const g = D.put('bubog', B[0], 0.004, B[1]);
          g.scale.set(1.5, 2.2, 1.5);
          return g;
        };
      return {
        near: 'mama',
        tone: 'tense',
        set(D) {
          sala(D, 'clear', 'lit', 'soft');
          D.on({ you: [-0.62, 0.06, 0.7], migo: [0.08, -0.12, 0.5, { mood: 'happy' }], mama: [1.16, -0.5, -0.6] });
          D.give('baso', 'migo', { hand: 'L', off: [0, -0.04, 0.02] });
          D.look('migo', 'mama');
          D.cam(D.full('migo', { w: 1.35, h: 1.3, y: 0.5 }));
        },
        cues: [
          async (D, say) => {
            await D.wait(0.3);
            D.mood('migo', 'surprised');
            await D.toss('baso', [B[0], 0.03, B[1]], 0.42, { arc: 0.16, spin: [2, 1, 4] });
            D.hide('baso');
            bubog(D);
            D.cam(D.wide(0.22, 0.1, { w: 1.7, h: 1.45, y: 0.6, up: 0.1 }));
            for (const c of ['you', 'mama']) {
              D.mood(c, 'surprised');
              D.look(c, D.V(B[0], 0, B[1]));
            }
            await say({ c: '#2f7f8f' });
          },
          async (D, say) => {
            D.to('migo', -0.08, -0.38, { v: brisk, face: 0.6 });
            await say({ shot: D.cu('migo', { w: 1.02, abs: 0.05 }), act: 'heart', to: 'mama' });
          },
          async (D, say) => {
            D.to('mama', 0.92, -0.42, { v: 1.3, face: -0.6 });
            await say({
              shot: D.group(['you', 'migo', 'mama'], { pad: 0.6, h: 1.65, y: 0.84 }),
              act: 'open',
              mood: 'worried',
              to: 'migo',
            });
          },
          async (D, say) => {
            await say({ shot: D.cu('you', { w: 1.0, abs: 0.1 }), act: 'think', mood: 'worried' });
          },
        ],
        hold(D) {
          D.look('you', D.V(B[0], 0, B[1]));
          D.look('mama', 'you');
          D.look('migo', 'you');
          D.cam(D.wide(0.16, 0, { w: 2.25, h: 1.75, y: 0.8, up: 0.08 }), 0.6);
        },
        ways: [
          {
            like: /mama|dyaryo|balot|label|walis|nakatatanda|matanda|ipaubaya|tawag|sabihin|huwag hawakan|newspaper|wrap|adult|mom|sweep|broom|careful/,
            sure: /\b(?:mama|nakatatanda|dyaryo|walis|ipaubaya)\b/,
            bond: { mama: 1 },
            you: async (D, say) => {
              D.look('you', 'mama');
              await say({
                shot: D.two('you', 'mama', { pad: 0.66, h: 1.55, y: 0.94 }),
                act: 'talkB',
                mood: 'sure',
                to: 'mama',
              });
            },
            cues: [
              async (D, say) => {
                D.to('you', -0.86, -0.42, { v: run, face: 0.7 });
                D.to('migo', -0.42, -0.62, { v: run, face: 0.6 });
                await D.to('mama', 0.98, 0.1, { v: 1.6, face: -0.75 });
                D.give('walis', 'mama', { hand: 'R', x: -0.02, y: 0.84, z: 0.36, rx: 0.28 });
                D.put('pandakot', B[0] - 0.36, 0, B[1] + 0.02, -PI / 2);
                const h = D.A('mama').holdR,
                  g = D.s.thing('bubog'),
                  x0 = h.x,
                  gx = g.position.x;
                D.cam(D.wide(0.45, 0.2, { w: 1.62, h: 1.72, y: 0.78, up: 0.08 }), 0.4);
                const t = say({ shot: null });
                await D.each(2.2, (u) => {
                  h.x = x0 + 0.13 * S(u * 22);
                  g.position.x = gx - 0.34 * u;
                  g.scale.set(1.5 - 1.15 * u, 2.2 - 1.2 * u, 1.5 - 1.15 * u);
                });
                D.sfx('cloth');
                D.hide('bubog', 'walis', 'pandakot');
                D.give('balot', 'mama', { both: true, gap: 0.16, y: 0.92, z: 0.28, off: [0, -0.05, 0.06] });
                D.face('mama', -0.15);
                D.mood('mama', 'happy');
                await t;
              },
              async (D, say) => {
                D.s.drop('balot');
                await D.to('you', 0.3, 0.18, { v: run, face: 0 });
                D.give('balot', 'you', { both: true, gap: 0.16, y: 0.6, z: 0.26, off: [0, -0.05, 0.06] });
                D.music('play');
                D.sfx('pick');
                await say({
                  shot: D.full('you', { w: 1.15, h: 1.22, abs: 0, y: 0.66 }),
                  act: null,
                  look: D.V(0.2, 1.0, 3.2),
                  mood: 'grin',
                });
              },
              async (D, say) => {
                D.look('mama', 'you');
                D.look('you', 'mama');
                D.mood('migo', 'happy');
                await say({
                  shot: D.two('you', 'mama', { pad: 0.7, h: 1.55, y: 0.94 }),
                  act: 'heart',
                  mood: 'tender',
                  to: 'you',
                });
              },
            ],
          },
          {
            like: /pulot|pulut|kamay|supot|ako na|dampot|damput|pick|hand|myself|bag/,
            bond: { mama: -1 },
            async go(D) {
              D.to('you', 0.02, 0.36, { v: run, face: 1.0 });
            },
            you: { act: 'talkR', mood: 'sure' },
            cues: [
              async (D, say) => {
                D.look('you', D.V(B[0], 0, B[1]));
                D.cam(D.wide(0.2, 0.2, { w: 1.5, h: 1.4, y: 0.6 }), 0.3);
                D.act('you', 'pick', { dur: 1.5 });
                await D.wait(1.1);
                D.mood('you', 'ouch');
                D.mood('mama', 'surprised');
                D.mood('migo', 'afraid');
                await say({ c: '#c2410c' });
              },
              async (D, say) => {
                const w = D.to('mama', 0.62, 0.02, { v: run, face: 'you' });
                D.act('you', 'heart', { dur: 4 });
                D.face('you', 0.6);
                await w;
                D.look('you', 'mama');
                D.act('mama', 'hug', { with: 'you', dur: 3.4 });
                await say({ shot: D.two('you', 'mama', { pad: 0.74, h: 1.55, y: 0.9 }), act: null, to: 'you' });
              },
              async (D, say) => {
                cut(D, 'sala', 'clear', 'lit', {
                  you: [-0.7, -0.3, 0.45, { mood: 'tender' }],
                  mama: [-0.16, -0.62, -0.1, { mood: 'tender' }],
                });
                clear(D);
                const b = itim(D, 0.62, 0.12, 1.3);
                D.put('bubogmini', 0.62, 0.2, 0.42, 0.3, 1.25, 0);
                D.look('mama', 'you');
                D.look('you', b);
                await say({ shot: D.wide(0.02, 0, { w: 1.95, h: 1.75, y: 0.84 }) });
                D.cam(D.on3('itim', { w: 0.85, h: 0.85, dy: 0.2, up: 0.12 }), 0.6);
                await D.wait(0.9);
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ Sabado, 7:00 AM
    bayong: {
      near: 'papa',
      set(D) {
        yard(D, 'morning');
        D.on({ papa: [0.46, -1.02, -0.35], you: [-0.32, -0.8, 0.45] });
        D.s.W.doorT = D.s.W.doorK = 0.6;
        D.look('papa', 'you');
        D.look('you', 'papa');
        D.cam(D.wide(0.05, -1.0, { w: 2.5, h: 2.1, y: 1.02 }));
      },
      cues: [
        undefined,
        async (D, say) => {
          await say({ shot: D.two('you', 'papa', { pad: 0.7, h: 1.7, y: 0.96 }), act: 'talkB', to: 'you' });
        },
      ],
      hold(D) {
        D.cam(D.two('you', 'papa', { pad: 0.74, h: 1.7, y: 0.96 }), 0.5);
      },
      ways: [
        {
          like: /bayong|baunan|lalagyan|sariling|sarili|eco ?bag|reusable|own bag|container|basket|magdala|dala/,
          sure: /\b(?:bayong|baunan|eco ?bag)\b/,
          bond: { papa: 1 },
          async go(D) {
            D.s.thing('bayong').userData.laman(0);
            D.s.thing('baunan').userData.laman(0);
            D.give('bayong', 'you', { hand: 'L', y: 0.52, x: 0.24 });
            D.give('baunan', 'you', { hand: 'R', y: 0.7, z: 0.24, x: -0.12 });
          },
          you: async (D, say) => {
            await say({
              shot: D.full('you', { w: 1.25, h: 1.3, abs: 0.1, y: 0.6 }),
              act: null,
              mood: 'joy',
              to: 'papa',
            });
          },
          cues: [
            async (D, say) => {
              cut(D, 'yard', 'sunny', null, {
                papa: [4.1, -0.45, -1.4, { mood: 'happy' }],
                you: [3.45, -0.2, -1.4, { mood: 'happy' }],
                mama: [-0.1, -1.15, 0.6, { mood: 'happy' }],
              });
              yard.ready(D);
              D.s.thing('bayong').userData.laman(1);
              D.give('bayong', 'papa', { hand: 'R', y: 0.76 });
              D.give('baunan', 'you', { both: true, gap: 0.1, y: 0.6, z: 0.24 });
              D.to('papa', 1.02, -0.62, { v: 1.55, face: -0.4 });
              D.to('you', 0.42, -0.36, { v: 1.55, face: -0.4 });
              D.cam(
                D.free([1.9, 1.1, 6.3], [2.5, 0.86, -0.5], 33, {
                  to: [
                    [0.9, 1.05, 5.5],
                    [0.62, 0.86, -0.6],
                  ],
                  sec: 3.4,
                }),
              );
              await say({ shot: null });
            },
            async (D, say) => {
              D.look('papa', 'you');
              D.look('you', 'papa');
              D.face('papa', -0.35);
              await say({ shot: D.two('you', 'papa', { pad: 0.78, h: 1.75, y: 0.94 }), act: 'talkL', to: 'you' });
            },
          ],
        },
        {
          like: /wala|huwag|libre|supot|plastik|plastic|nothing|free|bahala|bili/,
          bond: { papa: 0 },
          you: { act: 'shrug', mood: 'happy' },
          cues: [
            async (D, say) => {
              cut(D, 'yard', 'sunny', null, {
                papa: [3.9, -0.55, -1.4],
                you: [3.25, -0.3, -1.4],
                mama: [-0.1, -1.05, 0.7],
              });
              yard.ready(D);
              ['plastikan#1', 'plastikan#2'].forEach((p, i) => D.give(p, 'papa', { hand: i ? 'L' : 'R', y: 0.8 }));
              D.give('plastikan#3', 'you', { hand: 'R', y: 0.56 });
              D.give('plastikan#4', 'you', { hand: 'L', y: 0.56 });
              D.to('papa', 1.16, -0.72, { v: 1.55, face: -0.4 });
              D.to('you', 0.52, -0.42, { v: 1.55, face: -0.4 });
              D.cam(
                D.free([1.9, 1.1, 6.3], [2.4, 0.86, -0.5], 33, {
                  to: [
                    [0.9, 1.05, 5.5],
                    [0.62, 0.86, -0.6],
                  ],
                  sec: 3.4,
                }),
              );
              await say({ shot: null });
            },
            async (D, say) => {
              D.look('mama', 'you');
              mood(D, 'worried', 'you', 'papa');
              await say({
                shot: D.group(['mama', 'you', 'papa'], { pad: 0.56, h: 1.8, y: 0.94 }),
                act: 'open',
                to: 'you',
              });
            },
          ],
        },
      ],
    },
    // ------------------------------------------------ 9:00 AM, the truck is here
    hakot: (() => {
      const TX = -3.05,
        TZ = 1.86,
        trak = (D, x) => D.put('trak', x, -0.05, TZ),
        pails = (D) => {
          KINDS.forEach((k, i) => {
            const p = D.put('balde_' + k, 0.26 + i * 0.42, 0, 1.02, 0);
            p.userData.paint(1);
          });
        };
      return {
        near: 'papa',
        set(D) {
          yard(D);
          trak(D, 9.5);
          pails(D);
          D.on({ you: [0.52, 0.42, 0.2, { mood: 'happy' }], papa: [1.18, 0.22, -0.1, { mood: 'happy' }] });
          for (const c of ['you', 'papa']) D.look(c, D.V(9, 1, 2));
          D.cam(D.wide(0.75, 1.0, { w: 2.9, h: 2.4, y: 1.0, push: 0.02 }));
        },
        cues: [
          async (D, say) => {
            D.s.thing('trak').userData.on = true;
            D.sfx('jeep');
            const go = drive(D, 'trak', TX, 3.6, { y: -0.05 });
            D.wait(0.5).then(() => D.sfx('kleng'));
            const t = say({ c: '#1d7a37', y: 0.36, sound: 'kleng', sec: 2.0 });
            D.s.thing('trak').userData.ring?.();
            D.s.free.tingin = () => {
              for (const c of ['you', 'papa']) D.look(c, D.s.thing('trak').position.clone().setY(1));
            };
            await go;
            delete D.s.free.tingin;
            await t;
            D.sfx('creak');
          },
          async (D, say) => {
            D.on({ dado: [-0.72, 1.55, 0.7, { mood: 'happy' }] });
            D.wear('dado', { gloves: '#ff9a2e' });
            D.to('dado', -0.24, 1.12, { v: brisk, face: 0.75 });
            D.look('you', 'dado');
            D.look('papa', 'dado');
            await D.wait(0.4);
            D.act('you', 'wave');
            await say({ shot: D.wide(-0.02, 1.1, { w: 1.75, h: 1.9, y: 1.02 }), act: 'wave', mood: 'grin', to: 'you' });
          },
          async (D, say, s) => {
            if (s.flags.bubog) {
              const b = D.s.thing('itim');
              D.give('itim', 'dado', { hand: 'R', y: 0.7, z: 0.3, x: -0.12, off: [0, -0.34, 0.02] });
              b.scale.setScalar(1.1);
              D.music('tense');
              mood(D, 'worried', 'you', 'papa');
              D.act('dado', 'wobble');
              D.sfx('ouch');
              await say({
                shot: D.full('dado', { w: 1.45, h: 1.72, abs: 0.25, y: 0.98 }),
                act: null,
                mood: 'ouch',
                to: 'you',
              });
              D.hide('itim');
              D.mood('dado', 'worried');
            } else {
              D.give('balot', 'dado', { both: true, gap: 0.17, y: 1.0, z: 0.3, off: [0, -0.05, 0.06] });
              D.face('dado', 0.2);
              await say({
                shot: D.full('dado', { w: 1.3, h: 1.4, abs: 0.05, y: 1.12 }),
                act: null,
                mood: 'grin',
                to: 'you',
              });
            }
          },
          async (D, say) => {
            D.mood('dado', 'happy');
            await say({ shot: D.cu('you', { w: 1.0, abs: -0.25 }), act: 'think', mood: 'tender', look: D.A('dado') });
          },
        ],
        hold(D) {
          D.hide('balot');
          D.face('dado', 0.75);
          D.look('dado', 'you');
          D.look('you', 'dado');
          D.look('papa', 'you');
          D.cam(D.wide(0.46, 0.8, { w: 2.35, h: 1.95, y: 0.94 }), 0.6);
        },
        ways: [
          {
            like: /abot|iabot|hiwalay|isa isa|salamat|pasalamat|bigay|ibigay|tulong|hand|give|thank|separate|one by one/,
            sure: /\b(?:salamat|iabot|thank)\b/,
            bond: { dado: 1, papa: 1 },
            async go(D) {
              D.give('balde_r', 'you', { both: true, gap: 0.19, y: 0.6, z: 0.26, off: [0, -0.24, 0.1] });
              D.to('you', 0.4, 0.96, { v: brisk, face: -0.6 });
              D.to('dado', -0.36, 1.1, { v: brisk, face: 0.75 });
              await D.wait(0.5);
            },
            you: async (D, say) => {
              await say({
                shot: D.two('dado', 'you', { pad: 0.74, h: 1.75, y: 0.94 }),
                act: null,
                mood: 'joy',
                to: 'dado',
              });
            },
            cues: [
              async (D, say) => {
                D.s.drop('balde_r');
                D.give('balde_r', 'dado', { both: true, gap: 0.19, y: 0.92, z: 0.3, off: [0, -0.24, 0.1] });
                D.face('dado', 0.3);
                D.mood('you', 'joy');
                await say({
                  shot: D.full('dado', { w: 1.42, h: 1.72, abs: 0.05, y: 0.96 }),
                  act: null,
                  mood: 'grin',
                  to: 'you',
                });
              },
              async (D, say) => {
                D.hide('balde_r');
                D.sfx('thud', 0.6);
                D.s.thing('kahon').userData.sara(1);
                D.to('papa', 0.86, 0.52, { v: brisk, face: -0.35 });
                D.give('kahon', 'papa', { both: true, gap: 0.2, y: 1.02, z: 0.3, off: [0, -0.12, 0.1] });
                D.look('you', 'papa');
                await say({ shot: D.cu('papa', { w: 1.25, h: 1.22, dy: -0.2, abs: -0.05 }), act: null, to: 'dado' });
              },
              async (D, say) => {
                D.look('you', 'dado');
                D.face('dado', 0.55);
                await say({
                  shot: D.group(['dado', 'you', 'papa'], { pad: 0.6, h: 1.85, y: 0.96 }),
                  act: 'open',
                  mood: 'grin',
                  to: 'papa',
                });
              },
              async (D, say) => {
                // what the savings could go to appears beside him, like a thought
                const b = D.put('bigas', -0.64, 1.3, 1.16),
                  t = D.put('tiket', 0.24, 1.52, 1.16);
                b.scale.setScalar(0.01);
                t.scale.setScalar(0.01);
                const t0 = D.s.t;
                D.s.free.isip = () => {
                  const k = D.s.t - t0,
                    e = (d) => {
                      const u = Math.min(1, Math.max(0, (k - d) / 0.35));
                      return u ? 1 + 0.18 * S(u * PI) * (1 - u) : 0.01;
                    };
                  t.scale.setScalar(Math.max(0.01, 1.5 * e(0.8) * Math.min(1, Math.max(0, (k - 0.8) / 0.25))));
                  b.scale.setScalar(Math.max(0.01, 1.05 * e(1.7) * Math.min(1, Math.max(0, (k - 1.7) / 0.25))));
                  t.position.y = 1.52 + 0.02 * S(k * 2.2);
                  b.position.y = 1.24 + 0.02 * S(k * 2.0 + 1);
                  b.rotation.y = 0.25 * S(k * 0.9);
                  t.rotation.y = 0.2 * S(k * 1.1 + 1);
                };
                D.wait(0.8)
                  .then(() => D.sfx('twinkle'))
                  .catch(() => {});
                D.wait(1.7)
                  .then(() => D.sfx('twinkle'))
                  .catch(() => {});
                D.face('dado', 0.12);
                await say({
                  shot: D.wide(-0.2, 1.16, { w: 1.62, h: 1.62, y: 1.18 }),
                  act: 'open',
                  mood: 'joy',
                  look: D.V(0.3, 1.5, 3.4),
                });
                await D.wait(0.4);
              },
            ],
          },
          {
            like: /iwan|tabi|kanal|balik|loob|bahala|leave|side|canal|inside|later|mamaya/,
            sure: /\b(?:i?iwan\w*|leave)\b/,
            bond: { dado: -1 },
            async go(D) {
              D.hide(...KINDS.map((k) => 'balde_' + k));
              itim(D, 1.62, 0.66, 1.25);
              D.to('dado', -2.0, 1.2, { v: brisk });
            },
            you: async (D, say) => {
              D.look('you', D.V(1.6, 0.2, 0.66));
              await say({ shot: D.wide(1.05, 0.5, { w: 1.75, h: 1.75, y: 0.84 }), act: 'talkL', mood: 'happy' });
            },
            cues: [
              async (D, say) => {
                D.off('you', 'papa', 'dado');
                D.on({ bantay: [3.1, 0.72, -1.4] });
                D.cam(D.wide(1.95, 0.6, { w: 1.9, h: 1.35, y: 0.48 }), 0.3);
                D.to('bantay', 2.1, 0.74, { v: 1.2, face: -PI / 2, open: false });
                await say({ shot: null });
              },
              async (D, say) => {
                D.act('bantay', 'low', { k: 1 });
                await D.wait(0.4);
                punit(D, 1.62, 0.7, 1.15);
                D.put('kalat', 1.55, 0.02, 0.44).scale.setScalar(0.62);
                await say({ c: '#30343f' });
                D.act('bantay', 'bark');
              },
              async (D, say) => {
                D.on({ dado: [-0.1, 0.95, 1.3, { mood: 'worried' }] });
                D.look('bantay', 'dado');
                await D.to('dado', 1.02, 0.8, { v: run, face: 0.7 });
                D.act('dado', 'crouch', { dur: 6 });
                await say({
                  shot: D.wide(1.42, 0.7, { w: 1.75, h: 1.55, y: 0.66 }),
                  act: null,
                  look: D.V(1.55, 0, 0.5),
                });
              },
              async (D, say) => {
                D.on({ mama: [2.7, 0.1, -1.2, { mood: 'worried' }], you: [3.0, 0.45, -1.2, { mood: 'worried' }] });
                D.off('bantay');
                D.to('mama', 1.92, 0.06, { v: run, face: -0.6 });
                D.to('you', 2.34, 0.55, { v: run, face: -0.9 });
                D.A('dado').acts.length = 0;
                D.look('dado', 'mama');
                D.face('dado', 0.8);
                D.cam(D.wide(1.66, 0.5, { w: 2.0, h: 1.9, y: 0.92 }), 0.5);
                await D.wait(0.6);
                await say({ shot: null, act: 'heart', to: 'dado' });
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
    if (k === 'lucky') {
      sala(D);
      D.put('basurahan', 0.55, 0, 0.05, 0.1);
      D.on({
        you: [-0.6, 0.1, 0.45, { mood: 'worried' }],
        migo: [0.02, 0.24, 0.35, { mood: 'worried' }],
        mama: [1.08, -0.42, -0.4, { mood: 'worried' }],
      });
      D.look('mama', D.s.thing('basurahan'));
      D.cam(D.wide(0.2, 0, { w: 2.35, h: 1.72, y: 0.82 }));
      D.s.free.amoy = (() => {
        let t = 1.5;
        return (dt) => {
          t -= dt;
          if (t < 0) {
            t = 4.5;
            D.act('migo', 'cough', { dur: 1.5 });
          }
        };
      })();
      return;
    }
    if (k === 'bubog') {
      yard(D);
      D.put('trak', -2.9, -0.05, 1.86);
      D.on({
        dado: [-0.12, 0.98, 0.3, { mood: 'happy' }],
        you: [0.56, 0.72, -0.35, { mood: 'tender' }],
        mama: [1.12, 0.42, -0.4, { mood: 'tender' }],
      });
      D.wear('dado', { gloves: '#ff9a2e' });
      D.give('balot', 'you', { both: true, gap: 0.16, y: 0.6, z: 0.26, off: [0, -0.05, 0.06] });
      D.look('dado', 'you');
      D.look('mama', 'dado');
      D.cam(D.wide(0.4, 0.7, { w: 2.2, h: 1.95, y: 0.96 }));
      return;
    }
    const W = yard(D, 'sunny');
    W.gulayan(k === 'hero' ? 1 : 0.6);
    if (k === 'hero') {
      D.on({
        lola: [1.22, -0.86, 0.3, { mood: 'happy' }],
        papa: [3.12, -0.86, -0.35, { mood: 'happy' }],
        mama: [2.7, -0.66, -0.25, { mood: 'happy' }],
        you: [1.68, -0.26, 0.1, { mood: 'joy' }],
        migo: [2.6, -0.06, -0.2, { mood: 'joy' }],
        sweet: [2.14, -0.3, 0, { mood: 'joy' }],
      });
      D.give('tiket', 'migo', { both: true, gap: 0.07, y: 0.5, z: 0.22, off: [0, 0.03, 0.02] });
      D.put('bigas', 1.26, 0, 0.02, 0.2);
      D.put('lupa', 3.08, 0, 0.02);
      for (const c of ['lola', 'papa', 'mama', 'you', 'migo', 'sweet']) D.look(c, 'cam');
      D.cam(D.wide(2.16, -0.5, { w: 2.75, h: 1.95, y: 0.88, push: 0.04 }));
      let t = 0;
      D.s.free.saya = (dt) => {
        t -= dt;
        if (t < 0) {
          t = 1.7;
          const l = ['you', 'migo', 'sweet', 'mama', 'papa', 'lola'],
            c = l[Math.floor(Math.random() * l.length)];
          D.act(c, /you|migo|sweet/.test(c) ? 'cheer' : 'clap');
        }
      };
      return;
    }
    hanay(D, 0.05, 0.02, 0.44);
    D.on({
      mama: [-0.56, -0.72, 0.35, { mood: 'happy' }],
      you: [0.02, -0.55, 0.0, { mood: 'happy' }],
      migo: [0.56, -0.6, -0.25, { mood: 'happy' }],
      papa: [0.98, -0.98, -0.3, { mood: 'happy' }],
    });
    D.look('mama', 'you');
    D.cam(D.wide(0.12, -0.3, { w: 2.35, h: 1.95, y: 0.9 }));
  },
  endCue: async (D, say, s, l) => {
    delete D.s.free.saya;
    const who = l.who;
    if (who === 'sweet') {
      D.look('sweet', 'cam');
      await say({ shot: D.wide(2.16, -0.4, { w: 2.55, h: 1.8, y: 0.9 }), act: 'open', mood: 'joy', look: D.eye });
      return;
    }
    await say(toYou(D, who));
  },
};
