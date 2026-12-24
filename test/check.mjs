// Checks the stories, the acting cues and the typed moves without opening the game: node t/check.mjs
import bahay from '../stories/story-bahay.js';
import paaralan from '../stories/story-paaralan.js';
import barangay from '../stories/story-barangay.js';
import fBahay from '../src/film-bahay.js';
import fPaaralan from '../src/film-paaralan.js';
import fBarangay from '../src/film-barangay.js';
import { match } from '../src/own.js';
import fs from 'node:fs';
let bad = 0;
const no = (...a) => {
    bad++;
    console.log('MALI:', ...a);
  },
  S = (st, fl = {}) => ({
    hero: 'ate',
    name: 'Tala',
    flags: fl,
    log: [],
    stars: 0,
    scored: 0,
    sorts: {},
    picks: [],
    bond: {},
  });
const src = fs.readFileSync('src/items.js', 'utf8'),
  ids = new Set([...src.matchAll(/^\s*row\(\s*'([a-z]+)',\s*'([brts])'/gm)].map((m) => m[1]));
console.log('mga basura:', ids.size);
const long = [],
  say = (l) => (typeof l === 'string' ? l : (l.say ?? l.think ?? l.sfx));
for (const [st, f] of [
  [bahay, fBahay],
  [paaralan, fPaaralan],
  [barangay, fBarangay],
]) {
  const flags = [
    {},
    { bubog: true, iwan: true, kanal: true, lalagyan: true, balot: true, palusot: true, karatula: true },
  ];
  let lines = 0;
  for (const at in st.scenes) {
    const sc = st.scenes[at],
      F = f.scenes[at];
    if (!F) {
      no(st.id, at, 'walang pag-arte');
      continue;
    }
    for (const fl of flags) {
      const s = S(st, fl),
        t = typeof sc.text === 'function' ? sc.text(s) : sc.text;
      if (F.cues.length !== t.length) no(at, 'linya', t.length, 'cue', F.cues.length);
      t.forEach((l) => {
        lines++;
        if (say(l).length > 112) long.push([at, say(l).length, say(l)]);
      });
      if (sc.choices) {
        const ch = typeof sc.choices === 'function' ? sc.choices(s) : sc.choices;
        if (ch.length !== F.ways.length) no(at, 'choices', ch.length, 'ways', F.ways.length);
        ch.forEach((c, i) => {
          const w = F.ways[i];
          if (!w) return;
          if ((w.cues ?? []).length !== c.result.length) no(at, i, 'resulta', c.result.length, 'cue', w.cues?.length);
          if (!w.like) no(at, i, 'walang like');
          if (!c.tip || !c.head || !c.next) no(at, i, 'kulang');
          if (c.next !== 'END' && !st.scenes[c.next]) no(at, i, 'next', c.next);
          c.result.forEach((l) => {
            lines++;
            if (say(l).length > 112) long.push([at, say(l).length, say(l)]);
          });
          if (c.label.length > 78) long.push([at, 'label', c.label.length, c.label]);
        });
        if (ch.filter((c) => c.kind === 'good').length !== 1) no(at, 'isang mabuting pagpili lang dapat');
      }
      if (sc.items) {
        for (const i of sc.items)
          if (i.name ? (!i.face && !i.halaga) || !i.note : !ids.has(i.id ?? i) || (i.to && (!sc.saan[i.to] || !i.note)))
            no(at, 'walang item', i.id ?? i);
        if (!f.scenes[at].after) no(at, 'walang after');
      }
    }
  }
  for (const k in st.endings) if (!st.endings[k].line || !st.endings[k].icon) no('wakas', k);
  console.log(st.id, 'mga linya:', lines / 2);
}
for (const l of long) console.log('mahaba:', ...l);
// no dashes that read as machine-written, in anything a player can see
for (const p of [
  'stories/story-bahay.js',
  'stories/story-paaralan.js',
  'stories/story-barangay.js',
  ...fs.readdirSync('src').map((x) => 'src/' + x),
]) {
  const t = fs.readFileSync(p, 'utf8');
  [...t.matchAll(/[\u2013\u2014]/g)].forEach((m) =>
    no('gitling sa', p, t.slice(Math.max(0, m.index - 30), m.index + 30)),
  );
}
// typed moves: [story, scene, what a child types, which choice it should mean (null: none, so the story asks again)]
const T = JSON.parse(fs.readFileSync(new URL('./typed.json', import.meta.url), 'utf8'));
let ok = 0;
for (const [id, at, typed, want] of T) {
  const [st, f] = { b: [bahay, fBahay], p: [paaralan, fPaaralan], k: [barangay, fBarangay] }[id],
    sc = st.scenes[at],
    ch = typeof sc.choices === 'function' ? sc.choices(S(st)) : sc.choices,
    got = match(typed, ch, f.scenes[at].ways, f.scenes[at]);
  if (got === want) ok++;
  else no('type', at, JSON.stringify(typed), 'gusto', want, 'nakuha', got);
}
console.log('typed:', ok, 'sa', T.length);
// the words of a choice, copied out, always mean that choice
for (const [st, f] of [
  [bahay, fBahay],
  [paaralan, fPaaralan],
  [barangay, fBarangay],
])
  for (const at in st.scenes) {
    const sc = st.scenes[at],
      ch = typeof sc.choices === 'function' ? sc.choices(S(st)) : sc.choices;
    ch?.forEach((c, i) => {
      for (const t of [c.label, c.say]) {
        const got = t ? match(t, ch, f.scenes[at].ways, f.scenes[at]) : i;
        if (got !== i) no('kinopya', st.id, at, JSON.stringify(t), 'gusto', i, 'nakuha', got);
      }
    });
  }
console.log(bad ? `${bad} ang dapat ayusin` : 'Ayos lahat');
process.exit(bad ? 1 : 0);
