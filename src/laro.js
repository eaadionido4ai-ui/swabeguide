// Hiwa-Hiwalay! Four levels of the sorting game. SWEET hosts every one.
import { BASURA, basura } from './items.js';
import { sortRound, shuffle } from './sort.js';
import { iconSVG } from './bins.js';
import { T } from './lang.js';
const I = (d) =>
  `<svg viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="4.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const MODES = [
  {
    id: 'madali',
    name: 'Easy',
    what: 'Tatlong lalagyan: nabubulok, recyclable at special waste',
    c: '#2fa84f',
    bins: ['b', 'r', 's'],
    n: 10,
    icon: iconSVG('b'),
  },
  {
    id: 'katamtaman',
    name: 'Medium',
    what: 'Apat na lalagyan. May potential pa ba ang residual?',
    c: '#2d7ee0',
    bins: ['b', 'r', 't', 's'],
    n: 12,
    sub: true,
    icon: iconSVG('r'),
  },
  {
    id: 'hawak',
    name: 'Tamang Hawak',
    what: 'Ano muna ang gagawin bago itapon?',
    c: '#c98412',
    bins: ['b', 'r', 't', 's'],
    n: 8,
    care: true,
    icon: I(
      '<path d="M15 25V12a3 3 0 0 1 6 0v10V9a3 3 0 0 1 6 0v13V12a3 3 0 0 1 6 0v17c0 8-4 13-11 13-6 0-9-3-11-8l-4-9c-1.300-3 2.500-5 4.500-2.500z"/>',
    ),
  },
  {
    id: 'segundo',
    name: '60 Seconds',
    what: 'Ilan ang kaya mo bago maubos ang oras?',
    c: '#e23d28',
    bins: ['b', 'r', 't', 's'],
    secs: 60,
    icon: I('<circle cx="24" cy="27" r="15"/><path d="M24 18v9l6 4M20 5h8M24 5v6"/>'),
  },
];
// things that beginners meet first, and the ones that fool people
const EASY = {
    b: ['saging', 'gulay', 'itlog', 'dahon', 'tinik', 'mangga', 'mais', 'damo'],
    r: ['bote', 'dyaryo', 'karton', 'lata', 'garapon', 'soda', 'papel'],
    s: ['baterya', 'bumbilya', 'pintura', 'spray', 'cellphone', 'gulong', 'charger'],
  },
  TRICKY = ['basopapel', 'tetra', 'tsitsirya', 'sachet'];
const some = (l, n) => shuffle(l).slice(0, n),
  kind = (k, f = () => true) => BASURA.filter((x) => x.uri === k && f(x)).map((x) => x.id);
// no three of the same kind in a row
const mix = (l) => {
  for (let i = 0; i < 40; i++) {
    const a = shuffle(l);
    if (!a.some((id, k) => k > 1 && basura(id).uri === basura(a[k - 1]).uri && basura(id).uri === basura(a[k - 2]).uri))
      return a;
  }
  return shuffle(l);
};
export function items(m) {
  if (m.id === 'madali') return mix([...some(EASY.b, 4), ...some(EASY.r, 3), ...some(EASY.s, 3)]);
  if (m.id === 'katamtaman') {
    const t = some(TRICKY, 2);
    return mix([
      ...some(kind('b'), 3),
      ...some(kind('r'), 3),
      ...t,
      ...some(
        kind('t', (x) => !x.may),
        2,
      ),
      ...some(kind('s'), 2),
    ]);
  } // two that still have potential, two that do not
  if (m.id === 'hawak') {
    const g = (...l) =>
      some(
        BASURA.filter((x) => l.includes(x.gawa)).map((x) => x.id),
        1,
      );
    return mix([
      ...g('kompost'),
      ...g('patulo'),
      ...some(
        BASURA.filter((x) => x.gawa === 'banlaw').map((x) => x.id),
        1,
      ),
      ...g('tupi'),
      ...g('ipon'),
      ...g('itali'),
      ...some(kind('s'), 2),
    ]);
  }
  return null;
}
let score = 0;
const INTRO = {
  madali: 'Hilahin ang basura sa tamang lalagyan. Kaya mo ’yan!',
  katamtaman: 'Apat na ang lalagyan. Kapag residual, tingnan kung may potential pa!',
  hawak: 'Piliin muna kung ano ang dapat gawin. Pagkatapos, ihulog sa lalagyan.',
  segundo: 'Dapat mabilis ang mata at kamay! Ready ka na ba?',
};
export async function play(D, ui, audio, m) {
  await D.say({ who: 'sweet', say: INTRO[m.id], mood: 'happy' }, { shot: null, act: 'talkB' });
  ui.hush();
  D.ok();
  score = 0;
  let bag = [];
  const mood = (x, g) => {
      const a = D.A('sweet');
      D.mood('sweet', x);
      if (!a.acts.length) a.act(g);
    },
    cheer = ['yay', 'hop', 'clap', 'nod'];
  return sortRound(D, ui, audio, {
    game: true,
    bins: m.bins,
    items: items(m) ?? [],
    style: 'bin',
    at: [0, 0.35],
    care: m.care,
    secs: m.secs,
    sub: m.sub,
    ease: 0.8,
    next: () => {
      if (!bag.length) bag = mix(BASURA.map((x) => x.id));
      return bag.pop();
    }, // no repeats until everything has been seen
    clock: (s) =>
      ui.status(
        {
          t: `0:${String(s).padStart(2, '0')}`.replace('0:60', '1:00'),
          s: 'natitirang oras',
          tone: s <= 10 ? 'alarm' : 'ok',
        },
        '',
        '',
      ),
    show1: () => D.look('sweet', D.V(0, 1.7, 0.8)),
    react: (k) => {
      if (k === 'ok') {
        score++;
        ui.stars(score, true);
        mood('joy', cheer[score % 4]);
        if (m.secs && score % 5 === 0)
          ui.burst(T('{n} NA!', { n: score }), { c: '#2fa84f', x: 0.4, y: 0.5, s: 'clamp(34px, 11vw, 64px)' });
      } else if (k === 'no') mood('worried', 'shake');
      else mood('happy', 'nod');
    },
    adult: async () => {
      const c = D.A('dado');
      if (!c.root.visible) {
        D.on({ dado: [-2.6, -0.35, 1.0] });
        D.wear('dado', { gloves: true });
        D.to('dado', -0.8, -0.42, { v: 2.6, face: 0.2 });
        await D.wait(0.7);
      } else D.act('dado', 'nod');
      D.mood('dado', 'happy');
      D.look('dado', D.V(0, 1.6, 0.8));
    },
  });
}
// how many leaves a round earns
export function rate(m, r) {
  if (m.secs) {
    const n = r.right,
      dahon = n >= 18 ? 3 : n >= 11 ? 2 : n >= 5 ? 1 : 0;
    return {
      score: n,
      of: n,
      dahon,
      head: ['Warm-up pa lang ’yan!', 'Ayos ang simula!', 'Ang bilis ng mata mo!', 'Champion SWEETizen!'][dahon],
    };
  }
  const of = m.care ? r.total : m.n,
    p = r.right / of,
    dahon = p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.4 ? 1 : 0;
  return {
    score: r.right,
    of,
    dahon,
    head: ['Practice pa tayo!', 'Magandang simula!', 'Ang galing!', 'Certified SWEETizen!'][dahon],
  };
}
