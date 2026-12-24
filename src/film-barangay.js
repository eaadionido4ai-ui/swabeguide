// Ang pag-arte sa Ang Tambak sa Kanto. Every line of stories/story-barangay.js has a place here, in the same order.
// Distances are in meters from the middle of each set; a line with no cue of its own is staged by the director.
import { run, S, PI, KINDS, hanay, drive, toYou, cut, mood, walis } from './acts.js';
import { SET } from './mga-set.js';
import { piso, halaga } from './proyekto.js';
const { kanto, mrf, yard } = SET;

const KX = 4.72,
  KZ = -0.62,
  DAAN = -0.03; // the corner where the waste piles up; the road is a little lower than the sidewalk
const lahat = (D, t, ...l) => {
  for (const c of l) D.look(c, t);
};
// the barangay hall. mesa: Kap's own table and chair
const hall = (D, sky, m, mesa) => {
  const W = kanto(D, sky, m);
  W.mesa.visible = W.silya.visible = !!mesa;
  return W;
};
// the corner as the player's earlier choices have left it
const sulok = (D, s, k, x, z) => {
  const W = D.s.W;
  W.mesa.visible = W.silya.visible = false;
  W.karatula(!!s.flags.karatula);
  W.tambak(k, x, z);
  return W;
};
// a thought: only the one who is thinking is in the picture
const isip = async (D, say, o = {}) => {
  const l = D.s.cast.filter((c) => c !== D.A('you'));
  for (const c of l) c.root.visible = false;
  if (o.act === undefined) D.face('you', (o.abs ?? 0.2) - 0.22);
  await say({
    shot: D.cu('you', { w: 1.1, h: 1.0, abs: 0.2, ...o }),
    act: o.act === undefined ? 'think' : o.act,
    mood: 'think',
    look: o.look,
  });
  if (!D.dead) for (const c of l) c.root.visible = true;
};
const bitbit = (D, id, c, o = {}) =>
  D.give(id, c, { hand: 'R', y: 0.7, z: 0.26, x: -0.2, off: [0, -0.34, 0.02], ...o });

