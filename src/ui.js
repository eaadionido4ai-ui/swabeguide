// Lahat ng nakaibabaw sa larawan: usapan, tunog na nakasulat, pagpipilian, paghihiwalay ng basura, paalala, kuwaderno at mga pahina.
import { CUT } from './director.js';
import { portrait, plate, NAMES, MEDAL_ICON } from './data.js';
import { basura, ATLAS, URI, SUB } from './items.js';
import { proySVG, piso, halaga } from './proyekto.js';
import { iconSVG } from './bins.js';
import { T } from './lang.js';
import { nameOf } from './rules.js';
const $ = (id) => document.getElementById(id);
export const nw = (t) => String(t).replace(/YES-O/g, '<span class="nw">YES-O</span>'); // a name that stays on one line
export const esc = (t) =>
  String(t ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
// "i-offer" and "mag-segregate" are never cut after the hyphen: what is shown gets a word joiner there, the words themselves do not. In the wide letters of a heading only short ones
const tali = (t, m = 16) =>
  t.replace(/\p{L}+(?:-\p{L}+)+/gu, (w) =>
    /-to-/i.test(w) || w.length > m ? w.replace(/^(\p{L}{1,4})-/u, '$1-\u2060') : w.replaceAll('-', '-\u2060'),
  );
export function magtali(root) {
  const isa = (n) => {
    if (n.nodeType === 3) {
      const t = tali(n.data, n.parentElement?.closest('#chap,h1,h2,h3') ? 12 : 16);
      if (t !== n.data) n.data = t;
    } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.tagName)) n.childNodes.forEach(isa);
  };
  isa(root);
  new MutationObserver((l) =>
    l.forEach((m) => (m.type === 'childList' ? m.addedNodes.forEach(isa) : isa(m.target))),
  ).observe(root, { childList: true, subtree: true, characterData: true });
}
const INK = '#10322a';
// points are leaves
export const leaf = (on, w = 24) =>
  `<svg width="${w}" height="${w}" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 4C14 2 21.500 7 21 15c-.400 4.500-4.800 6-8.500 5.500C6 19.500 2.500 13 3.500 4z" fill="${on ? '#8bdc5c' : '#e4ebe0'}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M7 8c4.500 3.200 7.500 7.500 9 13.500" fill="none" stroke="${on ? '#2c7a35' : '#b4c2b4'}" stroke-width="1.900" stroke-linecap="round"/></svg>`;
