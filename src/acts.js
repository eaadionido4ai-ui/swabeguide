// Bits of staging that more than one story uses.
export const run = 2.5,
  brisk = 1.5,
  S = Math.sin,
  C = Math.cos,
  PI = Math.PI;
export const KINDS = ['b', 'r', 't', 's'];
// the four pails or bins in a row. paint: 0 plain, 1 painted and labeled
export const hanay = (D, x, z, gap = 0.47, style = 'balde', paint = 1) =>
  KINDS.map((k, i) => {
    const p = D.put(style + '_' + k, x + (i - 1.5) * gap, 0, z, 0);
    p.userData.paint?.(paint);
    p.userData.openT = 0;
    return p;
  });
export const drive = (D, id, x, sec, o = {}) => {
  const p = D.s.thing(id),
    a = p.position.x,
    b = D.X + x;
  return D.each(sec, (u) => {
    const e = o.out ? u * u : 1 - (1 - u) * (1 - u);
    p.position.x = a + (b - a) * e;
    p.position.y = (o.y ?? 0) + 0.012 * S(u * 40) * (1 - u);
  });
};
// the last line of a story is said to the player's own character, so both are in the picture
export const toYou = (D, who, o = {}) => {
  const a = D.A(who),
    y = D.A('you'),
    lo = Math.min(a.pos.x, y.pos.x) - 0.01,
    hi = Math.max(a.pos.x, y.pos.x) + 0.01;
  D.look('you', who);
  return {
    act: 'talkB',
    to: 'you',
    shot: D.group(
      D.s.cast.filter((c) => c.H && c.root.visible && c.pos.x >= lo && c.pos.x <= hi),
      { pad: 0.8, h: 1.75, y: 0.9, ...o },
    ),
  };
};
// a cut to another place inside one line: the caption stays on the screen
export const cut = (D, ...a) => {
  const q = D.ui.quiet;
  D.ui.quiet = () => {};
  D.jump(...a);
  D.ui.quiet = q;
  D.s.leaves.kT = D.s.leaves.k = 0;
};
// everyone in l takes on a mood
export const mood = (D, m, ...l) => {
  for (const c of l) D.mood(c, m);
};
// a hand that sweeps with a broom
export const walis = (D, who, sec = 3) => {
  D.give('walis', who, { hand: 'R', y: 0.7, z: 0.34, x: -0.1 });
  const c = D.A(who),
    h = c.holdR;
  if (h) {
    const x0 = h.x;
    D.s.free.walis = () => {
      h.x = x0 + 0.13 * S(D.s.t * 6.2);
    };
  }
  return D.wait(sec).then(() => {
    delete D.s.free.walis;
  });
};
