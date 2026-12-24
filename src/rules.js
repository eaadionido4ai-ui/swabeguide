// How a story is scored and where it goes next, kept apart from the pictures so it can be checked on its own.
import { basura, URI, SAAN } from './items.js';
export const clone = (o) => JSON.parse(JSON.stringify(o));
export const cleanName = (t) => {
  const n = String(t ?? '')
    .replace(/[^\p{L}\p{M}' .-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 14);
  return n ? n[0].toUpperCase() + n.slice(1) : '';
};
export function fresh(story, name, hero) {
  return {
    v: 1,
    story: story.id,
    name: cleanName(name) || (hero === 'kuya' ? 'Luis' : 'Tala'),
    hero: hero === 'kuya' ? 'kuya' : 'ate',
    at: story.start,
    n: 1,
    stars: 0,
    scored: 0,
    log: [],
    picks: [],
    sorts: {},
    flags: {},
    bond: {},
    met: [],
    own: [],
    mix: Math.floor(Math.random() * 1e6),
  };
}
export const valid = (s, story) =>
  !!(
    s &&
    s.v === 1 &&
    s.story === story.id &&
    (story.scenes[s.at] || s.at === 'END') &&
    Array.isArray(s.log) &&
    s.log.every((l) => l && typeof l.label === 'string') &&
    Array.isArray(s.picks) &&
    s.sorts &&
    typeof s.sorts === 'object' &&
    Array.isArray(s.met) &&
    Array.isArray(s.own) &&
    s.flags &&
    s.bond &&
    typeof s.name === 'string'
  );
export const textOf = (sc, s) => (typeof sc.text === 'function' ? sc.text(s) : sc.text); // keeps the gaps, so that each line keeps its place
export const choicesOf = (sc, s) => (typeof sc.choices === 'function' ? sc.choices(s) : sc.choices);
export const titleOf = (sc, s) => (typeof sc.title === 'function' ? sc.title(s) : sc.title);
// the good choice is not always the first one on the screen
export function order(sc, s) {
  const n = choicesOf(sc, s).length,
    o = Array.from({ length: n }, (_, i) => i);
  let r = (s.mix + s.n * 7919) >>> 0;
  for (let i = n - 1; i > 0; i--) {
    r = (r * 1103515245 + 12345) >>> 0;
    const j = (r >>> 8) % (i + 1);
    [o[i], o[j]] = [o[j], o[i]];
  }
  return o;
}
export function choose(s, c) {
  s.scored++;
  if (c.kind === 'good') s.stars++;
  if (c.flag)
    [].concat(c.flag).forEach((f) => {
      s.flags[f] = true;
    });
  s.log.push({ label: c.label, kind: c.kind, tip: c.tip });
  return { kind: c.kind, head: c.head, tip: c.tip, next: typeof c.next === 'function' ? c.next(s) : c.next };
}
// picking the right things out of a small pile, or the right people for a committee: those bring their own names
export const nameOf = (i) => i.name ?? basura(i.id).name;
export function pack(s, sc, picks) {
  s.picks = picks.slice();
  const it = picks.map((id) => sc.items.find((i) => i.id === id)),
    good = it.every((i) => i.kind === 'good');
  s.scored++;
  if (good) s.stars++;
  s.log.push({
    label: sc.done + ': ' + it.map((i) => (i.name ? i.name : nameOf(i).toLowerCase())).join(', '),
    kind: good ? 'good' : 'bad',
    tip: sc.tip,
  });
  return {
    act: true,
    kind: good ? 'good' : 'bad',
    head: good ? sc.goodHead : sc.badHead,
    line: good ? sc.goodLine : sc.badLine,
    tip: sc.tip,
    next: sc.next,
    rows: it.map((i) => [i.id, i.kind, i.note, i.name]),
  };
}
// how a scene of a story sorts: into the four kinds, or by who takes it from the MRF. Then every thing has its own place (to) and reason (note)
export const paraan = (sc) => {
  if (!sc.saan) return { items: sc.items, bins: ['b', 'r', 't', 's'], sub: true };
  const it = (id) => sc.items.find((i) => i.id === id);
  return {
    items: sc.items.map((i) => i.id),
    bins: Object.keys(sc.saan),
    uri: Object.fromEntries(Object.entries(sc.saan).map(([k, w]) => [k, { ...SAAN[k], ...w }])),
    tama: (id) => it(id).to,
    bakit: (id) => it(id).note,
    line: sc.ask,
  };
};
// a round of sorting. first: { item: the bin it went to first }. Three out of four right on the first try earns the leaf
// 't!' means that it went to the black bin at once, but the second question, on its potential, took more than one try
export function sorted(s, sc, first) {
  const p = paraan(sc),
    ids = p.items,
    to = (id) => p.tama?.(id) ?? basura(id).uri,
    fits = (id) => first[id] === 't!' || p.bins.includes(first[id]);
  /* a round kept by an older version may have had other things in it */ s.sorts[s.at] = clone(first);
  const miss = ids.filter((id) => fits(id) && first[id] !== to(id)),
    n = ids.length - miss.length,
    r = n / ids.length,
    kind = r >= 0.75 ? 'good' : r >= 0.5 ? 'meh' : 'bad';
  s.scored++;
  if (kind === 'good') s.stars++;
  s.log.push({ label: `Tama sa first try: ${n} sa ${ids.length}`, kind, tip: sc.tip });
  return {
    act: true,
    kind,
    head: `${n} sa ${ids.length} ang tama agad!`,
    line: kind === 'good' ? sc.goodLine : kind === 'meh' ? sc.mehLine : sc.badLine,
    tip: sc.tip,
    next: sc.next,
    rows: miss.map((id) => [
      id,
      'bad',
      p.uri
        ? `${p.uri[to(id)].ulo}. ${p.bakit(id)}`
        : first[id] === 't!'
          ? basura(id).why
          : `Sa ${URI[to(id)].name}. ${basura(id).why}`,
    ]),
  };
}
export function endingOf(s, story) {
  if (story.special && s.flags[story.special.flag]) return story.special.ending;
  const r = s.scored ? s.stars / s.scored : 0;
  return r >= 0.85 ? 'hero' : r >= 0.55 ? 'safe' : 'lucky';
}
export const bond = (s, id, n) => {
  s.bond[id] = Math.max(0, Math.min(5, (s.bond[id] ?? 1) + n));
};