const heart = (on) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C4 15 2 11 2 7.500 2 4.500 4.300 2.500 7 2.500c2 0 3.800 1 5 3 1.200-2 3-3 5-3 2.700 0 5 2 5 5 0 3.500-2 7.500-10 13.500z" fill="${on ? '#e23d28' : '#e4ebe0'}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>`;
export const mark = (k) =>
  `<span class="mk ${k === 'good' || k === 'ok' ? '' : k}"><svg viewBox="0 0 16 16"><path d="${k === 'bad' ? 'M4.500 4.500l7 7M11.500 4.500l-7 7' : k === 'meh' ? 'M4 8h8' : 'M3.500 8.500l3 3 6-7'}"/></svg></span>`;
// the picture of a piece of waste, cut from one sheet of pictures
const COLS = 7,
  ROWS = Math.ceil(ATLAS.length / COLS);
export const pic = (id, cls = '') => {
  const i = ATLAS.indexOf(id);
  return `<i class="wp ${cls}" style="background-position:${((i % COLS) * 100) / (COLS - 1)}% ${(Math.floor(i / COLS) * 100) / (ROWS - 1)}%" aria-hidden="true"></i>`;
};
// a card shows a piece of waste, the face of a person, or a project
export const tile = (i, hero) =>
  i.face
    ? `<i class="wp fc">${portrait(i.face, hero)}</i>`
    : i.halaga
      ? `<i class="wp fc pr">${proySVG(i.id)}</i>`
      : pic(i.id);
// how much of the fund the chosen projects use up
const pondo = (sc, picks) => {
    if (!sc.pondo) return '';
    const n = picks.reduce((a, id) => a + piso(sc.items.find((i) => i.id === id).halaga), 0),
      m = piso(sc.pondo);
    return `<div class="pondo${n > m ? ' lampas' : ''}"><i style="width:${Math.min(100, (n / m) * 100)}%"></i><span>${esc(T(n > m ? '{n}, lampas sa {m}' : '{n} sa pondong {m}', { n: halaga(n), m: sc.pondo }))}</span></div>`;
  },
  presyo = (i) => (i.halaga ? `<em>${esc(i.halaga)}</em>` : '');
export const subchip = (b) => (b.uri === 't' ? ' ' + chip(b.may ? 'may' : 'wala') : '');
export const chip = (k) => {
  const u = URI[k] ?? SUB[k];
  return `<span class="chip" style="--k:${u.c};--k2:${u.c2}">${iconSVG(k)}${u.name}</span>`;
};
const X = () =>
  `<button class="x" data-close aria-label="Isara"><svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="${INK}" stroke-width="3.800" stroke-linecap="round"/></svg></button>`;
export const medal = (icon, col, on = true) =>
  `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="${on ? col : '#c3cfc4'}" stroke="${INK}" stroke-width="6"/>${(on ? MEDAL_ICON[icon] : MEDAL_ICON.unknown).split('COL').join(on ? col : '#c3cfc4')}</svg>`;
const COL = { hero: '#e0a100', safe: '#1f9c5c', lucky: '#d8702a' },
  ICO = { hero: 'star', safe: 'walis', lucky: 'amoy' };
export const endMedal = (story, k, on) => medal(story.endings[k].icon ?? ICO[k], story.endings[k].color ?? COL[k], on);
// how each person feels, from no hearts to four or more
export const FEEL = {
  mama: [
    'Nag-aalala si {who}.',
    'May pag-asa si {who}.',
    'Umaasa si {who} sa iyo.',
    'Proud si {who} sa iyo.',
    'Sobrang proud si {who} sa iyo!',
  ],
  papa: [
    'Nag-aalala si {who}.',
    'Binabantayan ka ni {who}.',
    'Umaasa si {who} sa iyo.',
    'Proud si {who} sa iyo.',
    'Sobrang proud si {who} sa iyo!',
  ],
  lola: [
    'Nag-aalala si {who}.',
    'Natutuwa si {who} sa iyo.',
    'Ramdam ni {who} ang pag-aalaga mo.',
    'May tiwala si {who} sa iyo.',
    'Buo ang tiwala ni {who} sa iyo.',
  ],
  migo: [
    'Naguguluhan si {who}.',
    'Sunod nang sunod si {who} sa iyo.',
    'Gusto kang tulungan ni {who}.',
    'Ginagaya ka ni {who}.',
    'Ikaw ang idol ni {who}.',
  ],
  isay: [
    'Nag-aalala si {who}.',
    'Kaklase mo si {who}.',
    'Gusto ni {who} ang paraan mo ng pag-iisip.',
    'May tiwala si {who} sa iyo.',
    'Masaya si {who} na magkaklase kayo.',
  ],
  tonton: [
    'May problema rin si {who}.',
    'Kaibigan mo si {who}.',
    'Nakikinig si {who} sa iyo.',
    'May tiwala si {who} sa iyo.',
    'Gusto ni {who} na maging katulad mo.',
  ],
  teacher: [
    'Nag-aalala si {who}.',
    'Binabantayan ka ni {who}.',
    'Umaasa si {who} sa iyo.',
    'Proud si {who} sa iyo.',
    'Sobrang proud si {who} sa iyo!',
  ],
  neighbor: [
    'Nag-iisip pa si {who}.',
    'Kapitbahay mo si {who}.',
    'Nakikinig na si {who} sa iyo.',
    'Nagpapasalamat si {who} sa iyo.',
    'Ikinukuwento ka ni {who} sa iba.',
  ],
  sweet: [
    'Naniniwala pa rin si {who} sa iyo.',
    'Kaibigan mo si {who}.',
    'Natutuwa si {who} sa iyo.',
    'Bilib si {who} sa iyo.',
    'Isa ka nang SWEETizen para kay {who}!',
  ],
  dado: [
    'Nag-iingat si {who}.',
    'Kilala ka na ni {who}.',
    'Nagpapasalamat si {who} sa iyo.',
    'Gumaan ang trabaho ni {who} dahil sa iyo.',
    'Ikinukuwento ka ni {who} sa buong barangay.',
  ],
  tino: [
    'Nag-iingat si {who}.',
    'Kilala ka na ni {who}.',
    'Nagpapasalamat si {who} sa iyo.',
    'Gumaan ang trabaho ni {who} dahil sa iyo.',
    'Proud si {who} sa iyo.',
  ],
  kap: [
    'Nag-aalala si {who}.',
    'Umaasa si {who} sa iyo.',
    'Nakikinig si {who} sa iyo.',
    'May tiwala si {who} sa iyo.',
    'Idol ka ni {who}!',
  ], // everyone in the barangay, when the player is Kap
};
// while a page is open, the keyboard and screen readers stay inside it
const behind = (inert) => {
  for (const id of ['top', 'dock', 'shelf', 'sort']) $(id).inert = inert;
};
const REDO =
  '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h8a4.500 4.500 0 0 1 0 9H8M4 8l4-4M4 8l4 4"/></svg>';
export class UI {
  constructor() {
    this.set = { snd: true, song: 'basura', pace: 'auto', big: false, tts: false };
    this.pend = null;
    this.k = this.kT = 0;
    this.kr = null;
    this.slipT = 0;
    this.chapT = 0;
    this.unread = 0;
    this.who = null;
    this.hero = 'ate';
    this.kind = 'bahay';
    this.sorting = false;
    this.ir = document.querySelector('#iris path');
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.drawIris(0);
    $('panel').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = $('own'),
        t = f?.value.trim();
      if (!t) {
        f?.focus();
        return;
      }
      f.blur();
      this.pick({ typed: t });
    });
    $('panel').addEventListener('click', (e) => {
      const b = e.target.closest('[data-i],[data-it],[data-do]');
      if (!b || b.disabled) return;
      if (b.dataset.i != null) this.pick({ i: +b.dataset.i });
      else if (b.dataset.it) this.toggle(b.dataset.it);
      else if (b.dataset.do === 'done') this.pick({ picks: this.picks.slice() });
      else if (b.dataset.do === 'redo') this.onRedo?.();
      else this.pick(b.dataset.do);
    });
    $('sort').addEventListener('click', (e) => {
      const b = e.target.closest('[data-bin],[data-act],[data-s]');
      if (!b || b.disabled) return;
      if (b.dataset.bin) this.onBin?.(b.dataset.bin);
      else if (b.dataset.act) this.give({ act: b.dataset.act });
      else if (b.dataset.s === 'next') this.give({ next: true });
      else if (b.dataset.s === 'redo') this.onRedo?.();
      else if (b.dataset.s === 'quit') this.onQuit?.();
    });
    $('sheet').addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) {
        this.close();
        return;
      }
      const b = e.target.closest('[data-a]');
      if (b) this.onSheetAct?.(b.dataset.a, b);
    });
    $('oSheet').addEventListener('click', (e) => {
      if (e.target === $('oSheet') && !this.locked) this.close();
    });
    const vv = window.visualViewport;
    vv?.addEventListener('resize', () => {
      const k = Math.max(0, innerHeight - vv.height - vv.offsetTop);
      document.documentElement.style.setProperty('--kb', (k > 80 ? k : 0) + 'px');
    });
  }
  theme(th) {
    this.kind = th.id;
    const s = document.documentElement.style;
    s.setProperty('--acc', th.c);
    s.setProperty('--acc2', th.c2);
  }
  // --- top bar
  status(st, time, title) {
    this.st = [st, time, title];
    $('now').innerHTML = st
      ? `<span class="lamp ${st.tone ?? 'info'}"></span><div><b>${nw(tali(esc(st.t)))}</b>${st.s ? `<small>${esc(st.s)}</small>` : ''}</div>`
      : '';
    $('now').hidden = !st;
    this.time = time;
    this.fit();
    requestAnimationFrame(() => this.fit());
  }
  // the small second line steps aside when the phone is too narrow for it
  fit() {
    // the label on top: a long word first takes the place of the lamp, then gets smaller
    const n = $('now'),
      b = n.querySelector('b');
    n.classList.remove('tight', 'hapit');
    if (n.offsetHeight > 54) n.classList.add('tight');
    if (!b || n.hidden) return;
    b.style.fontSize = '';
    const r = document.createRange();
    r.selectNodeContents(b);
    const over = () => r.getBoundingClientRect().right > n.getBoundingClientRect().right - 6;
    if (over()) n.classList.add('hapit');
    let s = parseFloat(getComputedStyle(b).fontSize);
    while (over() && s > 9) {
      s -= 0.5;
      b.style.setProperty('font-size', s + 'px', 'important');
    }
  }
  stars(n, pop) {
    const e = $('stars');
    e.innerHTML = leaf(true, 25) + `<span>${n}</span>`;
    e.setAttribute('aria-label', T('{n} dahon', { n }));
    if (pop) {
      e.classList.remove('pop');
      void e.offsetWidth;
      e.classList.add('pop');
    }
  }
  chapter(title, time) {
    const c = $('chap');
    c.firstElementChild.textContent = title;
    c.lastElementChild.textContent = time;
    c.classList.add('on');
    this.chapT = 2.5;
  }
  // --- balloons and lettering
  readTime(t) {
    const p = this.set.pace;
    return p === 'tap' ? 1e6 : (1.15 + t.length * 0.066) * (p === 'slow' ? 1.6 : 1);
  }
  balloon(o) {
    const b = $('bal');
    b.className = 'bal ' + o.kind + '-k';
    $('nm').textContent = o.name ?? '';
    $('nm').hidden = !o.name;
    $('nm').style.setProperty('--pc', o.who ? plate(o.who, this.hero) : '#ffe27a');
    $('txt').innerHTML = nw(esc(o.text));
    $('say').classList.remove('off');
    this.of = o.of ?? null;
    b.querySelector('.tail').style.visibility = this.of ? 'visible' : 'hidden';
  }
  hush() {
    $('say').classList.add('off');
    this.of = null;
  }
  quiet() {
    $('sfx').replaceChildren();
  }
  burst(text, o = {}) {
    const b = document.createElement('b');
    const long = text.length > 8;
    b.textContent = text;
    if (long) b.className = 'two';
    b.style.setProperty('--a', (o.a ?? (Math.random() < 0.5 ? -7 : 6)) + 'deg');
    if (o.c) b.style.setProperty('--c', o.c);
    if (o.x) b.style.left = o.x * 100 + '%';
    if (o.y) b.style.top = o.y * 100 + '%';
    if (o.s) b.style.fontSize = o.s;
    $('sfx').append(b);
    setTimeout(() => b.remove(), this.calm ? 1500 : 1300);
  }
  buzz(ms) {
    if (this.set.snd && !this.calm)
      try {
        navigator.vibrate?.(Math.min(90, ms));
      } catch {
        /* not allowed here */
      }
  }
  slip(html, under) {
    // under: on the cover, the thing that the notice sits below, so that the logo does not hide it
    const s = $('slip');
    s.innerHTML = html;
    s.classList.toggle('cv', !!under);
    s.style.top = under ? `${under.getBoundingClientRect().bottom + 12}px` : '';
    s.classList.add('on');
    this.slipT = 2.6;
  }
  badge() {
    this.unread++;
    $('nBook').textContent = Math.min(9, this.unread);
    $('nBook').hidden = false;
  }
  // --- the panel
  ask(make) {
    this.make = make;
    $('panel').innerHTML = make();
    $('dock').classList.add('ask');
    document.documentElement.classList.add('asking');
    $('bSkip').hidden = true;
    $('panel').scrollTop = 0;
    this.k1 = performance.now();
    return this.wait();
  }
  wait() {
    return new Promise((res, rej) => {
      this.pend = { res, rej };
    });
  }
  pick(v) {
    const p = this.pend;
    if (!p || performance.now() - this.k1 < 280) return;
    this.pend = null;
    this.shut();
    p.res(v);
  }
  give(v) {
    const p = this.pend;
    if (!p) return;
    this.pend = null;
    p.res(v);
  } // an answer that leaves the picture as it is
  shut() {
    $('dock').classList.remove('ask');
    document.documentElement.classList.remove('asking');
    $('bSkip').hidden = false;
    this.bagSc = null;
    if (document.activeElement && $('panel').contains(document.activeElement)) document.activeElement.blur();
  }
  cancel() {
    const p = this.pend;
    this.pend = null;
    this.shut();
    this.sortShut();
    this.hush();
    p?.rej(CUT);
  }
  get asking() {
    return !!this.pend || this.sorting;
  }
  foot(n) {
    return `<div class="foot"><button type="button" class="lk" data-do="redo">${REDO}${n ? 'Ulitin ang huling scene' : 'Ulitin ang scene na ito'}</button><span>${esc(this.time ?? '')}</span></div>`;
  }
  choose(list, o) {
    return this.ask(
      () =>
        `<h3>Ano ang gagawin mo?</h3>${list.map((c, k) => `<button type="button" class="ch" data-i="${c.i}"><i>${'ABC'[k]}</i><span>${esc(c.label)}</span></button>`).join('')}<div class="own"><input id="own" type="text" maxlength="120" enterkeyhint="go" aria-label="I-type ang gagawin mo" placeholder="O sarili mong ideya"><button class="btn y">Sige</button></div>${this.foot(o.n)}`,
    );
  }
  bag(sc, o) {
    this.picks = [];
    this.bagSc = sc;
    this.onToggle = o.toggle;
    const p = this.ask(() => '');
    this.bagN = o.n;
    this.drawBag();
    return p;
  }
  drawBag() {
    const sc = this.bagSc,
      n = this.picks.length,
      m = sc.pick;
    $('panel').innerHTML =
      `<h3><span>${esc(sc.ask)}</span><small>${n} sa ${m}</small></h3>${pondo(sc, this.picks)}<div class="grid${sc.pondo ? ' plan' : ''}">${sc.items.map((i) => `<button type="button" class="it" data-it="${i.id}" aria-pressed="${this.picks.includes(i.id)}">${tile(i, this.hero)}<span>${esc(nameOf(i))}</span>${presyo(i)}</button>`).join('')}</div><button type="button" class="btn y big" data-do="done" ${n === m ? '' : 'disabled'}>${esc(sc.done)}</button>${this.foot(this.bagN)}`;
  }
  toggle(id) {
    const i = this.picks.indexOf(id);
    if (i >= 0) {
      this.picks.splice(i, 1);
      this.onToggle?.(id, false);
    } else if (this.picks.length < this.bagSc.pick) {
      this.picks.push(id);
      this.onToggle?.(id, true);
    } else {
      this.slip(T('{m} lang ang pipiliin. Pindutin ang isa para alisin.', { m: this.bagSc.pick }));
      return;
    }
    this.drawBag();
    $('panel').querySelector(`[data-it="${id}"]`)?.focus({ preventScroll: true });
  }
  // wv is set when a chapter is watched again: 'story' or 'end' says where the player goes back to
  tip(f, s, wv) {
    const w = { good: ['SWABE!', 'good'], bad: ['NAKU!', 'bad'], meh: ['TEKA...', 'meh'] }[f.kind],
      rows = (l) =>
        `<ul class="packed">${l.map(([id, k, t, name]) => `<li>${mark(k)}<span><strong>${esc(name ?? basura(id).name)}.</strong> ${esc(t)}</span></li>`).join('')}</ul><hr>`;
    return this.ask(
      () =>
        `<div class="tip ${w[1]}"><header><span class="stamp">${w[0]}</span><h3>${esc(f.head)}${f.kind === 'good' ? `<br><span class="plus">${leaf(true, 18)}1 dahon</span>` : ''}</h3></header><div class="why">${f.rows?.length ? rows(f.rows) : ''}<b>Paalala ni SWEET</b>${esc(f.tip)}</div></div><div class="two"><button type="button" class="btn" data-do="again">${wv ? 'Pumili ulit' : f.kind === 'good' ? 'Tingnan ang iba' : 'Subukan ang iba'}</button><button type="button" class="btn y" data-do="next">${wv ? (wv === 'end' ? 'Bumalik sa ending ko' : 'Bumalik sa kuwento ko') : f.next === 'END' ? 'Ang ending ko' : 'Ituloy'}</button></div>`,
    );
  }
  // a chapter watched again: the choice made the first time is shown for a moment, and nothing can be tapped
  shown(make) {
    this.make = make;
    $('panel').innerHTML = make();
    $('dock').classList.add('ask');
    document.documentElement.classList.add('asking');
    $('bSkip').hidden = true;
    $('panel').scrollTop = 0;
  }
  showPick(list, i, typed) {
    this.shown(
      () =>
        `<h3>Ang pinili mo<small>Replay</small></h3>${list.map((c, k) => `<button type="button" class="ch${c.i === i && !typed ? ' on' : ''}" disabled aria-pressed="${c.i === i && !typed}"><i>${'ABC'[k]}</i><span>${esc(c.label)}</span></button>`).join('')}${typed ? `<div class="own on"><input type="text" readonly tabindex="-1" value="${esc(typed)}" aria-label="Ang itinype mo"><button type="button" class="btn y" disabled>Sige</button></div>` : ''}`,
    );
  }
  showBag(sc, picks) {
    const n = picks.length,
      m = sc.pick;
    this.shown(
      () =>
        `<h3><span>Ang mga pinili mo</span><small>${n} sa ${m}</small></h3>${pondo(sc, picks)}<div class="grid${sc.pondo ? ' plan' : ''}">${sc.items.map((i) => `<button type="button" class="it" disabled aria-pressed="${picks.includes(i.id)}">${tile(i, this.hero)}<span>${esc(nameOf(i))}</span>${presyo(i)}</button>`).join('')}</div>`,
    );
  }
  // --- sorting: a card with the name of the thing, and one button under each bin
  sortOpen(bins, o = {}) {
    const U = o.uri ?? URI;
    this.sorting = true;
    $('chap').classList.remove('on');
    this.chapT = 0;
    $('sort').hidden = false;
    $('sort').classList.toggle('game', !!o.game);
    $('dock').hidden = true;
    $('sn').className = 'sn';
    $('sb').classList.add('wait');
    $('sb').innerHTML = bins
      .map(
        (k, i) =>
          `<button type="button" class="sbn" data-bin="${k}" style="--k:${U[k].c};--k2:${U[k].c2}"><span class="si">${iconSVG(k)}</span><span class="sl">${esc(U[k].name)}</span><kbd>${i + 1}</kbd></button>`,
      )
      .join('');
    $('sf').innerHTML = o.game
      ? `<button type="button" class="lk" data-s="quit">Tumigil</button><span>${esc(o.hint)}</span>`
      : `<button type="button" class="lk" data-s="redo">${REDO}Umpisahan ulit</button><span>${esc(o.hint)}</span>`;
    document.documentElement.classList.add('sorting');
  }
  sortShut() {
    if (!this.sorting) return;
    this.sorting = false;
    $('sort').hidden = true;
    $('dock').hidden = false;
    $('sa').hidden = true;
    $('sb').hidden = false;
    document.documentElement.classList.remove('sorting');
    $('stage').style.cursor = '';
  }
  sortItem(o) {
    $('sn').className = 'sn';
    $('sn').innerHTML =
      `<header><small>${esc(o.count)}</small>${o.dots ? `<span class="dots" aria-hidden="true">${o.dots.map((d) => `<i class="${d}"></i>`).join('')}</span>` : ''}</header><b>${esc(o.name)}</b><p>${esc(o.line)}</p>`;
    $('sLive').textContent = `${o.name}. ${o.line}`;
  }
  sortSay(kind, head, text, next) {
    $('sn').className = 'sn ' + kind;
    const h = $('sn').querySelector('header')?.outerHTML ?? '';
    $('sn').innerHTML =
      `${h}<b>${kind === 'ok' ? mark('good') : kind === 'ask' ? '' : mark('bad')}${esc(head)}</b><p>${esc(text)}</p>${next ? '<button type="button" class="btn y sgo" data-s="next">Susunod</button>' : ''}`;
    $('sLive').textContent = `${head} ${text}`;
  }
  sortActs(list, head = 'Ano muna ang gagawin?', cls = '') {
    $('sa').hidden = !list;
    $('sb').hidden = !!list;
    $('sa').className = 'sa ' + cls;
    if (list)
      $('sa').innerHTML =
        `<p>${esc(head)}</p>${list.map((a) => `<button type="button" class="ch" data-act="${a.id}"${a.c ? ` style="--k:${a.c}"` : ''}><i>${a.icon}</i><span>${esc(a.name)}</span></button>`).join('')}`;
  }
  sortPlace(l, w) {
    const b = $('sb'),
      r = b.getBoundingClientRect();
    b.classList.remove('wait');
    const n = b.children.length,
      side = innerWidth > innerHeight && innerHeight <= 560,
      need = side ? 132 : Math.min(140, (r.width - 14) / n - 5),
      wide = w - 5 < need,
      q = wide ? need : Math.min(w - 5, 168),
      mid = l.reduce((a, x) => a + x, 0) / n;
    /* under each bin, or side by side when the bins are too close together */ [...b.children].forEach((e, i) => {
      e.style.width = q + 'px';
      e.style.left =
        (wide
          ? Math.max(r.left + 7 + ((q + 5) * n) / 2 - 2.5, Math.min(r.right - 7 - ((q + 5) * n) / 2 + 2.5, mid)) +
            (i - (n - 1) / 2) * (q + 5)
          : l[i]) -
        r.left -
        q / 2 +
        'px';
    });
  }
  sortHint(k, cls, on = true) {
    for (const e of $('sb').children) if (e.dataset.bin === k || k == null) e.classList.toggle(cls, on);
  }
  safe() {
    // how much of the picture the controls cover: top, bottom, right side
    const h = innerHeight,
      side = innerWidth > innerHeight && h <= 560,
      shelf = !$('shelf').hidden;
    if (this.sorting) {
      const t = side ? 0.05 : ($('sn').offsetTop + 124) / h; // the card may grow over the picture, but the bins stay where they are
      return [Math.min(0.42, t), Math.min(0.5, ($('sbar').offsetHeight + 2) / h)];
    }
    if (side) {
      if (this.covered) return [0.06, 0.06, 0.52];
      if (shelf) return [0.04, 0.05, 0.5];
      if (this.pend) return [0.16, 0.05, 0.5];
      return [0.15, 0.27, 0];
    }
    if (shelf)
      return [
        Math.min(0.3, (document.querySelector('.mast').offsetHeight + 6) / h),
        Math.min(0.6, ($('card').offsetHeight + 24) / h),
      ];
    const t = $('top').hidden ? 0.03 : ($('top').getBoundingClientRect().bottom + 6) / h;
    return this.pend
      ? [
          t,
          Math.min(
            0.64,
            ($('panel').offsetHeight + ($('say').classList.contains('off') ? 8 : $('say').offsetHeight)) / h,
          ),
        ]
      : [t, 0.185];
  }
  // --- pages
  sheet(title, html, o = {}) {
    if (!this.covered) this.back = document.activeElement;
    this.locked = !!o.locked;
    $('sheet').className = 'sheet ' + (o.cls ?? '');
    $('sheet').innerHTML =
      `<header>${o.back ? `<button class="x bk" data-a="gabay" data-g="back" aria-label="Bumalik"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="${INK}" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"><path d="M14.500 5L7 12l7.500 7"/></svg></button>` : ''}<h2>${title}</h2>${o.locked ? '' : X()}</header>` +
      html;
    $('sheet').setAttribute('aria-label', title.replace(/<[^>]+>/g, ''));
    $('oSheet').classList.add('on');
    $('sheet').scrollTop = 0;
    behind(true);
    if (!o.keepFocus) $('sheet').focus({ preventScroll: true });
    this.onSheet?.(true);
  }
  close() {
    if (!$('oSheet').classList.contains('on')) return;
    $('oSheet').classList.remove('on');
    this.locked = false;
    behind(false);
    this.back?.focus?.({ preventScroll: true });
    this.onSheet?.(false);
    const f = this.after;
    this.after = null;
    f?.();
  }
  get covered() {
    return $('oSheet').classList.contains('on');
  }
  book(s, o = {}) {
    const kap = s.story === 'barangay',
      ppl = s.met.filter((id) => (kap ? NAMES[id] : FEEL[id]));
    this.unread = 0;
    $('nBook').hidden = true;
    this.sheet(
      esc(T('Notebook ni {name}', { name: s.name })),
      (s.log.length + ppl.length
        ? ''
        : '<p class="note">Wala pa. Isusulat dito ang mga taong tinulungan mo at mga desisyon mo.</p>') +
        (ppl.length
          ? `<h3>Mga tao</h3><ul class="li">${ppl
              .map((id) => {
                const n = s.bond[id] ?? 1;
                return `<li><span class="pf">${portrait(id, s.hero, n ? 'happy' : 'worried')}</span><div><b>${esc(NAMES[id])}</b><div class="hearts" role="img" aria-label="${n} sa 5 puso">${[1, 2, 3, 4, 5].map((i) => heart(i <= n)).join('')}</div>${esc(T(FEEL[kap ? 'kap' : id][Math.min(4, n)], { who: NAMES[id] }))}</div></li>`;
              })
              .join('')}</ul>`
          : '') +
        (s.log.length
          ? `<h3>Ang mga desisyon mo</h3><ul class="li">${s.log.map((l) => `<li>${mark(l.kind)}<div>${l.own ? `<b>${esc(T('Itinype mo: “{t}”', { t: l.own }))}</b>` : ''}${esc(l.label)}</div></li>`).join('')}</ul>`
          : '') +
        (o.chap ? `<button class="btn" data-a="chap">${o.chap}Mga Chapter</button>` : ''),
    );
  }
  // --- curtain: each part of the game closes it in its own shape
  iris(open) {
    if (this.calm) {
      this.k = this.kT = open ? 1 : 0;
      this.drawIris(this.k);
      return Promise.resolve();
    }
    this.kr?.();
    this.kr = null;
    this.kT = open ? 1 : 0;
    if (this.k === this.kT) {
      this.drawIris(this.k);
      return Promise.resolve();
    }
    return new Promise((r) => {
      this.kr = r;
    });
  }
  drawIris(k) {
    const w = innerWidth,
      h = innerHeight,
      svg = this.ir.parentNode;
    if (k >= 1) {
      svg.style.display = 'none';
      return;
    }
    svg.style.display = '';
    const e = k * k * (3 - 2 * k),
      R = Math.hypot(w, h) * 0.74 * e,
      cx = w / 2,
      cy = h * 0.42,
      N = 96,
      id = this.kind,
      tw = (1 - e) * 3.4;
    let d = `M-9-9H${w + 9}V${h + 9}H-9Z`;
    if (e > 0.001) {
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2,
          z = Math.abs((((i / N) * 9) % 1) - 0.5) * 2;
        const m =
          id === 'bahay'
            ? 1 + 0.1 * Math.sin(6 * a + tw * 1.6) + 0.04 * Math.sin(12 * a)
            : id === 'paaralan'
              ? 1 + 0.05 * Math.cos(4 * a + 0.8)
              : id === 'barangay'
                ? 1 + 0.075 * Math.cos(8 * a + tw)
                : id === 'laro'
                  ? 0.9 + 0.2 * z
                  : 1 + 0.13 * Math.abs(Math.sin(4 * a + tw));
        const r = R * m * 1.12;
        d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1);
      }
      d += 'Z';
    }
    this.ir.setAttribute('d', d);
  }
  update(dt, stage) {
    if (this.k !== this.kT) {
      const s = dt / (this.kT ? 0.8 : 0.55);
      this.k = this.kT ? Math.min(1, this.k + s) : Math.max(0, this.k - s);
      this.drawIris(this.k);
      if (this.k === this.kT) {
        const r = this.kr;
        this.kr = null;
        r?.();
      }
    }
    if (this.slipT > 0 && (this.slipT -= dt) <= 0) $('slip').classList.remove('on');
    if (this.chapT > 0 && (this.chapT -= dt) <= 0) $('chap').classList.remove('on');
    for (const m of stage?.W?.sulat ?? []) m.visible = !(this.chapT > 0);
    if (this.of && stage) {
      const p = stage.head(this.of),
        b = $('bal').getBoundingClientRect();
      if (b.width) {
        const x = Math.max(42, Math.min(b.width - 42, p[0] * innerWidth - b.left));
        $('bal').style.setProperty('--tx', x.toFixed(0) + 'px');
      }
    }
  }
}
export { $, portrait, REDO };