export default {
  cover(D) {
    const W = kanto(D, 'sunny');
    W.tambak(3, KX + 0.3, KZ);
    D.on({
      you: [3.42, 0.34, 0.2, { mood: 'happy' }],
      migo: [2.76, 0.52, 0.45, { mood: 'worried' }],
      isay: [4.62, 0.78, -0.4, { mood: 'happy', y: DAAN }],
    });
    D.give('mega', 'you', { hand: 'R', x: -0.2, y: 0.98, z: 0.3, ry: -0.35, off: [0, 0.05, 0.02] });
    D.look('you', 'cam');
    D.look('migo', D.V(KX, 0.6, KZ));
    D.look('isay', 'cam');
    D.cam(D.wide(3.92, 0, { w: 3.05, h: 2.0, y: 0.92, push: 0.03 }));
  },
  scenes: {
    // ------------------------------------------------ Enero, 8:00 AM, the first day
    tambak: (() => {
      const dito = (D, s, k = 3) => {
        sulok(D, s, k);
        D.on({
          lita: [1.74, -0.1, 0.75, { mood: 'worried' }],
          you: [2.36, 0.24, 0.75, { mood: 'worried' }],
          isay: [2.96, 0.66, 0.85, { mood: 'worried', y: DAAN }],
          migo: [1.3, 0.42, 0.9, { mood: 'worried' }],
        });
        lahat(D, D.V(KX, 0.5, KZ), 'you', 'lita', 'isay', 'migo');
      };
      const usap = (D) => D.two('lita', 'you', { pad: 0.86, h: 1.9, y: 1.02 });
      return {
        near: 'lita',
        set(D) {
          hall(D, 'morning', 'play', true);
          D.on({ you: [-6.3, -1.2, 1.2, { mood: 'happy', open: false }] });
          D.cam(D.wide(-4.22, -1.4, { w: 3.15, h: 2.2, y: 1.02 }));
        },
        cues: [
          async (D, say) => {
            D.to('you', -5.36, -1.62, { v: 1.3, face: 0.7 });
            D.on({ migo: [-1.55, -0.62, -1.2, { mood: 'worried' }], isay: [-0.95, -0.42, -1.2, { mood: 'worried' }] });
            const t = say({ shot: null });
            await D.wait(1.6);
            D.sfx('step');
            D.to('migo', -3.72, -1.02, { v: run, face: -0.7 });
            D.to('isay', -3.1, -0.72, { v: 2.0, face: -0.7 });
            await D.wait(1.0);
            D.look('you', 'migo');
            D.mood('you', 'surprised');
            await t;
          },
          async (D, say) => {
            D.on({ you: [-4.66, -1.06, 0.75, { mood: 'surprised' }] });
            D.look('you', 'migo');
            await say({
              shot: D.wide(-3.94, -1.0, { w: 2.45, h: 2.0, y: 0.98 }),
              act: 'point',
              ao: { at: [KX, 1.0, KZ] },
              mood: 'afraid',
              to: 'you',
            });
          },
          async (D, say, s) => {
            dito(D, s);
            D.sfx('whoosh');
            D.act('migo', 'cough', { dur: 2.2 });
            await say({
              shot: D.wide(3.8, 0, { w: 2.45, h: 1.65, y: 0.72 }),
              act: 'point',
              ao: { at: [KX, 0.7, KZ] },
              to: 'you',
              look: D.V(KX, 0.5, KZ),
            });
          },
          async (D, say) => {
            D.look('you', 'lita');
            await say({ shot: usap(D), act: 'shrug', to: 'you' });
          },
          async (D, say) => {
            D.look('you', D.V(KX, 0.6, KZ));
            await isip(D, say, { abs: 0.3 });
          },
        ],
        hold(D) {
          D.look('lita', 'you');
          D.look('isay', 'you');
          D.look('you', D.V(KX, 0.4, KZ));
          D.cam(D.wide(3.02, 0, { w: 3.36, h: 2.05, y: 0.94 }), 0.6);
        },
        aside: [
          [
            /\b(cctv|camera|kamera|bantayan|tanod)\b/,
            'Makakatulong ’yan, Kap. Pero saan naman nila dadalhin ang basura nila?',
          ],
        ],
        ways: [
          {
            like: /komite|bumuo|bubuo|grupo|pulong|kasama|sama|magtulungan|tulungan|kinatawan|committee|group|meeting|together|team/,
            sure: /\b(?:komite|committee|pulong|magpulong|meeting)\b/,
            bond: { lita: 1, isay: 1 },
            you: { act: 'open', mood: 'happy' },
            cues: [
              async (D, say, s) => {
                sulok(D, s, 2, KX + 0.42, -0.98);
                D.put('puti', 4.02, 0, 0.12).scale.setScalar(1.3);
                D.on({
                  you: [3.42, 0.1, 0.6, { mood: 'happy' }],
                  migo: [4.3, 0.52, -0.4, { mood: 'happy' }],
                  isay: [1.9, 0.3, 1.4, { mood: 'happy', open: false }],
                });
                D.off('lita');
                bitbit(D, 'itim', 'you');
                D.look('isay', D.V(6, 0.6, 0.2));
                D.cam(D.wide(4.0, -0.1, { w: 2.95, h: 2.05, y: 0.94 }));
                const t = say({ shot: null });
                D.act('migo', 'pick', { dur: 1.3 });
                D.to('you', 3.5, -0.62, { v: 1.2, face: 0.5 });
                await D.wait(0.9);
                bitbit(D, 'puti', 'migo', { y: 0.5, z: 0.22, x: -0.12 });
                D.to('migo', 4.72, -0.18, { v: 1.2, face: -0.3 });
                await D.wait(0.5);
                D.hide('itim');
                D.put('itim', 3.62, 0, -0.98).scale.setScalar(1.25);
                D.sfx('hulog', 0.7);
                D.to('isay', 5.3, 0.3, { v: 1.35, face: -0.35 });
                lahat(D, 'isay', 'you');
                await D.wait(0.7);
                D.hide('puti');
                D.put('puti', 4.3, 0, -0.8).scale.setScalar(1.2);
                await t;
              },
              async (D, say) => {
                D.on({ isay: [5.3, 0.3, -0.35, { mood: 'joy' }], you: [4.5, 0.05, 0.6, { mood: 'happy' }] });
                D.off('migo');
                await say({ shot: D.wide(4.95, 0.1, { w: 2.0, h: 1.8, y: 0.88 }), act: null, mood: 'joy', to: 'you' });
              },
              async (D, say) => {
                D.on({ lita: [3.8, 0.02, 0.6, { mood: 'happy' }] });
                D.off('isay');
                D.on({ isay: [5.62, 0.42, -0.4, { mood: 'happy' }] });
                await say({ shot: usap(D), act: 'talkB', to: 'you' });
              },
            ],
          },
          {
            like: /karatula|paskil|babala|bawal|poster|magkabit|ikabit|sign|signage|warning|board/,
            sure: /\b(?:karatula|signage)\b/,
            bond: { lita: 0 },
            you: { act: 'point', mood: 'happy' },
            cues: [
              async (D, say, s) => {
                s.flags.karatula = true;
                sulok(D, s, 0);
                D.on({ you: [3.36, 0.22, 0.6, { mood: 'happy' }], lita: [2.72, -0.1, 0.6] });
                D.off('isay', 'migo');
                lahat(D, D.V(KX, 1.5, -1.4), 'you', 'lita');
                D.sfx('knock');
                D.cam(D.wide(4.18, -0.5, { w: 2.55, h: 2.25, y: 1.05 }));
                D.act('you', 'clap');
                const t = say({ shot: null });
                await D.wait(1.7);
                D.sky('morning', 0.5);
                D.s.W.tambak(2);
                D.sfx('thud');
                mood(D, 'surprised', 'you', 'lita');
                D.act('you', 'cheeks');
                lahat(D, D.V(KX, 0.4, KZ), 'you', 'lita');
                await t;
              },
              async (D, say) => {
                D.on({
                  tonton: [3.3, 0.62, 0.5, { mood: 'think', y: DAAN }],
                  you: [2.62, 0.2, 0.7, { mood: 'worried' }],
                });
                D.off('lita');
                await say({
                  shot: D.wide(4.22, -0.4, { w: 2.65, h: 2.25, y: 1.02 }),
                  act: 'think',
                  mood: 'think',
                  look: D.V(KX, 1.6, -1.4),
                });
              },
              async (D, say) => {
                D.off('tonton');
                D.on({ lita: [2.0, 0.02, 0.75, { mood: 'worried' }] });
                D.look('you', 'lita');
                await say({ shot: usap(D), act: 'shrug', to: 'you' });
              },
            ],
          },
          {
            like: /hakot|ipahakot|hakutin|trak|linis|linisin|tanggalin|alisin|alis|truck|collect|remove|clean|haul/,
            sure: /\b(?:ipa)?hakot(?:in)?\b/,
            bond: { lita: 0 },
            you: { act: 'talkB', mood: 'happy' },
            cues: [
              async (D, say, s) => {
                sulok(D, s, 0);
                D.on({ you: [3.36, 0.22, 0.4, { mood: 'joy' }], lita: [2.72, -0.1, 0.4, { mood: 'happy' }] });
                D.off('isay', 'migo');
                lahat(D, D.V(KX, 0.3, KZ), 'you', 'lita');
                D.sfx('twinkle');
                D.cam(D.wide(4.05, -0.2, { w: 2.7, h: 2.1, y: 0.98 }));
                D.act('you', 'yay');
                const t = say({ shot: null });
                await D.wait(1.9);
                D.sky('morning', 0.4);
                D.s.W.tambak(3);
                D.sfx('thud');
                mood(D, 'surprised', 'you', 'lita');
                D.act('you', 'cheeks');
                await t;
              },
              async (D, say) => {
                D.on({ migo: [2.66, 0.46, 0.8, { mood: 'surprised' }], you: [2.02, 0.12, 0.8, { mood: 'worried' }] });
                D.off('lita');
                await say({
                  shot: D.wide(3.42, 0, { w: 2.35, h: 1.75, y: 0.8 }),
                  act: 'point',
                  ao: { at: [KX, 0.8, KZ] },
                  mood: 'surprised',
                  to: 'you',
                });
              },
              async (D, say) => {
                D.off('migo');
                D.on({ lita: [1.4, -0.06, 0.75, { mood: 'worried' }] });
                D.look('you', 'lita');
                await say({ shot: usap(D), act: 'shake', to: 'you' });
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ Enero, 4:00 PM, the first meeting
    komite: (() => {
      const Z = {
          guro: [-5.78, -1.92],
          tindera: [-5.0, -1.92],
          junkshop: [-4.22, -1.92],
          kapitbahay: [-3.44, -1.92],
          sk: [-5.4, -1.18],
          aso: [-4.61, -1.06],
          artista: [-3.83, -1.18],
          pinsan: [-3.05, -1.18],
        },
        TAO = { guro: 'teacher', kapitbahay: 'neighbor', aso: 'bantay' };
      const lugar = (D, id, x, z, ry = 0.12) => {
          if (TAO[id]) D.on({ [TAO[id]]: [x, z, ry, { mood: 'happy' }] });
          else D.put('p_' + id, x, 0, z, ry);
        },
        alis = (D, id) => {
          if (TAO[id]) D.off(TAO[id]);
          else D.hide('p_' + id);
        };
      const marka = (D, id, v) => {
        if (!v) {
          D.hide('tsek#' + id);
          return;
        }
        const [x, z] = Z[id],
          p = D.put('tsek#' + id, x, id === 'aso' ? 0.98 : 1.84, z + 0.08);
        D.each(0.28, (u) => p.scale.setScalar(0.2 + 0.8 * u + 0.35 * S(u * PI)));
      };
      const lundag = (D, id, n = 1) => {
          if (id === 'aso') return D.act('bantay', 'bark');
          if (TAO[id]) return D.act(TAO[id], 'hop');
          const p = D.s.thing('p_' + id);
          return D.each(0.42 * n, (u) => {
            p.position.y = 0.15 * Math.abs(S(u * PI * n));
          });
        },
        iling = (D, id) => {
          if (id === 'aso') {
            D.act('bantay', 'sit');
            return D.act('bantay', 'bark');
          }
          if (TAO[id]) return D.act(TAO[id], 'shake');
          const p = D.s.thing('p_' + id),
            r = p.rotation.y;
          return D.each(0.9, (u) => {
            p.rotation.y = r + 0.42 * S(u * PI * 5) * (1 - u);
          });
        };
      return {
        near: 'lita',
        pal: 'lita',
        set(D) {
          hall(D, 'sunny');
          for (const id in Z) lugar(D, id, ...Z[id]);
          D.on({
            tonton: [-3.1, -0.3, 0.6, { mood: 'happy' }],
            you: [-2.44, -0.52, -0.5, { mood: 'happy' }],
            lita: [-1.8, -0.78, -0.6, { mood: 'happy' }],
          });
          lahat(D, 'you', 'teacher', 'neighbor');
          D.cam(D.wide(-4.0, -1.0, { w: 3.9, h: 2.3, y: 1.0 }));
        },
        cues: [
          async (D, say) => {
            const t = say({ shot: null });
            await D.wait(0.8);
            for (const id of ['sk', 'tindera', 'pinsan']) {
              lundag(D, id);
              await D.wait(0.35);
            }
            D.act('bantay', 'bark');
            await t;
          },
          async (D, say) => {
            D.look('you', 'tonton');
            await say({
              shot: D.two('tonton', 'you', { pad: 0.86, h: 1.85, y: 0.96 }),
              act: 'yay',
              mood: 'grin',
              to: 'you',
            });
          },
          async (D, say) => {
            D.look('you', 'lita');
            D.face('you', 0.6);
            D.look('tonton', 'lita');
            await say({ shot: D.two('you', 'lita', { pad: 0.86, h: 1.9, y: 1.02 }), act: 'talkB', to: 'you' });
          },
        ],
        hold(D) {
          D.off('tonton');
          D.look('you', 'teacher');
          D.cam(D.wide(-4.42, -1.4, { w: 3.36, h: 2.05, y: 1.0, push: 0 }), 0.6);
        },
        toggle(D, s, id, on) {
          marka(D, id, on);
          if (on) lundag(D, id);
        },
        async packed(D, s, fb) {
          // those who were picked come forward; anyone who does not speak for a group is told so
          const bad = fb.rows.filter((r) => r[1] !== 'good').map((r) => r[0]);
          for (const id in Z) {
            marka(D, id, false);
            alis(D, id);
          }
          s.picks.forEach((id, i) => lugar(D, id, -5.42 + i * 0.74, -1.02 - 0.12 * (i % 2), 0.25));
          D.on({ you: [-2.42, -0.86, -0.55, { mood: 'happy' }], lita: [-1.8, -1.04, -0.6, { mood: 'happy' }] });
          lahat(D, 'you', 'teacher', 'neighbor');
          D.cam(D.wide(-3.62, -1.0, { w: 4.3, h: 2.15, y: 1.0 }), 0.5);
          await D.wait(0.5);
          if (bad.length) {
            mood(D, 'worried', 'lita', 'you');
            for (const id of bad) await iling(D, id);
          } else {
            mood(D, 'joy', 'you', 'lita');
            D.sfx('twinkle');
            D.act('you', 'clap');
            await D.all(...s.picks.map((id) => lundag(D, id, 2)));
          }
          await D.wait(0.2);
        },
        after: async (D, say, s) => {
          D.look('you', 'lita');
          D.face('you', 0.6);
          await say({
            shot: D.two('you', 'lita', { pad: 0.9, h: 1.9, y: 1.02 }),
            act: s.log.at(-1).kind === 'good' ? 'clap' : 'talkB',
            to: 'you',
          });
        },
      };
    })(),
    // ------------------------------------------------ Pebrero, 8:00 AM, the waste study and the plan
    plano: (() => {
      const LX = -4.45,
        LZ = 0.16,
        BX = -5.02,
        BZ = -1.46; // where the tarp lies, and where the boards stand
      const pisara = (D, ids = [], o = {}) => {
          const sc = D.story.scenes.plano,
            it = (id) => sc.items.find((i) => i.id === id),
            n = ids.reduce((a, id) => a + piso(it(id).halaga), 0),
            m = piso(sc.pondo),
            p = D.s.thing('planoboard');
          p.userData.set(
            ids.map((id) => [id, it(id).halaga, !(o.mali ?? []).includes(id)]),
            {
              pondo: sc.pondo,
              sum: ids.length ? [`${halaga(n)} sa ${sc.pondo}`, n / m] : null,
              lampas: n > m,
              pasado: o.pasado,
            },
          );
          return p;
        },
        talbog = (D) => {
          const p = D.s.thing('planoboard');
          D.each(0.26, (u) => p.scale.setScalar(1 + 0.022 * S(u * PI)));
        };
      return {
        near: 'lita',
        pal: 'tess',
        set(D) {
          hall(D, 'sunny');
          D.put('lona', LX, 0, LZ);
          D.put('timbangan', LX + 1.98, 0, LZ + 0.02, -0.2).scale.setScalar(1.35);
          D.put('puti', LX + 1.98, 0.455, LZ, 0.4).scale.setScalar(1.0);
          D.on({
            dado: [LX - 1.16, -0.72, 0.15, { mood: 'happy' }],
            lita: [LX - 0.42, -0.78, 0, { mood: 'happy' }],
            you: [LX + 0.34, -0.76, -0.1, { mood: 'happy' }],
            tess: [LX + 1.3, -0.66, -0.35, { mood: 'happy' }],
          });
          for (const c of ['dado', 'lita']) D.wear(c, { gloves: true });
          D.give('clip', 'tess', { both: true, gap: 0.09, y: 0.92, z: 0.25, rx: -0.55 });
          for (const c of ['dado', 'lita', 'you', 'tess']) D.look(c, D.V(LX, 0.1, LZ));
          D.cam(D.wide(LX, -0.1, { w: 3.75, h: 2.25, y: 0.94 }));
        },
        cues: [
          async (D, say) => {
            const t = say({ shot: null });
            let i = 0;
            D.cam(D.wide(LX - 0.72, 0, { w: 2.3, h: 2.0, y: 0.82 }), 1.0);
            for (const [id, k, who, x] of [
              ['saging', 0, 'dado', -1.12],
              ['bote', 1, 'dado', -0.98],
              ['sachet', 2, 'lita', -0.36],
              ['supot', 3, 'lita', -0.2],
              ['baterya', 4, 'you', 0.42],
            ]) {
              D.ok();
              const n = 'w_' + id;
              D.put(n, LX + x, 0.98, -0.42);
              D.act(who, 'talkR');
              D.look(who, D.V(LX - 1.2 + k * 0.6, 0.1, LZ));
              if (i === 3) D.cam(D.wide(LX + 0.62, 0, { w: 2.45, h: 2.0, y: 0.82 }), 1.1);
              await D.toss(n, [LX - 1.2 + k * 0.6, 0.16, LZ + 0.05], 0.55, { arc: 0.28, spin: [3, 2, 1] });
              D.sfx('hulog', 0.6);
              i++;
            }
            const g = D.s.thing('timbangan').userData;
            D.sfx('pick');
            D.each(0.9, (u) => g.kg?.(4.2 * (1 - (1 - u) ** 3) + 0.5 * S(u * 14) * (1 - u)));
            await t;
          },
          async (D, say) => {
            D.look('you', 'tess');
            D.look('lita', 'tess');
            await say({
              shot: D.wide(LX + 1.5, -0.2, { w: 1.95, h: 2.0, y: 0.96 }),
              act: null,
              mood: 'joy',
              to: 'you',
            });
          },
          async (D, say) => {
            D.hide('lona', 'timbangan', 'puti', 'w_saging', 'w_bote', 'w_sachet', 'w_supot', 'w_baterya');
            D.off('dado', 'tess', 'you');
            D.put('wacs', BX - 0.24, 0, BZ, 0.14);
            D.on({ lita: [BX + 0.72, BZ + 0.16, 0.05, { mood: 'happy' }] });
            await say({
              shot: D.wide(BX + 0.02, BZ, { w: 2.2, h: 1.75, y: 1.14 }),
              act: 'point',
              ao: { at: [BX - 0.2, 1.3, BZ + 0.2] },
              mood: 'joy',
              look: D.eye,
            });
          },
          async (D, say) => {
            D.hide('wacs');
            D.put('planoboard', BX - 0.14, 0, BZ, 0.12);
            pisara(D);
            D.on({ lita: [BX + 0.88, BZ + 0.18, 0.05, { mood: 'happy' }] });
            D.sfx('pop');
            talbog(D);
            await say({
              shot: D.wide(BX + 0.1, BZ, { w: 2.25, h: 1.8, y: 1.12 }),
              act: 'point',
              ao: { at: [BX, 1.1, BZ + 0.2] },
              look: D.eye,
            });
          },
          async (D, say) => {
            D.on({ you: [BX + 1.62, BZ + 0.42, -0.35, { mood: 'happy' }] });
            await isip(D, say, { abs: -0.1 });
          },
        ],
        hold(D) {
          D.hide('lona', 'timbangan', 'puti', 'wacs');
          D.lista = null;
          D.off('dado', 'tess', 'you', 'lita');
          D.put('planoboard', BX - 0.14, 0, BZ, 0);
          pisara(D);
          D.cam(D.wide(BX - 0.14, BZ, { w: 1.6, h: 1.36, y: 1.2, push: 0 }), 0.6);
        }, // only the board, so that it can be read above the cards
        toggle(D, s, id, on) {
          const l = (D.lista ??= []);
          const i = l.indexOf(id);
          if (on && i < 0) l.push(id);
          if (!on && i >= 0) l.splice(i, 1);
          pisara(D, l);
          talbog(D);
        },
        async packed(D, s, fb) {
          // the plan is read out: what does not belong is crossed out, or all of it is approved
          const bad = fb.rows.filter((r) => r[1] !== 'good').map((r) => r[0]);
          D.lista = null;
          pisara(D, s.picks);
          D.on({ lita: [BX + 0.9, BZ + 0.2, -0.15, { mood: 'happy' }] });
          D.look('lita', D.V(BX - 0.1, 1.2, BZ));
          D.cam(D.wide(BX + 0.1, BZ, { w: 2.3, h: 1.9, y: 1.1 }), 0.5);
          await D.wait(0.55);
          D.sfx('thud');
          pisara(D, s.picks, { mali: bad, pasado: !bad.length });
          talbog(D);
          if (bad.length) {
            mood(D, 'worried', 'lita');
            D.act('lita', 'shake');
          } else {
            mood(D, 'joy', 'lita');
            D.sfx('twinkle');
            D.act('lita', 'clap');
          }
          await D.wait(1.3);
        },
        after: async (D, say, s) => {
          const ok = s.log.at(-1).kind === 'good',
            w = ok ? 'tess' : 'lita';
          D.on(
            ok
              ? {
                  tess: [BX + 0.86, BZ + 0.24, 0.45, { mood: 'happy' }],
                  you: [BX + 1.56, BZ + 0.34, -0.5, { mood: 'happy' }],
                }
              : {
                  lita: [BX + 0.86, BZ + 0.2, 0.45, { mood: 'worried' }],
                  you: [BX + 1.56, BZ + 0.34, -0.5, { mood: 'worried' }],
                },
          );
          D.off(ok ? 'lita' : 'tess');
          if (ok) D.give('clip', 'tess', { both: true, gap: 0.09, y: 0.92, z: 0.25, rx: -0.55 });
          D.look('you', w);
          D.look(w, 'you');
          await say({
            shot: D.two('you', w, { pad: 0.92, h: 1.95, y: 1.04 }),
            act: ok ? null : 'talkB',
            mood: ok ? 'joy' : undefined,
            to: 'you',
          });
        },
      };
    })(),
    // ------------------------------------------------ Pebrero, 3:00 PM, the ordinance
    ordinansa: (() => {
      const pisara = (D) => D.put('ordinansa', -5.52, 0, -1.55, 0.22),
        hanay4 = (D, x, z) => hanay(D, x, z, 0.4);
      return {
        near: 'lita',
        set(D) {
          hall(D, 'sunny');
          pisara(D);
          D.on({
            teacher: [-4.62, -1.12, 0.35, { mood: 'happy' }],
            lita: [-4.02, -1.42, 0.25, { mood: 'happy' }],
            you: [-3.36, -0.96, -0.45, { mood: 'happy' }],
            neighbor: [-2.74, -0.78, -0.55, { mood: 'worried' }],
          });
          lahat(D, 'teacher', 'you', 'lita', 'neighbor');
          D.cam(D.wide(-4.32, -1.1, { w: 3.2, h: 2.2, y: 1.0 }));
        },
        cues: [
          async (D, say) => {
            await say({ shot: D.wide(-5.04, -1.2, { w: 2.3, h: 2.0, y: 1.05 }), act: 'open', mood: 'joy', to: 'you' });
          },
          async (D, say) => {
            D.off('teacher');
            D.on({ lita: [-4.62, -1.36, 0.1, { mood: 'happy' }] });
            await say({
              shot: D.wide(-5.12, -1.4, { w: 1.95, h: 1.75, y: 1.12 }),
              act: 'point',
              ao: { at: [-5.5, 1.1, -1.3] },
              to: 'you',
              look: D.V(-5.5, 1.1, -1.5),
            });
          },
          async (D, say) => {
            D.on({ teacher: [-4.62, -1.12, 0.35], lita: [-4.02, -1.42, 0.25] });
            D.look('you', 'neighbor');
            D.face('you', 0.6);
            await say({ shot: D.two('you', 'neighbor', { pad: 0.84, h: 1.9, y: 1.0 }), act: 'shrug', to: 'you' });
          },
          async (D, say) => {
            await isip(D, say);
          },
        ],
        hold(D) {
          lahat(D, 'you', 'teacher', 'lita', 'neighbor');
          D.look('you', 'neighbor');
          D.cam(D.wide(-4.22, -1.1, { w: 3.62, h: 2.1, y: 1.0 }), 0.6);
        },
        aside: [
          [
            /\b(facebook|fb|social media|online|group chat|gc|messenger|text|i ?text)\b/,
            'Makakatulong ’yan, Kap! Pero hindi lahat ay may internet. Paano ang iba?',
          ],
        ],
        ways: [
          {
            like: /magbahay|bahay ?bahay|turo|ituro|turuan|ipakita|puntahan|bisita|bisitahin|katok|paliwanag|ipaliwanag|house|teach|show|visit|explain|demo|seminar|orientation|purok/,
            sure: /\b(?:magbahay ?bahay|bahay ?bahay|house to house|door to door)\b/,
            bond: { neighbor: 1, teacher: 1 },
            you: { act: 'cheer', mood: 'joy' },
            cues: [
              async (D, say) => {
                cut(D, 'yard', 'sunny', null, {
                  you: [6.1, -0.6, 1.3, { mood: 'happy', open: false }],
                  lita: [5.4, -0.82, 1.3, { mood: 'happy', open: false }],
                  neighbor: [8.16, -1.62, 0, { mood: 'happy' }],
                });
                yard.ready(D);
                hanay4(D, 9.3, -0.95);
                D.give('iskedyul', 'you', { both: true, gap: 0.12, y: 0.92, z: 0.3, rx: -0.12, off: [0, 0.06, 0.03] });
                D.sfx('knock');
                D.cam(
                  D.free([7.4, 1.35, 6.9], [6.7, 0.96, -0.9], 32, {
                    to: [
                      [8.3, 1.25, 6.4],
                      [8.05, 0.96, -0.9],
                    ],
                    sec: 2.8,
                  }),
                );
                const t = say({ shot: null });
                D.to('you', 7.56, -0.72, { v: 1.35, face: 0.5 });
                D.to('lita', 6.88, -0.96, { v: 1.35, face: 0.6 });
                await D.wait(1.5);
                D.look('neighbor', 'you');
                D.act('neighbor', 'wave');
                await t;
              },
              async (D, say) => {
                D.hide('iskedyul');
                D.on({ neighbor: [8.32, -1.02, 0.1, { mood: 'happy' }], you: [7.62, -0.78, 0.6, { mood: 'happy' }] });
                D.off('lita');
                D.give('iskedyul', 'neighbor', {
                  both: true,
                  gap: 0.12,
                  y: 0.94,
                  z: 0.3,
                  rx: -0.12,
                  off: [0, 0.06, 0.03],
                });
                await say({ shot: D.wide(8.72, -0.9, { w: 2.7, h: 1.9, y: 0.96 }), act: null, mood: 'joy', to: 'you' });
              },
              async (D, say) => {
                cut(D, 'classroom', 'sunny', 'day', {
                  teacher: [-0.72, 0.02, 0.25, { mood: 'happy' }],
                  tonton: [0.2, 0.22, 0.05, { mood: 'happy' }],
                  isay: [0.92, 0.34, -0.25, { mood: 'happy' }],
                });
                const W = D.s.W;
                W.desks.forEach((d) => (d.visible = false));
                W.chairs.forEach((d) => (d.visible = false));
                W.notes.visible = W.bags.visible = false;
                W.kids('row');
                KINDS.forEach((k, i) => D.put('bin_' + k, -0.38 + i * 0.52, 0, -0.95));
                D.act('tonton', 'yay', { dur: 2.2 });
                await say({
                  shot: D.wide(0.12, 0, { w: 2.55, h: 1.9, y: 0.92 }),
                  act: 'open',
                  mood: 'joy',
                  look: D.eye,
                });
              },
            ],
          },
          {
            like: /paskil|ipaskil|dikit|idikit|poster|bulletin|barangay hall|basahin|post|paste|notice/,
            sure: /\b(?:ipaskil|magpaskil|idikit)\b/,
            bond: { teacher: 0 },
            you: { act: 'point', mood: 'happy' },
            cues: [
              async (D, say) => {
                D.off('teacher', 'lita', 'you', 'neighbor');
                D.on({ bantay: [-3.1, -0.7, -1.3, { open: false }] });
                D.s.leaves.kT = 0.35;
                D.cam(D.wide(-4.72, -1.2, { w: 2.75, h: 2.05, y: 0.94 }));
                const t = say({ shot: null });
                await D.to('bantay', -4.62, -0.86, { v: 1.5, face: -0.8 });
                D.look('bantay', D.V(-5.5, 1.1, -1.5));
                D.act('bantay', 'sit');
                await D.wait(0.7);
                D.act('bantay', 'bark');
                await t;
              },
              async (D, say) => {
                D.s.leaves.kT = 0;
                D.off('bantay');
                D.on({ papa: [-4.56, -1.0, -0.2, { mood: 'surprised' }], you: [-3.72, -0.86, -0.6] });
                D.look('you', 'papa');
                await say({
                  shot: D.wide(-4.62, -1.1, { w: 2.55, h: 2.05, y: 1.02 }),
                  act: 'cheeks',
                  mood: 'surprised',
                  to: 'you',
                });
              },
            ],
          },
          {
            like: /multa|magmulta|multahan|parusa|hulihin|huli|tiket|kulong|fine|penalty|punish|ticket/,
            sure: /\b(?:magmulta|multahan|mumultahan)\b/,
            bond: { neighbor: -1 },
            you: { act: 'point', mood: 'neutral' },
            cues: [
              async (D, say) => {
                D.off('teacher', 'neighbor');
                D.s.W.people('pila');
                D.on({
                  papa: [-3.58, -0.52, -0.9, { mood: 'worried' }],
                  you: [-4.42, -0.92, 0.7, { mood: 'surprised' }],
                  lita: [-5.02, -1.22, 0.7, { mood: 'worried' }],
                });
                lahat(D, 'papa', 'you', 'lita');
                D.act('you', 'cheeks');
                D.cam(
                  D.free([1.6, 1.7, 10.6], [0.7, 0.9, 0.9], 32, {
                    to: [
                      [-3.1, 1.35, 8.6],
                      [-3.55, 0.94, -0.6],
                    ],
                    sec: 3.8,
                  }),
                );
                await say({ shot: null });
              },
              async (D, say) => {
                await say({ shot: D.two('papa', 'you', { pad: 0.88, h: 1.9, y: 1.02 }), act: 'shrug', to: 'you' });
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ Marso, 7:00 AM, the black bag
    hakot: (() => {
      const TX = 8.42,
        TZ = 2.05,
        SX = 11.52,
        SZ = 0.14,
        supot = (D) => {
          const p = D.put('itim', SX, 0, SZ);
          p.scale.setScalar(1.45);
          return p;
        };
      const ayos = (D) =>
        D.on({ dado: [10.94, 0.46, 0.45, { mood: 'happy' }], gusting: [12.1, -0.34, -0.35], you: [12.72, 0.26, -0.6] });
      return {
        near: 'dado',
        set(D) {
          kanto(D, 'morning');
          D.put('trak', 14.6, DAAN, TZ);
          supot(D);
          D.on({ gusting: [12.1, -0.34, -0.2], you: [12.72, 0.26, -0.5, { mood: 'happy' }] });
          D.cam(D.wide(11.3, 0, { w: 2.95, h: 2.55, y: 1.2 }));
        },
        cues: [
          async (D, say) => {
            drive(D, 'trak', TX, 2.9, { y: DAAN });
            D.s.thing('trak').userData.ring(2.8);
            await say({ c: '#c77f00', y: 0.46, sec: 1.6 });
            await D.wait(0.8);
          },
          async (D, say) => {
            ayos(D);
            D.wear('dado', { gloves: true });
            D.look('you', 'dado');
            D.look('gusting', 'dado');
            await say({ shot: D.wide(10.92, 0.4, { w: 2.45, h: 2.05, y: 1.02 }), act: 'open', mood: 'joy', to: 'you' });
          },
          async (D, say) => {
            D.look('dado', D.s.thing('itim'));
            D.face('dado', 0.9);
            await say({
              shot: D.wide(11.5, 0.1, { w: 2.1, h: 1.85, y: 0.88 }),
              act: 'point',
              ao: { at: [SX, 0.6, SZ] },
              to: 'gusting',
            });
          },
          async (D, say) => {
            D.look('dado', 'gusting');
            D.look('you', 'gusting');
            await say({
              shot: D.wide(11.86, -0.1, { w: 1.75, h: 1.85, y: 1.02 }),
              act: 'shrug',
              mood: 'neutral',
              to: 'dado',
            });
          },
        ],
        hold(D) {
          lahat(D, 'you', 'dado', 'gusting');
          D.look('you', D.s.thing('itim'));
          D.cam(D.wide(11.78, 0, { w: 2.6, h: 2.05, y: 0.98 }), 0.6);
        },
        aside: [
          [
            /\b(multa|magmulta|multahan|parusa|tiket|fine)\b/,
            'Puwede ’yan kung uulitin niya, Kap. Pero mukhang hindi pa niya alam kung paano mag-segregate.',
          ],
        ],
        ways: [
          {
            like: /hiwalay|maghiwalay|ihiwalay|hiwalayin|bukod|pagbukurin|tulungan|turuan|ituro|ipaliwanag|separate|sort|segregate|help|teach|explain/,
            sure: /\b(?:(?:mag|i|pag)?hiwalay(?:in|an)?|paghihiwalay(?:in)?|segregate|tulungan)\b/,
            bond: { gusting: 1, dado: 1 },
            you: { act: 'talkB', mood: 'happy' },
            cues: [
              async (D, say) => {
                D.hide('itim');
                const B = hanay(D, SX + 0.1, 0.52, 0.42);
                D.on({
                  dado: [10.72, 0.02, 0.6, { mood: 'happy' }],
                  gusting: [11.92, -0.42, -0.1, { mood: 'think' }],
                  you: [11.26, -0.4, 0.2, { mood: 'happy' }],
                });
                D.wear('dado', { gloves: true });
                lahat(D, B[1].position, 'dado', 'gusting', 'you');
                D.cam(D.wide(11.5, 0, { w: 2.45, h: 1.95, y: 0.9 }));
                const t = say({ shot: null });
                let i = 0;
                for (const [id, k] of [
                  ['gulay', 0],
                  ['bote', 1],
                  ['sachet', 2],
                  ['saging', 0],
                  ['lata', 1],
                ]) {
                  D.ok();
                  const n = 'w_' + id;
                  D.put(n, 11.32 + 0.5 * (i % 2), 0.92, -0.16);
                  D.act(i % 2 ? 'gusting' : 'you', 'talkR');
                  await D.toss(n, [SX + 0.1 + (k - 1.5) * 0.42, 0.36, 0.52], 0.5, { arc: 0.3, spin: [3, 2, 1] });
                  D.hide(n);
                  B[k].userData.bump(1);
                  D.sfx('hulog', 0.8);
                  i++;
                }
                mood(D, 'happy', 'gusting');
                await t;
              },
              async (D, say) => {
                D.look('gusting', D.s.thing('balde_b'));
                await say({ shot: D.wide(11.7, 0, { w: 1.95, h: 1.9, y: 0.96 }), act: 'open', mood: 'joy', to: 'you' });
              },
              async (D, say) => {
                for (const k of KINDS) D.hide('balde_' + k);
                D.on({
                  dado: [10.96, 0.16, 0.4, { mood: 'joy' }],
                  you: [11.74, 0.02, -0.5, { mood: 'joy' }],
                  gusting: [12.44, -0.3, -0.6, { mood: 'happy' }],
                });
                D.wear('dado', { gloves: true });
                D.give('balde_b', 'dado', { both: true, gap: 0.19, y: 0.92, z: 0.3, off: [0, -0.24, 0.1] });
                D.look('you', 'dado');
                D.look('gusting', 'dado');
                await say({ shot: D.wide(11.52, 0, { w: 2.35, h: 1.98, y: 0.99 }), act: null, mood: 'joy', to: 'you' });
              },
            ],
          },
          {
            like: /iwan|iiwan|pabayaan|hayaan|bahala|diyan na|leave|skip|ignore/,
            sure: /\b(?:iwan|iiwan|iwanan|iiwanan)(?: mo| na| natin| lang| ang| muna| iyan| siya)*\b(?!.*\b(?:turuan|tulungan|ipaliwanag|sabihin|explain|tell)\b)/,
            bond: { dado: 0 },
            you: { act: 'shake', mood: 'neutral' },
            cues: [
              async (D, say, s) => {
                D.off('dado', 'gusting', 'you');
                D.hide('trak');
                D.sky('clear');
                D.music('soft');
                D.glow('a', { p: [11.3, 1.9, 0.4], c: '#ffd79a', i: 5, d: 6 });
                D.cam(D.wide(11.6, -0.2, { w: 2.6, h: 2.2, y: 1.05 }));
                const t = say({ shot: null });
                await D.wait(1.0);
                D.hide('itim');
                D.sfx('cloth');
                await D.wait(1.1);
                sulok(D, s, 0);
                D.put('itim', KX - 0.06, 0, KZ + 0.3).scale.setScalar(1.5);
                D.glow('a', { p: [3.7, 2.9, 0.4], c: '#ffe0a0', i: 9, d: 8 });
                D.cam(D.wide(4.42, -0.4, { w: 2.35, h: 2.1, y: 0.95 }));
                D.sfx('hulog');
                await t;
              },
              async (D, say, s) => {
                D.s.light = {};
                D.sky('morning');
                D.music('play');
                sulok(D, s, 1);
                D.hide('itim');
                D.on({ dado: [3.62, 0.12, 0.75, { mood: 'worried' }], you: [2.9, 0.3, 0.75, { mood: 'worried' }] });
                D.wear('dado', { gloves: true });
                lahat(D, D.V(KX, 0.3, KZ), 'you');
                await say({
                  shot: D.wide(3.98, 0, { w: 2.75, h: 2.05, y: 0.96 }),
                  act: 'point',
                  ao: { at: [KX, 0.6, KZ] },
                  to: 'you',
                });
              },
            ],
          },
          {
            like: /kunin|kuhanin|ihalo|haluin|isama|isakay|ikarga|karga|trak|take|mix|load|truck|get it/,
            sure: /\b(?:ihalo|haluin|mix)\b/,
            bond: { dado: -1 },
            you: { act: 'point', mood: 'neutral' },
            cues: [
              async (D, say) => {
                D.act('dado', 'throw');
                D.sfx('whoosh');
                D.cam(D.wide(10.92, 0.8, { w: 2.6, h: 2.15, y: 1.02 }), 0.3);
                const t = say({ shot: null });
                await D.toss('itim', [10.02, 1.12, TZ - 0.1], 0.7, { arc: 0.75, spin: [0, 1, -0.9] });
                D.sfx('thud');
                await D.wait(0.8);
                D.off('you', 'gusting', 'dado');
                D.hide('itim');
                D.put('w_karton', 11.0, 0.02, -0.02, 0.3).scale.setScalar(1.6);
                D.put('w_dyaryo', 12.0, 0.02, 0.04, -0.3).scale.setScalar(1.6);
                D.put('w_papel', 11.46, 0.03, 0.26, 0.2).scale.setScalar(1.6);
                D.put('itim', 11.54, 0.02, -0.26, 0.4).scale.setScalar(1.25);
                D.put('tagas', 11.52, 0.018, 0.1).scale.set(1.3, 1, 1.05);
                D.sfx('splash', 0.8);
                D.cam(D.wide(11.5, 0.0, { w: 1.75, h: 1.3, y: 0.2, up: 0.5 }));
                await t;
              },
              async (D, say) => {
                D.hide('itim');
                D.on({
                  neighbor: [12.42, -0.42, -0.3, { mood: 'worried' }],
                  you: [11.62, -0.52, 0.4, { mood: 'worried' }],
                });
                D.give('balde_r', 'neighbor', { both: true, gap: 0.19, y: 0.9, z: 0.28, off: [0, -0.24, 0.1] });
                D.look('you', 'neighbor');
                await say({ shot: D.two('you', 'neighbor', { pad: 0.94, h: 1.95, y: 1.0 }), act: null, to: 'you' });
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ Abril, 10:00 AM, the new MRF
    mrf: {
      near: 'sweet',
      pal: 'sweet',
      set(D) {
        const W = mrf(D);
        W.people('saya');
        D.put('laso', 0, 0, 0.92);
        D.on({
          you: [0.0, 0.42, 0, { mood: 'happy' }],
          lita: [0.72, 0.2, -0.2, { mood: 'happy' }],
          sweet: [-0.72, 0.34, 0.2, { mood: 'happy' }],
        });
        D.give('gunting', 'you', { hand: 'R', x: -0.1, y: 0.92, z: 0.34, rx: 0.9 });
        lahat(D, 'you', 'lita', 'sweet');
        D.cam(D.wide(0, 0.3, { w: 2.85, h: 2.25, y: 1.02 }));
      },
      cues: [
        async (D, say) => {
          const t = say({ shot: null });
          const l = D.s.thing('laso').userData;
          await D.wait(1.1);
          D.act('you', 'reach', { at: [0, 0.93, 0.86], dur: 0.9 });
          await D.wait(0.45);
          D.sfx('pop');
          D.sfx('jingle');
          D.each(0.8, (u) => l.gupit(u));
          mood(D, 'joy', 'you', 'lita', 'sweet');
          D.act('lita', 'clap');
          D.act('sweet', 'cheer');
          await D.wait(0.5);
          D.hide('gunting');
          D.act('you', 'cheer');
          await t;
        },
        async (D, say) => {
          D.hide('laso');
          D.off('lita');
          D.on({ sweet: [-0.42, 0.3, 0.25, { mood: 'happy' }], you: [0.34, 0.06, -0.45, { mood: 'happy' }] });
          await say({ shot: D.wide(-0.02, 0, { w: 2.05, h: 2.0, y: 0.98 }), act: 'open', mood: 'joy', to: 'you' });
        },
        async (D, say) => {
          D.on({ isay: [2.9, 0.62, -1.2, { mood: 'joy', open: false }] });
          D.look('you', 'isay');
          D.face('you', 0.8);
          D.look('sweet', 'isay');
          D.cam(D.wide(0.72, 0.1, { w: 2.45, h: 1.95, y: 0.92 }), 0.4);
          await D.to('isay', 1.18, 0.52, { v: 1.7, face: -0.45 });
          await say({ shot: null, act: null, mood: 'joy', to: 'you' });
        },
        async (D, say) => {
          D.off('isay');
          D.on({ sweet: [-0.34, 0.34, 0.35, { mood: 'happy' }], you: [-0.96, -0.06, 0.55, { mood: 'happy' }] });
          D.look('you', 'sweet');
          const p = D.put('lalagyan_brgy', 0.56, 0, 0.3, -0.12);
          p.userData.openT = 1;
          p.userData.bump(1.4);
          D.sfx('pop');
          await say({
            shot: D.wide(-0.02, 0.1, { w: 2.35, h: 1.9, y: 0.92 }),
            act: 'point',
            ao: { at: [0.56, 0.7, 0.4] },
            mood: 'joy',
            look: D.eye,
          });
        },
        async (D, say) => {
          D.off('sweet', 'you');
          D.hide('lalagyan_brgy');
          D.put('trakm', 6.4, 0, -1.02);
          D.on({ tess: [-0.47, 0.12, 0.25, { mood: 'happy' }] });
          const p = D.put('lalagyan_muni', 0.94, 0, 0.26, -0.1);
          p.userData.openT = 0;
          D.sfx('jeep');
          drive(D, 'trakm', 0.3, 1.5);
          D.wait(1.3)
            .then(() => {
              p.userData.bump(1.6);
              D.sfx('pop');
            })
            .catch(() => {});
          /* the lid stays down, so that the name on the truck can be read */ await say({
            shot: D.wide(0.58, 0, { w: 2.95, h: 2.1, y: 1.02 }),
            act: 'point',
            ao: { at: [0.94, 0.8, 0.3] },
            mood: 'happy',
            look: D.eye,
          });
        },
      ],
      ready(D) {
        D.s.W.people(null);
        D.s.W.signs.visible = false;
        D.hide('trakm', 'laso');
        D.off('isay');
        D.put('kahoy', 0, 0, -0.42);
        D.on({
          sweet: [0, -0.42, 0, { mood: 'happy', y: 0.442 }],
          you: [-0.62, -0.6, 0.15, { mood: 'happy' }],
          lita: [-1.14, -0.78, 0.25, { mood: 'happy' }],
          tess: [0.66, -0.62, -0.2, { mood: 'happy' }],
        });
      },
      sort: (D) => ({
        style: 'lalagyan',
        at: [0, 0.35],
        gap: 1.0,
        react: (k) => {
          if (k === 'ok') {
            D.act(Math.random() < 0.5 ? 'sweet' : 'lita', 'clap');
            mood(D, 'joy', 'sweet', 'tess');
            mood(D, 'happy', 'lita', 'you');
          } else if (k === 'no') {
            mood(D, 'think', 'you', 'lita');
            D.act('lita', 'think');
          } else {
            D.act('sweet', 'nod');
            mood(D, 'happy', 'you', 'lita');
          }
        },
      }),
      after: async (D, say, s) => {
        const ok = s.log.at(-1).kind === 'good';
        D.hide('kahoy', 'lalagyan_brgy', 'lalagyan_muni');
        D.on({
          sweet: [-0.56, 0.3, 0.3, { mood: 'happy' }],
          you: [0.12, -0.02, -0.4, { mood: 'happy' }],
          lita: [0.78, -0.24, -0.4, { mood: 'happy' }],
        });
        D.off('tess');
        D.look('you', 'sweet');
        D.look('sweet', 'you');
        mood(D, ok ? 'joy' : 'happy', 'you', 'lita');
        if (ok) {
          D.act('you', 'cheer');
          D.act('lita', 'clap');
        }
        await say({
          shot: D.wide(0.08, 0, { w: 2.35, h: 2.05, y: 1.0 }),
          act: ok ? 'cheer' : 'talkB',
          mood: ok ? 'joy' : 'happy',
          to: 'you',
        });
      },
    },
    // ------------------------------------------------ Mayo, 3:00 PM, the first income
    kita: (() => {
      const Y = 0.645,
        MZ = 0.12,
        mesa = (D, o = {}) => {
          const W = mrf(D);
          W.mesa.visible = true;
          W.mesa.children[1].visible = false;
          W.mesa.position.z = MZ;
          if (o.kaha !== false) D.put('kaha', -0.16, Y, MZ, 0.1);
          return W;
        };
      return {
        near: 'lita',
        set(D) {
          mesa(D);
          D.put('timbangan', -0.62, Y, MZ, 0.1).userData.kg?.(0);
          D.put('lupa', 0.52, Y, MZ + 0.02);
          D.on({
            lita: [-0.48, -0.44, 0.2, { mood: 'happy' }],
            dado: [0.52, -0.46, -0.1, { mood: 'happy' }],
            you: [1.32, 0.02, -0.7, { mood: 'happy' }],
            tonton: [-1.38, 0.16, 0.7, { mood: 'happy' }],
          });
          D.wear('dado', { gloves: '#c9c1ae' });
          lahat(D, 'you', 'lita', 'dado', 'tonton');
          D.look('you', 'lita');
          D.cam(D.wide(0, 0, { w: 3.05, h: 2.1, y: 0.98 }));
        },
        cues: [
          async (D, say) => {
            D.sfx('pick');
            await say({ shot: D.wide(-0.12, 0, { w: 2.05, h: 1.9, y: 1.0 }), act: 'open', mood: 'joy', to: 'you' });
          },
          async (D, say) => {
            D.look('dado', 'you');
            await say({ shot: D.wide(0.82, 0, { w: 2.05, h: 1.95, y: 1.0 }), act: 'yay', mood: 'joy', to: 'you' });
          },
          async (D, say) => {
            D.give('milktea', 'tonton', { hand: 'R', x: -0.14, y: 0.78, z: 0.26 });
            await say({
              shot: D.wide(-1.06, 0.1, { w: 1.7, h: 1.65, y: 0.84 }),
              act: 'talkL',
              mood: 'grin',
              to: 'you',
            });
          },
          async (D, say) => {
            D.look('you', D.s.thing('kaha'));
            await isip(D, say, { abs: -0.15 });
          },
        ],
        hold(D) {
          lahat(D, 'you', 'lita', 'dado', 'tonton');
          D.look('you', D.s.thing('kaha'));
          D.cam(D.wide(0, 0, { w: 3.15, h: 2.05, y: 0.98 }), 0.6);
        },
        aside: [
          [
            /\b(ipon|ipunin|iponin|itabi|bangko|save|savings|bank)\b/,
            'Magandang idea, Kap! Pero paano malalaman ng mga tao kung magkano na ang naipon?',
          ],
        ],
        ways: [
          {
            like: /tala|itala|itatala|talaan|pisara|isulat|sulat|lista|ilista|proyekto|gamitin sa|guwantes|bota|kagamitan|record|write|board|project|gloves|equipment|transparent/,
            sure: /\b(?:itala|itatala|italaan|pisara|record|transparen\w+)\b/,
            bond: { lita: 1, dado: 1 },
            you: { act: 'open', mood: 'happy' },
            cues: [
              async (D, say) => {
                mesa(D, { kaha: false });
                D.s.W.mesa.visible = false;
                D.hide('kaha', 'timbangan', 'lupa', 'milktea');
                D.off('tonton', 'lita');
                D.put('talaan', -0.36, 0, -0.42, 0.1);
                D.on({ you: [-1.22, -0.1, 0.45, { mood: 'happy' }], dado: [0.62, -0.18, -0.15, { mood: 'happy' }] });
                D.wear('dado', { gloves: true, boots: true });
                lahat(D, D.V(-0.36, 1.15, -0.4), 'dado');
                D.look('you', 'cam');
                D.sfx('twinkle');
                D.act('you', 'point', { at: [-0.45, 1.2, -0.4], dur: 3.0 });
                const t = say({ shot: D.wide(-0.36, -0.2, { w: 2.05, h: 1.85, y: 1.08 }) });
                await D.wait(3.0);
                D.cam(D.wide(-0.12, -0.1, { w: 2.65, h: 2.1, y: 0.98 }), 0.8);
                await t;
              },
              async (D, say) => {
                D.look('you', 'dado');
                D.face('you', 0.8);
                D.face('dado', -0.25);
                await say({
                  shot: D.full('dado', { w: 1.75, h: 1.95, abs: -0.05, y: 0.96 }),
                  act: 'open',
                  mood: 'joy',
                  to: 'you',
                });
              },
              async (D, say) => {
                D.off('dado');
                D.on({ neighbor: [0.62, -0.1, -0.35, { mood: 'joy' }] });
                D.put('bigas', 1.16, 0, 0.1, -0.2).scale.setScalar(1.15);
                D.give('tiket', 'neighbor', {
                  both: true,
                  gap: 0.09,
                  y: 0.94,
                  z: 0.28,
                  off: [0, 0.03, 0.02],
                }).scale.setScalar(1.35);
                D.look('you', 'neighbor');
                await say({ shot: D.wide(0.16, 0, { w: 2.45, h: 2.0, y: 0.98 }), act: null, mood: 'joy', to: 'you' });
              },
            ],
          },
          {
            like: /milk ?tea|milktea|inumin|pagkain|meryenda|handa|party|libre|treat|snack|drinks|food|celebrate/,
            sure: /\b(?:milk ?tea)\b/,
            bond: { tonton: 1, lita: 0 },
            you: { act: 'cheer', mood: 'joy' },
            cues: [
              async (D, say) => {
                D.hide('kaha', 'timbangan', 'lupa');
                D.s.W.mesa.visible = false;
                const l = ['tonton', 'lita', 'dado', 'you'];
                D.on({
                  tonton: [-0.96, 0.12, 0.4, { mood: 'joy' }],
                  lita: [-0.34, -0.22, 0.2, { mood: 'happy' }],
                  dado: [0.4, -0.24, -0.15, { mood: 'happy' }],
                  you: [1.06, 0.06, -0.4, { mood: 'joy' }],
                });
                l.forEach((c, i) => {
                  const H = D.A(c).H;
                  D.give('milktea' + (i ? '#' + i : ''), c, { hand: 'R', x: -0.09, y: H.chinY - 0.03, z: 0.24 });
                });
                D.sfx('pop');
                D.cam(D.wide(0.04, 0, { w: 2.75, h: 2.05, y: 0.98 }));
                const t = say({ shot: null });
                await D.wait(1.7);
                l.forEach((c, i) => D.hide('milktea' + (i ? '#' + i : '')));
                D.put('basos', 0.06, 0, 0.66).scale.setScalar(1.12);
                D.sfx('can');
                D.sfx('hulog');
                for (const c of l) {
                  D.mood(c, 'surprised');
                  D.look(c, D.V(0.06, 0.1, 0.66));
                }
                D.act('you', 'cheeks');
                D.cam(D.wide(0.06, 0.2, { w: 2.45, h: 1.95, y: 0.82, up: 0.12 }), 0.5);
                await t;
              },
              async (D, say) => {
                await say({
                  shot: D.wide(-0.52, 0.2, { w: 2.0, h: 1.65, y: 0.7, up: 0.12 }),
                  act: 'cheeks',
                  mood: 'surprised',
                  to: 'you',
                });
              },
            ],
          },
          {
            like: /hati|paghatian|hatiin|maghati|bulsa|ibulsa|akin|atin na|ambag|bonus|share|split|divide|pocket|keep/,
            sure: /\b(?:paghatian|hatiin|maghati|ibulsa|split)\b/,
            bond: { neighbor: -1, lita: -1 },
            you: { act: 'shrug', mood: 'neutral' },
            cues: [
              async (D, say) => {
                D.hide('kaha', 'milktea', 'timbangan', 'lupa');
                D.off('tonton');
                D.on({
                  neighbor: [-1.36, 0.22, 0.75, { mood: 'worried' }],
                  lita: [-0.44, -0.46, 0, { mood: 'worried' }],
                  dado: [0.52, -0.46, 0, { mood: 'worried' }],
                  you: [1.32, 0.02, -0.7, { mood: 'worried' }],
                });
                D.look('lita', D.V(-0.3, 0.2, 1));
                D.look('dado', D.V(0.9, 0.2, 1));
                await say({ shot: D.wide(-0.04, 0, { w: 3.1, h: 2.1, y: 0.98 }), act: 'open', to: 'you' });
                D.look('you', D.V(1.6, 0.1, 1));
              },
              async (D, say) => {
                const t = say({ shot: D.wide(0.46, 0, { w: 2.35, h: 1.95, y: 1.0 }) });
                for (const [c, x] of [
                  ['lita', -0.6],
                  ['dado', 0.9],
                  ['you', 1.7],
                ]) {
                  D.look(c, D.V(x, 0.1, 1.2));
                  D.mood(c, 'sad');
                }
                await D.wait(2.0);
                D.off('lita', 'dado', 'you', 'neighbor');
                D.s.W.mesa.visible = false;
                [
                  [-0.92, 0.1, 1.5],
                  [-0.38, -0.14, 1.7],
                  [0.22, 0.02, 1.6],
                  [0.78, -0.1, 1.5],
                  [-0.62, 0.5, 1.3],
                  [0.5, 0.46, 1.35],
                ].forEach(([x, z, k], i) =>
                  D.put((i % 3 === 2 ? 'puti#' : 'itim#') + i, x, 0, z, i * 1.3).scale.setScalar(k),
                );
                D.sfx('thud');
                D.cam(D.wide(0, 0, { w: 2.75, h: 2.05, y: 0.86 }));
                await t;
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ Hunyo, 9:00 PM, someone at the corner
    lumabag: (() => {
      const GX = 4.94,
        GZ = -0.2,
        gabi = (D, s) => {
          const W = kanto(D, 'clear', 'tense');
          sulok(D, s, 0);
          D.glow('a', { p: [3.5, 2.9, 0.5], c: '#ffe0a0', i: 7, d: 8 });
          return W;
        },
        ilaw = (D, x = GX, y = 0.95, z = GZ) => {
          D.give('plaslayt', 'you', { hand: 'R', x: -0.2, y: 0.94, z: 0.34 });
          D.torch('plaslayt', [x, y, z]);
          D.s.light.torch.i = 8;
        };
      const araw = (D, s, k) => {
        D.s.light = {};
        D.hide('plaslayt', 'itim', 'puti', 'itim#1');
        D.off('gusting', 'lita', 'you');
        D.sky('sunny');
        D.music('play');
        return sulok(D, s, k);
      };
      return {
        near: 'lita',
        set(D, s) {
          gabi(D, s);
          D.on({ you: [0.95, 0.3, 1.35, { mood: 'happy', open: false }], lita: [0.3, 0.02, 1.35, { open: false }] });
          ilaw(D, 3.4, 0.2, 0.5);
          D.on({ gusting: [GX, GZ, 2.6, { open: false }] });
          bitbit(D, 'itim', 'gusting', { y: 0.62 });
          D.cam(D.wide(2.0, 0, { w: 2.9, h: 2.1, y: 0.98 }));
        },
        cues: [
          async (D, say) => {
            D.to('you', 2.62, 0.3, { v: 0.95, face: 1.2, open: false });
            D.to('lita', 1.96, 0.02, { v: 0.95, face: 1.2, open: false });
            D.torch('plaslayt', () => D.A('you').pos.clone().add({ x: 1.9, y: 0.12, z: 0.1 }));
            D.s.light.torch.i = 9;
            const t = say({ shot: null });
            await D.wait(2.4);
            D.sfx('cloth');
            D.sfx('hulog', 0.6);
            mood(D, 'surprised', 'you', 'lita');
            lahat(D, D.V(GX, 1, GZ), 'you', 'lita');
            D.cam(D.wide(3.55, 0, { w: 3.2, h: 2.1, y: 0.98 }), 0.8);
            await t;
          },
          async (D, say) => {
            D.torch('plaslayt', [GX, 0.95, GZ]);
            D.s.light.torch.i = 7;
            D.sfx('click');
            await say({
              shot: D.two('lita', 'you', { pad: 0.9, h: 1.95, y: 1.02 }),
              act: 'point',
              ao: { at: [GX, 1.1, GZ] },
              mood: 'surprised',
              look: D.V(GX, 1.1, GZ),
            });
          },
          async (D, say) => {
            D.face('gusting', -0.55);
            D.mood('gusting', 'surprised');
            await say({ shot: D.wide(GX, -0.1, { w: 1.85, h: 2.0, y: 1.0 }), act: 'talkL', mood: 'afraid', to: 'you' });
          },
          async (D, say) => {
            await isip(D, say, { abs: 0.45, act: null, look: D.V(3.6, 1.1, 1.4) });
          },
        ],
        hold(D) {
          D.look('you', 'gusting');
          D.look('gusting', 'you');
          D.look('lita', 'you');
          D.cam(D.wide(3.55, 0, { w: 3.3, h: 2.05, y: 0.98 }), 0.6);
        },
        aside: [
          [
            /\b(pulis|tanod|police|911)\b/,
            'Puwede nating tawagin ang tanod, Kap. Pero ikaw pa rin ang magde-decide rito.',
          ],
        ],
        ways: [
          {
            like: /ipatupad|patupad|batas|ordinansa|pantay|multa|multahan|tiket|parusa|serbisyo|managot|enforce|law|rule|fine|fair|equal|penalty|community service/,
            sure: /\b(?:ipatupad|ipapatupad|pantay|enforce|multahan|(?:huwag|wag|hindi)(?: \w+){0,2} (?:pa)?(?:palusut\w*|pagbi(?:bi)?gyan))\b/,
            bond: { lita: 1, gusting: 1 },
            you: async (D, say) => {
              D.off('lita');
              D.look('you', 'gusting');
              await say({
                shot: D.cu('you', { w: 1.15, h: 1.02, abs: 0.5 }),
                act: null,
                mood: 'sure',
                look: 'gusting',
              });
            },
            cues: [
              async (D, say, s) => {
                const W = araw(D, s, 0);
                void W;
                D.put('itim', 5.92, 0, -0.72).scale.setScalar(1.35);
                D.put('puti', 6.32, 0, -0.42).scale.setScalar(1.2);
                D.on({ gusting: [4.55, -0.1, 0.25, { mood: 'neutral' }] });
                D.wear('gusting', { gloves: true });
                D.cam(D.wide(4.9, -0.1, { w: 2.7, h: 2.1, y: 0.98 }));
                const t = say({ shot: null });
                await walis(D, 'gusting', 3.4);
                await t;
              },
              async (D, say) => {
                D.on({ you: [3.7, 0.02, 0.7, { mood: 'happy' }] });
                D.look('you', 'gusting');
                D.look('gusting', 'you');
                D.face('gusting', -0.4);
                await say({
                  shot: D.two('you', 'gusting', { pad: 0.94, h: 1.98, y: 1.0 }),
                  act: 'wipe',
                  mood: 'tender',
                  to: 'you',
                });
              },
              async (D, say) => {
                D.hide('walis');
                D.on({ lita: [3.02, -0.1, 0.6, { mood: 'happy' }] });
                D.give('clip', 'lita', { both: true, gap: 0.09, y: 0.92, z: 0.25, rx: -0.55 });
                D.look('you', 'lita');
                D.face('you', -0.4);
                await say({
                  shot: D.two('lita', 'you', { pad: 0.9, h: 1.95, y: 1.02 }),
                  act: null,
                  mood: 'happy',
                  to: 'you',
                });
              },
            ],
          },
          {
            like: /mikropono|ipahiya|hiya|mega|megaphone|anunsyo|ianunsyo|isigaw|speaker|announce|shame|litrato|picture|post|facebook/,
            sure: /\b(?:ipahiya|ipapahiya|hiyain|shame|embarrass)\b/,
            bond: { gusting: -1, lita: 0 },
            you: { act: null, mood: 'neutral' },
            cues: [
              async (D, say, s) => {
                araw(D, s, 0);
                D.put('mikropono', -3.28, 0, -0.42, -0.7);
                D.on({ you: [-3.68, -0.62, 0.5, { mood: 'neutral' }] });
                D.look('you', D.V(-1.9, 1.3, 1.6));
                D.put('alon', -1.02, 4.1, -0.55, 0, 0, 0.12);
                D.put('alon#1', -1.56, 3.82, -0.55, 0, 0, PI - 0.1);
                D.sfx('static');
                D.act('you', 'talkB', { dur: 2.2 });
                D.cam(D.wide(-2.66, -0.7, { w: 3.0, h: 4.0, y: 2.05 }));
                const t = say({ shot: null });
                await D.wait(2.6);
                D.hide('mikropono', 'alon', 'alon#1');
                D.off('you');
                D.s.W.people('anak');
                D.on({ gusting: [11.58, -0.5, 0, { mood: 'sad' }] });
                D.look('gusting', D.V(11.5, 0.1, 1.4));
                D.cam(D.wide(11.56, -0.4, { w: 2.65, h: 2.1, y: 0.98 }));
                await t;
              },
              async (D, say) => {
                D.s.W.people(null);
                D.off('gusting');
                D.on({ teacher: [-4.1, -0.92, 0.6, { mood: 'worried' }], you: [-3.4, -0.82, -0.6, { mood: 'sad' }] });
                D.look('you', 'teacher');
                await say({ shot: D.two('teacher', 'you', { pad: 0.9, h: 1.95, y: 1.02 }), act: 'heart', to: 'you' });
              },
            ],
          },
          {
            like: /palusot|palusutin|palampas|hayaan|hayaang|sige na|ngayon lang|pagbigyan|patawarin|pauwiin|let him|just this once|excuse|forgive|friend/,
            sure: /\b(?:palusutin|papalusutin|palampasin|papalampasin|pagbigyan|pagbibigyan|let him go)\b/,
            bond: { lita: -1 },
            you: async (D, say) => {
              D.off('lita');
              D.look('you', 'gusting');
              await say({
                shot: D.cu('you', { w: 1.15, h: 1.02, abs: 0.5 }),
                act: null,
                mood: 'happy',
                look: 'gusting',
              });
            },
            cues: [
              async (D, say, s) => {
                const W = araw(D, s, 2);
                W.people('usap');
                D.on({ neighbor: [3.1, 0.16, 0.7, { mood: 'surprised' }] });
                D.sfx('thud');
                D.cam(D.wide(4.05, 0, { w: 3.5, h: 2.1, y: 0.98 }));
                await say({ shot: null });
              },
              async (D, say) => {
                D.s.W.people(null);
                D.on({
                  neighbor: [3.36, 0.16, 0.35, { mood: 'neutral' }],
                  you: [2.56, 0.3, 0.7, { mood: 'surprised' }],
                });
                bitbit(D, 'itim', 'neighbor', { y: 0.68 });
                await say({
                  shot: D.wide(3.62, 0, { w: 2.6, h: 2.05, y: 0.98 }),
                  act: 'talkL',
                  mood: 'neutral',
                  to: 'you',
                });
              },
              async (D, say) => {
                D.hide('itim');
                D.off('neighbor');
                D.on({ lita: [1.9, 0.04, 0.75, { mood: 'worried' }] });
                D.look('you', 'lita');
                D.mood('you', 'worried');
                await say({ shot: D.two('lita', 'you', { pad: 0.9, h: 1.95, y: 1.02 }), act: 'open', to: 'you' });
              },
            ],
          },
        ],
      };
    })(),
    // ------------------------------------------------ Hulyo, 9:00 AM, the monthly report
    ulat: (() => {
      const papel = (D, c) => D.give('clip', c, { both: true, gap: 0.09, y: 0.92, z: 0.25, rx: -0.55 });
      return {
        near: 'lita',
        set(D, s) {
          const W = hall(D, 'sunny', 'play', true);
          W.karatula(!!s.flags.karatula);
          W.tambak(s.flags.palusot ? 2 : 0);
          D.on({
            you: [-4.02, -1.34, 0.35, { mood: 'happy' }],
            lita: [-4.92, -1.24, 0.5, { mood: 'happy' }],
            tess: [-0.6, -0.42, -1.3, { mood: 'happy', open: false }],
          });
          papel(D, 'tess');
          D.cam(D.wide(-3.55, -1.1, { w: 3.1, h: 2.2, y: 1.02 }));
        },
        cues: [
          async (D, say) => {
            lahat(D, 'tess', 'you', 'lita');
            await D.to('tess', -3.12, -1.06, { v: 1.6, face: -0.5 });
            D.face('you', 0.6);
            await say({
              shot: D.two('you', 'tess', { pad: 0.92, h: 1.95, y: 1.02 }),
              act: null,
              mood: 'joy',
              to: 'you',
            });
          },
          async (D, say, s) => {
            D.look('you', 'lita');
            D.face('you', -0.55);
            if (s.flags.palusot) {
              await say({
                shot: D.two('lita', 'you', { pad: 0.92, h: 1.95, y: 1.02 }),
                act: 'shh',
                mood: 'worried',
                to: 'you',
              });
            } else await say({ shot: D.two('lita', 'you', { pad: 0.92, h: 1.95, y: 1.02 }), act: 'talkB', to: 'you' });
          },
          async (D, say) => {
            D.look('you', D.s.thing('clip'));
            await isip(D, say, { abs: 0.1 });
          },
        ],
        hold(D) {
          D.face('you', 0.3);
          lahat(D, 'you', 'lita', 'tess');
          D.look('you', 'tess');
          D.cam(D.wide(-4.02, -1.1, { w: 3.15, h: 2.05, y: 1.0 }), 0.6);
        },
        aside: [
          [
            /\b(bukas|mamaya|balik|bumalik|later|tomorrow|next week)\b/,
            'Ngayon na raw kailangan ang report, Kap. Ano ang isusulat natin?',
          ],
        ],
        ways: [
          {
            like: /totoo|tapat|katotohanan|lahat|kulang|aminin|sabihin|honest|truth|true|real|admit/,
            sure: /\b(?:totoo|katotohanan|matapat|tapat|honest\w*|truth|aminin)\b/,
            bond: { lita: 1, tess: 1 },
            you: { act: 'open', mood: 'happy' },
            cues: [
              async (D, say) => {
                D.look('tess', 'you');
                D.face('you', 0.6);
                await say({
                  shot: D.two('you', 'tess', { pad: 0.92, h: 1.95, y: 1.02 }),
                  act: 'nod',
                  mood: 'joy',
                  to: 'you',
                });
              },
              async (D, say, s) => {
                D.hide('clip');
                D.off('lita', 'you', 'tess');
                const W = sulok(D, s, s.flags.palusot ? 1 : 0);
                W.people('tauhan');
                D.put('kariton', 3.62, 0, 0.1, 0.1);
                D.on({ dado: [4.7, -0.22, 0.1, { mood: 'joy' }], you: [5.24, 0.12, -0.3, { mood: 'happy' }] });
                D.wear('dado', { gloves: true, boots: true });
                D.look('you', 'dado');
                D.sfx('jingle');
                D.put('kariton#1', 9.0, 0, 0.16, 0.0);
                D.cam(D.wide(4.72, 0, { w: 3.85, h: 2.2, y: 1.0 }));
                drive(D, 'kariton#1', 6.05, 2.4);
                D.act('dado', 'cheer');
                await say({ shot: null });
              },
            ],
          },
          {
            like: /malinis na|perpekto|walang problema|wala nang|itago|magsinungaling|dayain|dagdagan|lie|perfect|no problem|hide|fake|all clean/,
            sure: /\b(?:magsinungaling|dayain|itago|wala nang problema|walang problema|lie|(?:okay|ok|ayos|malinis) na(?: po)?(?: ang)?(?: lahat)?)\b/,
            bond: { tess: -1, lita: -1 },
            you: { act: 'yay', mood: 'neutral' },
            cues: [
              async (D, say, s) => {
                sulok(D, s, s.flags.palusot ? 2 : 1);
                D.off('lita', 'you');
                D.on({ tess: [0.4, 0.22, 1.35, { mood: 'happy', open: false }] });
                papel(D, 'tess');
                D.cam(D.wide(2.55, 0, { w: 3.1, h: 2.1, y: 0.98 }));
                const t = say({ shot: null });
                await D.to('tess', 2.92, 0.26, { v: 1.25, face: 0.8 });
                D.look('tess', D.V(KX, 0.3, KZ));
                D.mood('tess', 'surprised');
                D.sfx('thud', 0.6);
                D.cam(D.wide(3.95, 0, { w: 3.0, h: 2.05, y: 0.96 }), 0.6);
                await t;
              },
              async (D, say) => {
                D.on({ you: [2.1, 0.12, 0.8, { mood: 'worried' }], tess: [2.92, 0.2, -0.45, { mood: 'worried' }] });
                D.look('you', 'tess');
                await say({
                  shot: D.two('you', 'tess', { pad: 0.92, h: 1.95, y: 1.02 }),
                  act: null,
                  mood: 'worried',
                  to: 'you',
                });
              },
            ],
          },
        ],
      };
    })(),
  },
  // ------------------------------------------------ the four endings
  ending(D, s, k) {
    const W = kanto(D, k === 'tambak' ? 'cloudy' : 'sunny', 'warm');
    if (k === 'tambak') {
      W.karatula(!!s.flags.karatula);
      W.tambak(3);
      D.on({
        gusting: [3.34, 0.36, 0.35, { mood: 'worried' }],
        you: [2.58, 0.44, 0.5, { mood: 'tender' }],
        lita: [1.98, 0.1, 0.6, { mood: 'worried' }],
      });
      D.give('walis', 'gusting', { hand: 'R', y: 0.78, z: 0.26 });
      D.look('gusting', 'you');
      D.look('you', 'gusting');
      D.look('lita', D.V(KX, 0.5, KZ));
      D.cam(D.wide(3.44, 0, { w: 3.45, h: 2.15, y: 0.98 }));
      return;
    }
    if (k === 'lucky') {
      W.karatula(true);
      W.tambak(1);
      D.on({
        isay: [3.02, 0.56, 0.35, { mood: 'happy' }],
        you: [3.72, 0.34, -0.35, { mood: 'tender' }],
        lita: [2.36, 0.02, 0.4, { mood: 'happy' }],
        tonton: [5.96, 0.36, -0.6, { mood: 'happy' }],
      });
      lahat(D, 'you', 'isay', 'lita', 'tonton');
      D.look('you', 'isay');
      D.cam(D.wide(4.05, 0, { w: 3.6, h: 2.25, y: 1.02 }));
      return;
    }
    if (k === 'hero') {
      W.hardin(true);
      W.people('saya');
      D.on({
        lita: [3.1, -0.06, 0.35, { mood: 'happy' }],
        migo: [4.14, 0.46, 0.2, { mood: 'joy' }],
        you: [4.76, 0.36, -0.1, { mood: 'joy' }],
        isay: [5.42, 0.52, -0.3, { mood: 'joy' }],
        gusting: [6.32, -0.02, -0.35, { mood: 'happy' }],
        sweet: [3.62, 0.36, 0.25, { mood: 'joy' }],
      });
      const l = ['lita', 'migo', 'you', 'isay', 'gusting', 'sweet'];
      for (const c of l) D.look(c, 'cam');
      D.cam(D.wide(4.72, -0.1, { w: 3.9, h: 2.5, y: 1.16, push: 0.04 }));
      let t = 0;
      D.s.free.saya = (dt) => {
        t -= dt;
        if (t < 0) {
          t = 1.7;
          const c = l[Math.floor(Math.random() * l.length)];
          D.act(c, /you|migo|sweet|isay/.test(c) ? 'cheer' : 'clap');
        }
      };
      return;
    }
    W.karatula(!!s.flags.karatula);
    hanay(D, 5.4, -0.72, 0.44, 'bin');
    D.on({
      lita: [3.52, 0.06, 0.4, { mood: 'happy' }],
      you: [4.22, 0.16, -0.35, { mood: 'happy' }],
      dado: [6.62, -0.34, -0.5, { mood: 'happy' }],
    });
    D.wear('dado', { gloves: true });
    D.look('lita', 'you');
    D.look('dado', 'you');
    D.look('you', 'lita');
    D.cam(D.wide(4.95, 0, { w: 3.75, h: 2.15, y: 1.0 }));
  },
  endCue: async (D, say, s, l) => {
    await D.wait(l.who === 'migo' ? 2.0 : 0.9);
    delete D.s.free.saya;
    if (l.who === 'migo') {
      D.look('migo', 'you');
      D.look('you', 'migo');
      D.face('migo', 0.7);
      D.face('you', -0.7);
      await say({ shot: D.two('migo', 'you', { pad: 0.92, h: 1.95, y: 0.94 }), act: 'cheer', mood: 'joy', to: 'you' });
      return;
    }
    await say(toYou(D, l.who, { h: 1.98, y: 1.0, pad: 0.92 }));
  },
};
