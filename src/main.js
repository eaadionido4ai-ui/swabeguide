// SWABE Guide: ang pabalat, ang mga kuwento, ang larong paghihiwalay, ang gabay, pag-save sa device, at ang orasan.
import { Stage } from './stage.js';
import { UI, $, esc, nw, magtali, leaf, mark, portrait, medal, endMedal, pic, chip, REDO } from './ui.js';
import { Audio } from './audio.js';
import { Director, CUT } from './director.js';
import {
  fresh,
  valid,
  clone,
  cleanName,
  textOf,
  choicesOf,
  titleOf,
  order,
  choose,
  pack,
  paraan,
  sorted,
  endingOf,
  bond,
} from './rules.js';
import { match, moment, asideOf } from './own.js';
import { NAMES } from './data.js';
import { LIST, STORIES, byId } from './list.js';
import { BASURA, basura, URI } from './items.js';
import { MODES, play as playLaro, rate } from './laro.js';
import { guide } from './guide.js';
import { sortRound } from './sort.js';
import { U } from './mat.js';
import { GAME, VERSION, TEAM, CHECKS, NOTICE, SOURCES } from './credits.js';
import { titik } from './titik.js';
import { mem, keep, erase } from './save.js';
import { Tour } from './tour.js';
import { T } from './lang.js';
import { startPwa, pwaRows, install } from './pwa.js';

const testing = typeof DEV !== 'undefined' && DEV && window.__manual;
const ui = new UI(),
  audio = new Audio();
let stage,
  D = null,
  at = 0,
  cur = null,
  hist = [],
  playing = false,
  gaming = null,
  idleT = 0,
  last = 0,
  swap = 0;
addEventListener('unhandledrejection', (e) => {
  if (e.reason === CUT) e.preventDefault();
});

// ---- everything remembered stays on this device
const runOf = (id) => {
  const r = mem.runs[id],
    t = byId(id);
  return r && t?.story && valid(r.run, t.story) && r.run.at !== 'END' ? r : null;
};
const okHist = (h, t) => (Array.isArray(h) && h.every((x) => valid(x, t.story)) ? h : []);
// the last finished run of each story stays too, so its chapters can be watched again from the cover
const lastOf = (id) => {
  const l = mem.last[id],
    t = byId(id);
  return l && t?.story && okHist(l.hist, t).length && valid(l.end, t.story) ? l : null;
};
// in the barangay story the player is Kap: the same Ate or Kuya choice picks a woman or a man
const lookOf = (t, h) => (t?.story?.kap ? (h === 'kuya' ? 'kapitan' : 'kapitana') : h);
const here = () => LIST[at],
  goTo = (t) => {
    at = LIST.indexOf(t);
  },
  found = (t) => (mem.ends[t.id] ?? []).filter((k) => t.story.endings[k]);

// ---- the player's age range. Players 9 and under get reading help and a reminder to play with a grown-up.
const AGES = [
  ['u6', '6 pababa'],
  ['7-9', '7 to 9'],
  ['10-12', '10 to 12'],
  ['13-17', '13 to 17'],
  ['adult', 'Adult'],
];
const young = () => mem.age === 'u6' || mem.age === '7-9';
const ageNote = () =>
  [
    mem.age === 'u6'
      ? 'Para sa edad 7 to 12 ang larong ito, kaya maglaro kasama ang isang adult.'
      : 'Dapat may adult na malapit habang naglalaro ka.',
    voice ? 'Mabagal na lilipat ang mga linya at babasahin nang malakas.' : 'Mabagal na lilipat ang mga linya.',
    'Puwede itong baguhin sa Settings.',
  ].join(' ');
// reading help: slow lines and the phone's voice. The player can still change both, and an older age puts back what was there.
function help(on) {
  if (on) {
    mem.help = { pace: ui.set.pace, tts: ui.set.tts };
    ui.set.pace = 'slow';
    if (voice) ui.set.tts = true;
  } else if (mem.help) {
    if (ui.set.pace === 'slow' && mem.help.pace) ui.set.pace = mem.help.pace;
    if (ui.set.tts) ui.set.tts = !!mem.help.tts;
    delete mem.help;
  }
  sets();
}
let then = null;
function grownUp(go) {
  if (!young()) {
    go();
    return;
  }
  then = go;
  ui.sheet(
    'Maglaro kasama ang isang adult',
    `<div class="hi">${portrait('mama', mem.hero, 'happy')}<p>${mem.age === 'u6' ? 'Para sa mga batang 7 to 12 years old ang larong ito. ' : ''}Yayain ang magulang, teacher o ibang adult sa bahay na sabayan ka sa paglalaro. Pag-usapan ninyo ang bawat desisyon.</p></div><button class="btn y big" data-a="withme">May kasama akong adult</button><button class="btn" data-a="later">Magpapasama muna ako</button>`,
  );
}

const paint = () => new Promise((r) => (testing ? setTimeout(r, 0) : requestAnimationFrame(() => setTimeout(r, 0)))),
  bar = (p, ms = 350) => {
    const b = $('load').querySelector('.bar b');
    b.style.transitionDuration = ms + 'ms';
    b.style.transform = `scaleX(${p / 100})`;
  };
// The opening screen spells out SWABE and stays until the player presses it. The letters drop in one by one, faster after the first time.
// The button shows once they have all landed and the game is ready; a press before that does nothing.
const born = performance.now(),
  LANDED = mem.opened ? 1400 : 2950;
if (mem.opened) $('load').classList.add('muli');
const pressed = () =>
  new Promise((done) => {
    let waiting = true;
    const go = (e) => {
        if (e.button) return; // only the main mouse button
        audio.start(); // on the click too: an iPhone may not start sound before it
        if (!waiting) return;
        waiting = false;
        removeEventListener('keydown', key, true);
        audio.sfx('pick');
        done();
      },
      key = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'Enter' && e.key.length > 1)) return;
        e.preventDefault();
        go(e);
      };
    addEventListener('keydown', key, true);
    $('load').addEventListener('pointerup', go); // a long press ends with this and has no click
    $('load').addEventListener('click', go); // a screen reader presses with a click alone
  });
// It fades out. A second tap that was made while it was still up is not meant for the button of the cover that is now under the finger.
// This goes by the time of the touch itself, because a slow phone can handle a touch long after it was made.
function leave() {
  const load = $('load');
  let clear = Infinity;
  const second = (e) => {
    if (e.timeStamp > clear || load.contains(e.target)) return;
    e.stopPropagation();
    e.preventDefault();
  };
  addEventListener('click', second, true);
  load.style.opacity = 0;
  setTimeout(() => {
    load.remove();
    clear = performance.now() + 150;
    setTimeout(() => removeEventListener('click', second, true), 5000);
  }, 420);
}
magtali(document.body);
async function boot() {
  Object.assign(ui.set, mem.set);
  apply();
  await paint();
  bar(25);
  const f = document.fonts;
  if (f)
    await Promise.race([
      Promise.all([
        f.load('400 40px "Bowlby One"'),
        f.load('500 18px "Playpen Sans"'),
        f.load('700 18px "Playpen Sans"'),
      ]).catch(() => {}),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  bar(50);
  await paint();
  try {
    const small = Math.min(screen.width, screen.height) < 360 || (navigator.deviceMemory ?? 8) <= 2;
    stage = new Stage($('stage'), { keep: !!testing, shadow: small ? 768 : 1024, maxPR: small ? 1.5 : 1.75 });
  } catch (e) {
    console.error(e);
    $('load').className = 'mali';
    $('load').querySelector('p').textContent =
      'Hindi gumagana ang 3D sa browser na ito. Subukan ang ibang browser sa cellphone na ito.';
    return;
  }
  stage.calm(ui.calm);
  stage.onStep = (c) =>
    audio.sfx(stage.env.cur.wet > 0.5 && !stage.env.room ? 'splash' : 'step', c.H.hr < 0.21 ? 0.7 : 1);
  bar(75);
  await paint();
  bind();
  at = Math.min(LIST.length - 1, mem.at ?? 0);
  shelf();
  stage.update(0.016);
  try {
    stage.r.compile(stage.scene, stage.camera);
  } catch {
    /* drawn on first use */
  }
  stage.render();
  if (!testing) {
    await paint(); // a fresh frame first, or the bar would jump ahead by the time that the drawing took
    const left = Math.max(150, LANDED - (performance.now() - born));
    bar(100, left);
    await new Promise((r) => setTimeout(r, left));
    $('load').classList.add('ok');
    if (ui.set.snd) audio.songs.early();
    await pressed();
  }
  if (!mem.opened) {
    mem.opened = 1;
    keep();
  }
  await paint();
  if (testing) $('load').remove();
  else leave();
  ui.iris(true);
  if (testing) window.ready = 1;
  else requestAnimationFrame(frame);
  if (!testing || window.__tour) setTimeout(offer, testing ? 0 : 900);
}

// ---- the clock
function frame(t) {
  requestAnimationFrame(frame);
  const raw = Math.min(0.05, (t - last) / 1000 || 0.016),
    ms = t - last;
  last = t;
  if (document.hidden) return;
  tick(raw);
  stage.render();
  if (ms < 200) stage.tune(ms);
}
function tick(raw) {
  ui.update(raw, stage);
  if (tellSaved && !playing && !ui.covered && !tour.on && !$('load')) {
    tellSaved = false;
    ui.slip('Naka-save na ang laro. Puwede na itong laruin kahit walang internet.', $('shelf').querySelector('.tag'));
    ui.slipT = 5;
  }
  if (ui.covered && playing && !(D?.done && innerWidth > innerHeight)) return;
  /* the last picture keeps moving beside the end screen */ stage.cam.safe(...ui.safe());
  stage.update(raw);
  D?.update(raw * (ui.asking ? 1 : stage.ts));
  if (ui.asking || !playing) idle(raw);
}
function idle(dt) {
  idleT += dt;
  if (idleT < 4.2) return;
  idleT = -Math.random() * 2.5;
  const l = stage.cast.filter((c) => c.H && !c.acts.length && !c.busy && !c.lowK.crawl && !c.lowK.duck);
  const c = l[Math.floor(Math.random() * l.length)];
  if (!c) return;
  const both = !c.holdL && !c.holdR;
  c.act(
    ['nod', 'look', both ? 'heart' : 'nod', both ? 'shrug' : 'look', both ? 'think' : 'nod'][
      Math.floor(Math.random() * 5)
    ],
  );
}

// ---- the cover
const LISTI =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M9.5 6H20M9.5 12H20M9.5 18H20"/><path d="M4 6h.5M4 12h.5M4 18h.5" stroke-width="3.6"/></svg>';
const LOCK =
  '<svg width="18" height="20" viewBox="0 0 18 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="2" y="8.5" width="14" height="10" rx="2.5"/><path d="M5.2 8.5V6a3.8 3.8 0 0 1 7.6 0v2.5"/></svg>';
const leaves = (n, w = 22) =>
  `<span class="lvs" role="img" aria-label="${n} sa 3 dahon">${[0, 1, 2].map((i) => leaf(i < n, w)).join('')}</span>`;
function shelf() {
  playing = false;
  gaming = null;
  watching = null;
  $('rep').hidden = true;
  D?.kill();
  ui.cancel();
  cur = null;
  $('top').hidden = $('dock').hidden = true;
  $('shelf').hidden = false;
  const t = here();
  ui.theme(t);
  ui.hero = stage.look = lookOf(t, mem.hero);
  D = new Director(stage, ui, audio, fresh(t.story ?? LIST[0].story, mem.name, mem.hero));
  stage.clear();
  audio.bed();
  audio.setMood('play');
  D.fast = true;
  t.film.cover(D);
  D.fast = false;
  for (let i = 0; i < 14; i++) stage.update(0.033);
  card();
  stage.cam.safe(...ui.safe());
  stage.cam.snap();
}
const full = (t) =>
  t.story ? found(t).length === 4 : t.id === 'laro' ? MODES.every((m) => mem.laro[m.id]?.dahon === 3) : false;
function card() {
  const t = here(),
    st = t.story,
    nav =
      '<nav><button class="lk" id="bHow">Paano maglaro</button><button class="lk" id="bAbout">Tungkol dito</button><button class="lk" id="bSet">Settings</button></nav>',
    tabs = `<div class="tabs" role="tablist" aria-label="Mga bahagi ng laro">${LIST.map((x, i) => `<button class="tab${full(x) ? ' all' : ''}" role="tab" aria-selected="${i === at}" aria-label="${esc(x.name)}" data-at="${i}">${medal(x.icon, x.c)}</button>`).join('')}</div>`;
  let body;
  if (st) {
    const f = found(t),
      E = Object.keys(st.endings),
      r = runOf(t.id),
      n = ctxCover(t)?.hist.length ?? 0;
    body = `<h2>${esc(t.name)}</h2><div class="ln"><span class="haz">${t.tag}</span><span class="ends" role="img" aria-label="${f.length} sa 4 na ending ang nahanap">${E.map((k) => endMedal(st, k, f.includes(k))).join('')}</span></div><p class="sh">${esc(t.short)}</p><div class="two"><button class="btn y" id="bPlay">${r ? 'Ituloy' : 'Maglaro'}</button>${r ? '<button class="btn" id="bOver">Umpisahan ulit</button>' : ''}</div>${n ? `<button class="lk chl" id="bChap">${LISTI}<span>Mga chapter na nalaro mo</span><b class="cnt">${n}</b></button>` : ''}`;
  } else if (t.id === 'laro') {
    const n = MODES.reduce((a, m) => a + (mem.laro[m.id]?.dahon ?? 0), 0);
    body = `<h2>${esc(t.name)}</h2><div class="ln"><span class="haz">${t.tag}</span><span class="ends got">${leaf(n > 0, 24)}<span>${n} sa ${MODES.length * 3}<i> dahon</i></span></span></div><p class="sh">${esc(t.short)}</p><div class="two"><button class="btn y" id="bPlay">Maglaro</button></div>`;
  } else
    body = `<h2>${esc(t.name)}</h2><div class="ln"><span class="haz">${t.tag}</span></div><p class="sh">${esc(t.short)}</p><div class="kinds tk" aria-hidden="true">${['b', 'r', 't', 's'].map(chip).join('')}</div><div class="two"><button class="btn y" id="bPlay">Buksan ang gabay</button></div>`;
  $('card').innerHTML = tabs + body + nav;
  $('bPlay').onclick = () => {
    audio.start();
    if (st) {
      const r = runOf(t.id);
      r ? grownUp(() => start(r.run, r.hist)) : who();
    } else if (t.id === 'laro') modes();
    else guide(ui, 'home');
  };
  const o = $('bOver'),
    c = $('bChap');
  if (o)
    o.onclick = () => {
      audio.start();
      who();
    };
  if (c)
    c.onclick = () => {
      audio.start();
      audio.sfx('page');
      chapters(ctxCover(t));
    };
  $('bHow').onclick = how;
  $('bAbout').onclick = about;
  $('bSet').onclick = settings;
  for (const b of $('card').querySelectorAll('.tab')) b.onclick = () => turn(+b.dataset.at);
}
async function turn(i) {
  i = (i + LIST.length) % LIST.length;
  if (i === at || swap || tour.on) return;
  swap = 1;
  audio.start();
  audio.sfx('whoosh');
  ui.theme(LIST[i]);
  await ui.iris(false);
  at = mem.at = i;
  keep();
  shelf();
  await ui.iris(true);
  swap = 0;
}
function who() {
  const t = here(),
    kap = !!t.story?.kap;
  ui.sheet(
    'Sino ang maglalaro?',
    `<div class="fld"><label for="plName">Pangalan o nickname mo</label><input id="plName" maxlength="14" autocomplete="off" value="${esc(mem.name)}" placeholder="Tala"><small>Dito lang ito sa device na ito.</small></div><div class="fld"><span id="ageL">Ilang taon ka na?</span><div class="ages" role="group" aria-labelledby="ageL">${AGES.map(([v, n]) => `<button type="button" data-a="age" data-age="${v}" aria-pressed="${mem.age === v}">${n}</button>`).join('')}</div><p class="note o anote" id="ageNote" role="status"${young() ? '' : ' hidden'}>${young() ? ageNote() : ''}</p></div><div class="fld"><span>Maglaro bilang</span><div class="heroes">${['ate', 'kuya'].map((h) => `<button type="button" data-a="hero" data-h="${h}" aria-pressed="${mem.hero === h}">${portrait('you', lookOf(t, h))}<span>${kap ? (h === 'ate' ? 'Kapitana' : 'Kapitan') : h === 'ate' ? 'Ate' : 'Kuya'}<br><small>${kap ? 'Kap ng barangay' : h === 'ate' ? 'Ate ni Migo' : 'Kuya ni Migo'}</small></span></button>`).join('')}</div></div><div class="fld"><span>Paano lilipat ang mga linya?</span><div class="seg">${pace()}</div></div><button class="btn y big" data-a="go">Simulan ang kuwento</button><p class="nb">${NOTICE.short}</p>`,
  );
}
const pace = () =>
  [
    ['auto', 'Auto'],
    ['slow', 'Mabagal'],
    ['tap', 'Kapag pinindot'],
  ]
    .map(
      ([v, n]) => `<button type="button" data-a="pace" data-v="${v}" aria-pressed="${ui.set.pace === v}">${n}</button>`,
    )
    .join('');
const songs = () =>
  [
    ['basura', 'Tugtog Basura'],
    ['tara', 'Tara, SWEETizens!'],
    ['none', 'Wala'],
  ]
    .map(
      ([v, n]) => `<button type="button" data-a="song" data-v="${v}" aria-pressed="${ui.set.song === v}">${n}</button>`,
    )
    .join('');

// ---- playing a story
function start(run, h = []) {
  hist = h.map(clone);
  $('shelf').hidden = true;
  $('top').hidden = $('dock').hidden = false;
  ui.close();
  play(clone(run));
}
function save(run) {
  mem.runs[run.story] = run ? { run, hist: hist.slice(-12) } : undefined;
  keep();
}
const fit = async (d, set) => {
  d.fast = true;
  set();
  d.fast = false;
  for (let i = 0; i < 14; i++) stage.update(0.033);
  stage.cam.safe(...ui.safe());
  stage.cam.snap();
};
// w is set when a chapter is watched again: the same choice is made for the player, and nothing is saved
async function play(s, w = null) {
  D?.kill();
  ui.cancel();
  playing = true;
  gaming = null;
  $('bBook').hidden = false;
  if (!w && watching) {
    watching = null;
    $('rep').hidden = true;
  }
  const t = byId(s.story),
    st = t.story,
    film = t.film;
  goTo(t);
  ui.theme(t);
  ui.hero = stage.look = lookOf(t, s.hero);
  const d = (D = new Director(stage, ui, audio, s));
  d.story = st;
  d.t = t;
  ui.voice = speak;
  const s0 = w ? clone(s) : null;
  try {
    if (s.at === 'END') {
      await finish(d, s, st, film);
      return;
    }
    for (;;) {
      const back = clone(s);
      if (!w) {
        cur = back;
        save(back);
      }
      const sc = st.scenes[s.at],
        f = film.scenes[s.at],
        title = titleOf(sc, s);
      d.fast = false;
      d.last = null;
      d.prev = null;
      ui.hush();
      ui.quiet();
      audio.bed();
      ui.drawIris(0);
      ui.k = ui.kT = 0;
      stage.clear();
      await fit(d, () => f.set(d, s));
      ui.stars(s.stars);
      ui.status(typeof sc.status === 'function' ? sc.status(s) : sc.status, sc.time, title);
      stage.cam.safe(...ui.safe());
      stage.cam.snap();
      ui.chapter(title, w ? 'Replay' : sc.time);
      audio.sfx('iris');
      await ui.iris(true);
      await d.wait(f.still ?? 1.0);
      d.ok();
      await d.scene(textOf(sc, s), f.cues);
      ui.hush();
      d.ok();
      let fb,
        way,
        list = null,
        typed = null;
      if (sc.type === 'sort') {
        d.fast = false;
        await f.ready?.(d, s);
        const r = await sortRound(d, ui, audio, {
          ...paraan(sc),
          ...(typeof f.sort === 'function' ? f.sort(d, s) : f.sort),
          auto: !!w,
        });
        d.ok();
        ui.sortShut();
        fb = sorted(s, sc, w ? w.how.first : r.first);
      } else if (w) {
        // the choice that was made the first time, shown for a moment
        d.fast = false;
        f.hold?.(d, s);
        if (!f.hold) d.cam(d.group(d.near(d.A('you')).map((c) => c.id)), 0.5);
        if (sc.type === 'pick') {
          const picks = w.how.picks.filter((id) => sc.items.some((i) => i.id === id)).slice(0, sc.pick);
          ui.showBag(sc, []);
          await d.wait(0.6);
          d.ok();
          const on = [];
          for (const id of picks) {
            on.push(id);
            ui.showBag(sc, on);
            audio.sfx('pick');
            f.toggle?.(d, s, id, true);
            await d.wait(0.45);
            d.ok();
          }
          await d.wait(0.8);
          d.ok();
          ui.shut();
          fb = pack(s, sc, picks);
        } else {
          list = choicesOf(sc, s);
          const i = Math.min(list.length - 1, Math.max(0, w.how.i));
          typed = w.how.typed || null;
          ui.showPick(
            order(sc, s).map((k) => ({ i: k, label: list[k].label })),
            i,
            typed,
          );
          await d.wait(1.8);
          d.ok();
          ui.shut();
          audio.sfx('pop');
          way = f.ways[i] ?? {};
          const c = list[i];
          s.pick = i;
          fb = { ...choose(s, c), c };
          if (typed) s.log.at(-1).own = typed;
        }
      } else
        for (;;) {
          // until something that belongs to the story is chosen
          d.fast = false;
          f.hold?.(d, s);
          if (!f.hold) d.cam(d.group(d.near(d.A('you')).map((c) => c.id)), 0.5);
          idleT = 0;
          typed = null;
          if (sc.type === 'pick') {
            const p = await ui.bag(sc, {
              n: hist.length,
              toggle: (id, on) => {
                audio.sfx(on ? 'pick' : 'tap');
                f.toggle?.(d, s, id, on);
              },
            });
            d.ok();
            fb = pack(s, sc, p.picks);
            break;
          }
          list = choicesOf(sc, s);
          const ways = list.map((c, i) => f.ways[i] ?? {}),
            p = await ui.choose(
              order(sc, s).map((i) => ({ i, label: list[i].label })),
              { n: hist.length },
            );
          d.ok();
          audio.sfx('pop');
          let i = p.i;
          if (p.typed) {
            typed = p.typed;
            i = match(typed, list, ways, f);
            if (i == null) {
              await say(d, f, s, typed, asideOf(typed, f));
              continue;
            }
          }
          way = ways[i];
          const c = list[i];
          s.pick = i;
          fb = { ...choose(s, c), c };
          if (typed) s.log.at(-1).own = typed;
          break;
        }
      ui.hush();
      audio.sfx('pop');
      if (fb.act) {
        await f.packed?.(d, s, fb);
        await d.perform(fb.line, f.after);
      } else {
        const c = fb.c,
          you = typed
            ? { who: 'you', say: typed, raw: true, mood: c.mood }
            : c.say
              ? { who: 'you', say: c.say, mood: c.mood }
              : c.think
                ? { who: 'you', think: c.think, mood: c.mood }
                : null;
        await way.go?.(d, s);
        if (you) await d.perform(you, way.you);
        await d.scene(c.result, way.cues);
        await way.end?.(d, s);
      }
      ui.hush();
      d.ok();
      d.fast = false;
      ui.stars(s.stars, fb.kind === 'good');
      audio.sfx(fb.kind === 'good' ? 'stamp' : 'stampBad');
      (way?.still ?? f.calm)?.(d, s);
      const feel = fb.act ? { [f.pal ?? 'mama']: fb.kind === 'good' ? 1 : 0 } : way.bond;
      const was = clone(s.bond);
      for (const id in feel ?? {}) bond(s, id, feel[id]);
      const up = Object.keys(feel ?? {}).find((id) => (s.bond[id] ?? 1) > (was[id] ?? 1));
      if (up)
        ui.slip(
          `<span class="pf">${portrait(up, s.hero)}</span>${esc(T('Natuwa si {who} sa iyo.', { who: NAMES[up] }))}`,
        );
      if (!w) ui.badge();
      const a = await ui.tip(fb, s, w ? (w.ctx.end ? 'end' : 'story') : null);
      d.ok();
      if (w) {
        w.over = true;
        if (a === 'again') pickAgain(w.ctx, w.k);
        else wback();
        return;
      }
      if (a === 'again') {
        Object.assign(s, clone(back));
        for (const k in s) if (!(k in back)) delete s[k];
        s.mix += 17;
        await ui.iris(false);
        d.ok();
        continue;
      }
      hist.push(back);
      if (hist.length > 12) hist.shift();
      audio.sfx('iris');
      await ui.iris(false);
      d.ok();
      if (fb.next === 'END') {
        await finish(d, s, st, film);
        return;
      }
      s.at = fb.next;
      s.n++;
    }
  } catch (e) {
    if (e !== CUT) {
      console.error(e);
      window.__err = String(e?.stack ?? e);
      if (D === d) {
        ui.sortShut();
        ui.slip('May nagka-error. Uulitin ang scene na ito.');
        setTimeout(() => D === d && (w ? play(clone(s0), w) : cur && play(clone(cur))), 1600);
      }
    }
  }
}
// a typed move that is not one of the story's paths: a small moment, then back to the question
async function say(d, f, s, typed, reply) {
  const near = typeof f.near === 'function' ? f.near(s) : f.near,
    m = moment(typed, f.tone, near);
  if (reply) Object.assign(m, { act: 'think', mood: 'think' });
  if (m.care) {
    ui.sheet(
      'Okay ka lang ba?',
      '<p class="note o">Kung ikaw o ang kakilala mo ay nasasaktan, nalulungkot o nasa panganib, sabihin agad sa adult na pinagkakatiwalaan mo, gaya ng magulang, teacher o kapitbahay.</p><button class="btn y big" data-close>Sige</button>',
    );
    return;
  }
  s.own.push(typed);
  if (s.own.length > 12) s.own.shift();
  d.mood('you', m.mood ?? 'happy');
  if (m.act === 'hug' && near && d.A(near).H) {
    const a = d.A('you'),
      b = d.A(near);
    if (Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 1.1) d.act('you', 'hug', { with: near });
    else d.act('you', 'heart');
  } else if (m.act) d.act('you', m.act);
  if (m.act === 'sing') d.sfx('jingle');
  await d.say(
    { who: 'you', say: typed, raw: true },
    { shot: f.frame?.(d) ?? d.cu('you', { w: 1.05, h: 0.95 }), act: null },
  );
  if (near)
    await d.say({ who: near, say: reply ?? m.say, mood: f.tone ? 'worried' : 'happy' }, f.frame ? { shot: null } : {});
  ui.hush();
  d.ok();
}
async function finish(d, s, st, film) {
  const k = endingOf(s, st),
    E = st.endings[k],
    list = (mem.ends[st.id] ??= []),
    isNew = !list.includes(k);
  if (isNew) list.push(k);
  delete mem.runs[st.id];
  mem.last[st.id] = { hist: hist.slice(-12).map(clone), end: { ...clone(s), at: 'END' } };
  keep();
  cur = null;
  stage.clear();
  audio.bed();
  ui.hush();
  ui.stars(s.stars);
  ui.status(st.endStatus, st.endChip, '');
  await fit(d, () => film.ending(d, s, k));
  audio.sfx(k === 'hero' ? 'star' : 'warm');
  await ui.iris(true);
  await d.wait(0.9);
  await d.perform(E.line, film.endCue);
  ui.hush();
  d.ok();
  endSheet(s, st, k, isNew);
}
const row = (s) =>
  `<div class="srow" role="img" aria-label="${s.stars} sa ${s.scored} dahon">${Array.from({ length: s.scored }, (_, i) => leaf(i < s.stars, 30)).join('')}</div>`;
// the end screen; isNew is null when coming back to it from a chapter watched again
function endSheet(s, st, k, isNew) {
  const E = st.endings[k],
    list = found(byId(st.id)),
    G = s.log.map((l) => `<li>${mark(l.kind)}<div><b>${esc(l.label)}</b>${esc(l.tip)}</div></li>`).join('');
  ui.sheet(
    'Wakas',
    `<div class="fin">${endMedal(st, k, true)}<small>${isNew == null ? 'Ang ending mo' : isNew ? 'May bago kang nahanap na ending' : 'Nahanap mo ulit ang ending na ito'}</small><h2>${esc(E.name)}</h2></div><p>${nw(esc(E.text))}</p>${row(s)}<button class="btn y big" data-a="again">Maglaro ulit</button><div class="two"><button class="btn" data-a="back1">Ulitin ang huling scene</button><button class="btn" data-a="shelf">Bumalik sa simula</button></div><h3>Mga ending na nahanap: ${list.length} sa 4</h3><div class="found">${Object.keys(
      st.endings,
    )
      .map(
        (e) => `<div>${endMedal(st, e, list.includes(e))}${list.includes(e) ? esc(st.endings[e].name) : '???'}</div>`,
      )
      .join(
        '',
      )}</div><h3>Ang mga natutunan mo</h3><ul class="li">${G}</ul><p class="note o"><b class="nh">${NOTICE.head}</b>${NOTICE.short}</p><div class="two"><button class="btn" data-a="nb">Buksan ang notebook</button><button class="btn" data-a="chap">${LISTI}Mga Chapter</button></div><button class="btn" data-a="tolaro">Subukan ang Hiwa-Hiwalay!</button><p class="note">${nw(esc(st.grownups))}</p>`,
    { locked: true },
  );
  D.done = s;
}
function redo() {
  if (watching) {
    const w = watching;
    w.over = false;
    ui.close();
    play(clone(w.ctx.hist[w.k]), w);
    return;
  }
  ui.close();
  if (!cur && !D?.done) return;
  if (ui.sorting && cur) {
    play(clone(cur));
    return;
  }
  const h = hist.pop();
  play(clone(h ?? cur));
}

// ---- chapters: the scenes already played. Only those open up, so nothing can be skipped ahead.
let watching = null,
  chap = null;
function ctxCover(t) {
  if (!t.story) return null;
  const r = runOf(t.id);
  if (r) {
    const h = okHist(r.hist, t);
    return h.length ? { t, hist: h, now: r.run, from: 'cover' } : null;
  }
  const l = lastOf(t.id);
  return l ? { t, hist: l.hist, end: l.end, from: 'cover' } : null;
}
function ctxNow() {
  const t = here();
  if (D?.done) return hist.length ? { t, hist: hist.slice(), end: D.done, from: 'end' } : null;
  if (playing && cur) return hist.length ? { t, hist: hist.slice(), now: cur, from: 'book' } : null;
  return ctxCover(t);
}
const nextOf = (c, k) => c.hist[k + 1] ?? c.now ?? c.end;
function chapters(c) {
  if (!c) return;
  chap = c;
  const st = c.t.story;
  const li = c.hist
    .map((h, k) => {
      const sc = st.scenes[h.at],
        l = nextOf(c, k)?.log?.[h.log.length];
      return `<li><span class="cn">${k + 1}</span><div><b>${esc(titleOf(sc, h))}</b><small>${esc(sc.time)}</small>${l ? `<p class="pk">${mark(l.kind)}<span>${l.own ? esc(T('Itinype mo: “{t}”', { t: l.own })) : esc(l.label)}</span></p>` : ''}</div><div class="two"><button class="btn" data-a="watch" data-k="${k}">Panoorin ulit</button><button class="btn" data-a="pick" data-k="${k}">Pumili ulit</button></div></li>`;
    })
    .join('');
  const sn = c.now && st.scenes[c.now.at],
    now = sn
      ? `<li class="here"><span class="cn">${c.hist.length + 1}</span><div><b>${esc(titleOf(sn, c.now))}</b><small>${esc(sn.time)}</small><p class="pk you">Nandito ka</p>${c.from === 'cover' ? '<button class="btn y" data-a="goon">Ituloy</button>' : ''}</div></li>`
      : '';
  const k = c.end ? endingOf(c.end, st) : null,
    end = k
      ? `<li class="end"><span class="cn">${endMedal(st, k, true)}</span><div><small>Ang ending mo</small><b>${esc(st.endings[k].name)}</b></div></li>`
      : '';
  ui.sheet(
    'Mga Chapter',
    `<p class="chsub">${esc(c.t.name)}. Panoorin ulit ang chapter, o pumili ulit mula rito. Ang mga nalaro mo lang ang nandito.</p><ol class="chs">${li}${now}${end}</ol>${c.end ? '' : `<p class="lock">${LOCK}Magbubukas ang mga susunod na chapter habang naglalaro ka.</p>`}`,
  );
}
function watch(c, k) {
  const h = c.hist[k],
    nx = nextOf(c, k),
    sc = c.t.story.scenes[h.at],
    l = nx?.log?.[h.log.length];
  if (!l) return;
  let how;
  if (sc.type === 'pick') how = { picks: (nx.picks ?? []).slice() };
  else if (sc.type === 'sort') how = { first: nx.sorts?.[h.at] ?? {} };
  else {
    const list = choicesOf(sc, h);
    let i = list.findIndex((x) => x.label === l.label);
    if (i < 0) i = nx.pick ?? 0;
    how = { i, typed: l.own ?? null };
  }
  watching = { ctx: c, k, how, over: false };
  $('shelf').hidden = true;
  $('top').hidden = $('dock').hidden = false;
  $('rep').hidden = false;
  ui.after = null;
  ui.close();
  audio.start();
  play(clone(h), watching);
}
// choosing again starts the story over from that chapter, since later scenes depend on earlier choices. Endings found stay.
function pickAgain(c, k, sure) {
  if (c.now && k < c.hist.length - 1 && !sure) {
    chap = c;
    const sc = c.t.story.scenes[c.hist[k].at],
      ow = !!watching?.over;
    ui.sheet(
      'Pipili ka ulit?',
      `<p class="note">${esc(T('Maglalaro ka mula sa chapter {n}, “{title}.” Magsisimula ulit ang mga kasunod nito. Hindi mawawala ang mga ending na nahanap mo.', { n: k + 1, title: titleOf(sc, c.hist[k]) }).replace(/([!?…])\.”/, '$1”'))}</p><button class="btn y big" data-a="pick2" data-k="${k}">Pumili ulit</button><button class="btn" data-a="${ow ? 'wback' : 'chback'}">${ow ? 'Bumalik sa kuwento ko' : 'Cancel'}</button>`,
      { locked: ow },
    );
    return;
  }
  watching = null;
  $('rep').hidden = true;
  hist = c.hist.slice(0, k).map(clone);
  const h = clone(c.hist[k]);
  $('shelf').hidden = true;
  $('top').hidden = $('dock').hidden = false;
  ui.after = null;
  ui.close();
  audio.start();
  play(h);
}
// after watching a chapter again: back to where the player was
function wback() {
  const w = watching;
  watching = null;
  $('rep').hidden = true;
  ui.after = null;
  ui.close();
  if (!w) return;
  const c = w.ctx;
  if (c.end) toEnd(c);
  else start(c.now, c.hist);
}
async function toEnd(c) {
  D?.kill();
  ui.cancel();
  playing = true;
  cur = null;
  hist = c.hist.map(clone);
  const t = c.t,
    st = t.story,
    s = clone(c.end),
    film = t.film,
    k = endingOf(s, st);
  goTo(t);
  ui.theme(t);
  ui.hero = stage.look = lookOf(t, s.hero);
  const d = (D = new Director(stage, ui, audio, s));
  d.story = st;
  d.t = t;
  ui.voice = speak;
  $('shelf').hidden = true;
  $('top').hidden = $('dock').hidden = false;
  try {
    await ui.iris(false);
    d.ok();
    stage.clear();
    audio.bed();
    ui.hush();
    ui.stars(s.stars);
    ui.status(st.endStatus, st.endChip, '');
    await fit(d, () => film.ending(d, s, k));
    await ui.iris(true);
    d.ok();
    endSheet(s, st, k, null);
  } catch (e) {
    if (e !== CUT) console.error(e);
  }
}

// ---- the mini game: pick a level, play a round, see what to practice
function modes() {
  ui.sheet(
    'Hiwa-Hiwalay!',
    `<p class="chsub">Pumili ng level. Tatlong dahon ang pinakamataas sa bawat isa.</p><ul class="mds">${MODES.map(
      (m) => {
        const b = mem.laro[m.id];
        return `<li><button type="button" data-a="laro" data-m="${m.id}"><span class="mi" style="--k:${m.c}">${m.icon}</span><span class="mt"><b>${esc(m.name)}</b><small>${esc(m.what)}</small>${b ? `<em>High score: ${b.best}${m.secs ? ' na basura' : ' sa ' + b.of}</em>` : ''}</span>${leaves(b?.dahon ?? 0, 20)}</button></li>`;
      },
    ).join('')}</ul>`,
  );
}
async function laro(id) {
  const m = MODES.find((x) => x.id === id);
  D?.kill();
  ui.cancel();
  const t = byId('laro');
  goTo(t);
  playing = true;
  cur = null;
  hist = [];
  gaming = m;
  ui.theme(t);
  ui.after = null;
  ui.close();
  $('shelf').hidden = true;
  $('top').hidden = $('dock').hidden = false;
  $('bBook').hidden = true;
  const s = fresh(LIST[0].story, mem.name, mem.hero);
  stage.look = mem.hero;
  ui.hero = mem.hero;
  const d = (D = new Director(stage, ui, audio, s));
  ui.voice = speak;
  ui.onQuit = () => {
    d.kill();
    ui.cancel();
    ui.drawIris(0);
    ui.k = ui.kT = 0;
    shelf();
    ui.iris(true);
  };
  try {
    ui.drawIris(0);
    ui.k = ui.kT = 0;
    stage.clear();
    ui.stars(0);
    ui.status({ t: m.name, s: m.secs ? `${m.secs} seconds` : `${m.n} basura`, tone: 'ok' }, '', '');
    await fit(d, () => t.film.play(d, m));
    ui.chapter(m.name, m.secs ? `${m.secs} seconds` : `${m.n} basura`);
    audio.sfx('iris');
    await ui.iris(true);
    d.ok();
    const r = await playLaro(d, ui, audio, m);
    d.ok();
    ui.sortShut();
    const g = rate(m, r),
      old = mem.laro[m.id],
      top = !old || g.score > old.best;
    mem.laro[m.id] = { best: Math.max(g.score, old?.best ?? 0), of: g.of, dahon: Math.max(g.dahon, old?.dahon ?? 0) };
    keep();
    audio.sfx(g.dahon === 3 ? 'star' : 'warm');
    await t.film.done(d, g);
    d.ok();
    ui.hush();
    laroEnd(m, r, g, top && !!old);
  } catch (e) {
    if (e !== CUT) {
      console.error(e);
      window.__err = String(e?.stack ?? e);
      if (D === d) {
        ui.sortShut();
        ui.slip('May nagka-error. Uulitin ang laro.');
        setTimeout(() => D === d && laro(id), 1600);
      }
    }
  }
}
function laroEnd(m, r, g, best) {
  const seen = new Set(),
    bad = r.wrong.filter((w) => !seen.has(w.id) && seen.add(w.id)).slice(0, 8);
  ui.sheet(
    m.name,
    `<div class="lres">${leaves(g.dahon, 58)}<h2>${esc(g.head)}</h2><p><b>${g.score}${m.secs ? '' : ' sa ' + g.of}</b> ${m.secs ? 'na basura ang na-segregate nang tama' : 'ang tama sa first try'}${best ? '. <span class="hlt">Bagong record!</span>' : ''}</p>${m.secs && r.best > 2 ? `<p>${r.best} ang pinakamahaba mong streak.</p>` : ''}</div><button class="btn y big" data-a="laro" data-m="${m.id}">Maglaro ulit</button><div class="two"><button class="btn" data-a="modes">Ibang level</button><button class="btn" data-a="shelf">Bumalik sa simula</button></div>${
      bad.length
        ? `<h3>Balikan natin ang mga ito</h3><ul class="gl">${bad
            .map(({ id }) => {
              const b = basura(id);
              return `<li>${pic(id)}<div><b>${esc(b.name)}</b>${chip(b.uri)}<p>${esc(b.why)}</p></div></li>`;
            })
            .join('')}</ul>`
        : '<p class="note o"><b class="nh">Walang mali!</b>Subukan mo naman ito sa totoong basura sa bahay.</p>'
    }<button class="btn" data-a="gabay" data-g="home">Buksan ang Gabay sa Basura</button>`,
    { locked: true },
  );
}

// ---- the app tour, offered once on the first visit and kept under How to play and About
const tour = new Tour({
  face: (m) => portrait('sweet', mem.hero, m),
  say: (t) => speak('sweet', t),
  done: () => {
    ui.hushVoice?.();
    $('bPlay')?.focus({ preventScroll: true });
  },
  pic: (k) => {
    if (k === 'choices') {
      const st = LIST[0].story,
        l = choicesOf(st.scenes[st.start], fresh(st, '', mem.hero));
      return `<div class="tmini" aria-hidden="true"><b>Ano ang gagawin mo?</b>${l
        .slice(0, 2)
        .map((c, i) => `<span class="ch"><i>${'AB'[i]}</i><span>${esc(c.label)}</span></span>`)
        .join('')}<span class="tin">O sarili mong ideya</span></div>`;
    }
    if (k === 'sweet' || k === 'swabe') return titik(k === 'sweet' ? GAME.sweet : GAME.long);
    if (k === 'bins')
      return `<div class="kinds tk" aria-hidden="true">${['b', 'r', 't', 'may', 's'].map(chip).join('')}</div>`;
    return `<div class="ttools" aria-hidden="true"><span><i class="ib">${$('bBook').querySelector('svg').outerHTML}</i>Notebook</span><span><i class="ib">${REDO}</i>Ulitin ang scene</span><span><i class="ib">${LISTI}</i>Mga Chapter</span></div>`;
  },
});
function startTour() {
  if (playing || tour.on) return;
  if (mem.toured !== 1) {
    mem.toured = 1;
    keep();
  }
  audio.start();
  const go = () => tour.start();
  if (at !== 0) {
    at = 0;
    shelf();
  }
  go();
}
function offer() {
  if (mem.toured || playing || ui.covered || tour.on) return;
  mem.toured = 1;
  keep();
  ui.sheet(
    'Bago ka ba rito?',
    `<div class="hi">${portrait('sweet', mem.hero, 'happy')}<p>Hi! Ako si SWEET. Gusto mo bang i-tour kita sa laro? Mabilis lang!</p></div><button class="btn y big" data-a="tour">Sumama kay SWEET</button><button class="btn" data-close>Mamaya na</button>`,
  );
}

// ---- pages
function how() {
  const li = (h, t) => `<li>${mark('good')}<div><b>${h}</b>${t}</div></li>`;
  ui.sheet(
    'Paano maglaro',
    `<ul class="li">${li('Manood', 'Parang pelikula ang mga kuwento. Pindutin ang picture o ang dialogue para bumilis.')}${li('Pumili', 'Piliin ang gagawin mo, o i-type ang sarili mong sagot at pindutin ang Sige.')}${li('Mag-segregate', 'Hilahin ang basura papunta sa tamang lalagyan. Puwede ring pindutin ang lalagyan. Kapag residual, piliin kung may potential pa ito.')}${li('Matuto', 'May paalala si SWEET pagkatapos ng bawat desisyon. May dahon ka sa bawat tamang sagot.')}${li('Tandaan', 'May epekto sa susunod ang mga desisyon mo. Nakasulat ang mga ito sa notebook mo.')}${li('Subukan ulit', 'Ulitin ang scene kahit kailan, o buksan ang Mga Chapter para manood ulit. May 4 na ending ang bawat kuwento.')}</ul><button class="btn y big" data-close>Gets ko na!</button><button class="lk tlk" data-a="tour">Sumama kay SWEET sa maikling tour</button>`,
  );
}
// the small cap beside a credited name shows the person's other affiliations, as in the library
const CAP =
  '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 9.5L12 5l10 4.5L12 14z"/><path d="M6.5 11.8V16c1.6 1.4 3.4 2 5.5 2s3.9-.6 5.5-2v-4.2"/><path d="M22 9.5V15"/></svg>';
const long = () => GAME.long.replace(/\[(.+?)\]/g, '<span class="hlt">$1</span>'),
  plain = () => GAME.long.replace(/[[\]]/g, '');
// the credits are in English, in one block that tells screen readers so
const person = (x, i) => {
  const more = x.more.filter(Boolean),
    id = 'aff' + i;
  return `<li><div><b>${esc(x.name)}${more.length ? `<button class="cap" data-a="aff" aria-expanded="false" aria-controls="${id}" aria-label="Affiliations of ${esc(x.name)}">${CAP}</button>` : ''}</b>${esc(x.role)}${more.length ? `<span class="aff" id="${id}" hidden><b>Affiliations</b>${more.map(esc).join('<br>')}</span>` : ''}</div></li>`;
};
const group = (g) => {
  const people = g.people.filter((x) => x.name);
  if (!people.length) return '';
  const lines = (x) => x.lines.filter(Boolean).map((t) => `<small>${esc(t)}</small>`);
  return `<div class="rvg"><h4>${esc(g.name)}</h4><ul class="rv">${people.map((x) => `<li><b>${esc(x.name)}</b>${lines(x).join('')}</li>`).join('')}</ul></div>`;
};
const credits = () =>
  `<div lang="en" class="en"><h3>Credits</h3><ul class="li">${TEAM.filter((x) => x.name)
    .map(person)
    .join(
      '',
    )}</ul><p class="note o"><b>Disclaimer:</b> The people, school and barangay in the stories are made up. SWEET is named after the DENR’s Solid Waste Enforcers and Educators Team, but she is not an official DENR mascot. The barangay story is based on “Idol Ko Si Kap,” an IEC material of NSWMC and DENR-EMB, but the game itself is not official material.</p><h3>Checks and reviews</h3><p class="ver">Version ${VERSION.n}, ${VERSION.date}</p>${CHECKS.map(group).join('')}<h3>Also used</h3><p>three.js for the 3D pictures, and the Bowlby One and Playpen Sans typefaces. All three are free to share.</p><p>The background music, “Tugtog Basura” and “Tara, SWEETizens!,” was made for this game with AI assistance. It uses free recordings of instruments from VCSL, VSCO 2 Community Edition and GeneralUser GS.</p></div>`;
function about() {
  const p = (t) => `<p>${t}</p>`,
    h = (t) => `<h3>${t}</h3>`;
  ui.sheet(
    'Tungkol dito',
    `<div class="ttl"><p class="sro">${GAME.name}: ${plain()}</p><div aria-hidden="true"><p class="tlg">${GAME.logo[0]}<i>${GAME.logo[1]}</i></p><p class="tnm">${long()}</p></div></div><div class="hi">${portrait('sweet', mem.hero, 'happy')}<p>Itinuturo ng larong ito ang tamang segregation, paghawak at pagtatapon ng basura sa bahay, sa school at sa barangay.</p></div>${h('Abstract')}<p class="note">Kapag nabawasan at na-segregate ang basura, mas nakakatipid ang local government sa paghahakot at pagtatapon. Mas safe din ang mga garbage collector, dahil hindi sila na-e-expose sa nabubulok at hazardous na basura. Dito nagsimula ang ${GAME.name}. May tatlong kuwento ito kung saan ang player ang pumipili ng gagawin, isang segregation game, at isang gabay sa paghawak at pagtatapon ng bawat uri ng basura. Makikita ng player ang epekto ng bawat desisyon sa pamilya, sa klase, sa barangay at sa mga naghahakot ng basura. Sa ikatlong kuwento, siya mismo ang Kap.</p>${p('<b>“Swabe”</b> ang tawag natin sa bagay na maayos at magaan gawin. Ganyan din ang basura kapag naka-segregate na sa umpisa pa lang. <b>SWEETizen</b> naman ang tawag sa lahat ng tumutulong.')}${h('Ang apat na uri')}<div class="kinds">${['b', 'r', 't', 's'].map(chip).join('')}</div>${p('Sinusunod nito ang mga uri ng basura sa Republic Act 9003 at ang mga kulay ng basurahan ng DENR. May dalawang uri ang residual, may potential at walang potential, gaya ng nasa WACS guidelines ng NSWMC. Kung wala kayong colored na basurahan, okay na ang malinaw na label.')}${h(NOTICE.head)}<p class="note o">${NOTICE.full}</p>${credits()}${h('User manual at walkthrough')}${p('Dito ilalagay ang detalyadong user manual at ang maikling walkthrough ng laro. Sa ngayon, puwede munang sumama sa tour ni SWEET.')}<button class="btn" data-a="tour">Sumama kay SWEET</button><details class="dt"><summary><h3>Sources ng mga paalala</h3><i>${SOURCES.length}</i><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></summary><ul class="src">${SOURCES.map(([n, w, u]) => `<li>${u ? `<a href="${u}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>` : `<b>${esc(n)}</b>`}<small>${esc(w)}</small></li>`).join('')}</ul></details>${h('Privacy')}${p('Hindi kailangan ng account, walang AI na sumasagot sa bata, at walang ipinapadala kahit saan. Kapag bukas na ang page na ito, gumagana ito kahit walang internet. Dito lang sa device na ito naka-save ang pangalan, edad, notebook, score at mga ending.')}<button class="btn" data-a="wipe">Burahin ang lahat sa device na ito</button>`,
  );
}
const SW = (id, n, t, on) =>
  `<button class="opt" role="switch" aria-checked="${on}" data-a="${id}"><span>${n}<small>${t}</small></span><span class="sw"></span></button>`;
function settings() {
  const s = ui.set,
    go = playing,
    line = (n, seg) =>
      `<div class="opt" style="display:grid;justify-content:stretch;align-items:stretch;gap:8px;padding:12px 0"><span>${n}</span><div class="seg">${seg}</div></div>`;
  ui.sheet(
    go ? 'Naka-pause' : 'Settings',
    `<div>${SW('snd', 'Sound', 'Mga boses, music at sound effects', s.snd)}${line('Background music', songs())}${voice ? SW('tts', 'Basahin nang malakas ang mga linya', 'Gamit ang boses ng device na ito', s.tts) : '<p class="opt nov">Wala pang boses na Filipino ang device na ito, kaya hindi nito mababasa nang malakas ang mga linya. Puwedeng maghanap ang isang adult sa settings ng device.</p>'}${SW('big', 'Mas malaking text', 'Sa mga dialogue at choices', s.big)}${line('Bilis ng mga linya', pace())}${go ? '' : `<div id="pwa">${pwaRows()}</div>`}</div>${go ? `<button class="btn y big" data-close>Ituloy ang laro</button><div class="two">${gaming ? `<button class="btn" data-a="laro" data-m="${gaming.id}">Umpisahan ulit</button>` : watching ? '<button class="btn" data-a="wback">Bumalik sa kuwento ko</button>' : '<button class="btn" data-a="back1">Ulitin ang huling scene</button>'}<button class="btn" data-a="shelf">Bumalik sa simula</button></div>` : ''}`,
  );
}
// only in the installable version: the two rows at the end of Settings, and a word on the cover once the first copy is saved
let tellSaved = false;
const drawPwa = () => {
  const box = $('pwa');
  if (box) box.innerHTML = pwaRows();
};
startPwa(drawPwa, () => {
  tellSaved = true;
});
function act(a, b) {
  if (a === 'hero') {
    mem.hero = b.dataset.h;
    keep();
    for (const x of $('sheet').querySelectorAll('[data-h]')) x.setAttribute('aria-pressed', x === b);
    audio.sfx('pop');
    return;
  }
  if (a === 'pace' || a === 'song') {
    ui.set[a] = b.dataset.v;
    for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b);
    sets();
    if (a === 'song') {
      // it is heard at once, also when the story is paused or in the middle of a serious scene
      audio.trying = true;
      audio.start();
      audio.pause(false);
    }
    return;
  }
  if (a === 'age') {
    const was = young();
    mem.age = b.dataset.age;
    for (const x of b.parentNode.children) x.setAttribute('aria-pressed', x === b);
    if (young() !== was) help(young());
    keep();
    const n = $('ageNote');
    n.classList.remove('err');
    n.textContent = young() ? ageNote() : '';
    n.hidden = !young();
    const g = $('sheet').querySelector('.seg');
    if (g) g.innerHTML = pace();
    audio.sfx('pop');
    return;
  }
  if (a === 'go') {
    if (!mem.age) {
      const n = $('ageNote');
      n.textContent = 'Pindutin muna kung ilang taon ka na.';
      n.classList.add('err');
      n.hidden = false;
      $('sheet').querySelector('[data-age]').focus();
      n.scrollIntoView?.({ block: 'nearest' });
      audio.sfx('tap');
      return;
    }
    mem.name = cleanName($('plName').value);
    keep();
    const t = here();
    delete mem.runs[t.id];
    audio.start();
    grownUp(() => start(fresh(t.story, mem.name, mem.hero)));
    return;
  }
  if (a === 'withme') {
    const g = then;
    then = null;
    ui.close();
    g?.();
    return;
  }
  if (a === 'later') {
    then = null;
    ui.close();
    return;
  }
  if (a === 'again') {
    ui.close();
    const t = here();
    start(fresh(t.story, mem.name, mem.hero));
    return;
  }
  if (a === 'back1') {
    redo();
    return;
  }
  if (a === 'shelf') {
    ui.after = null;
    ui.close();
    ui.drawIris(0);
    ui.k = ui.kT = 0;
    shelf();
    ui.iris(true);
    return;
  }
  const keepEnd = (f) => {
    const html = $('sheet').innerHTML;
    ui.close();
    f();
    ui.after = () => {
      ui.sheet('Wakas', '', { locked: true });
      $('sheet').innerHTML = html;
    };
  };
  if (a === 'nb') {
    keepEnd(() => ui.book(D.done));
    return;
  }
  if (a === 'chap') {
    const c = ctxNow();
    if (!c) return;
    audio.sfx('page');
    if (c.from === 'end') keepEnd(() => chapters(c));
    else chapters(c);
    return;
  }
  if (a === 'watch') {
    if (chap) watch(chap, +b.dataset.k);
    return;
  }
  if (a === 'pick') {
    if (chap) pickAgain(chap, +b.dataset.k);
    return;
  }
  if (a === 'pick2') {
    if (chap) pickAgain(chap, +b.dataset.k, true);
    return;
  }
  if (a === 'chback') {
    chapters(chap);
    return;
  }
  if (a === 'wback') {
    wback();
    return;
  }
  if (a === 'goon') {
    ui.after = null;
    ui.close();
    const r = chap && runOf(chap.t.id);
    if (r) grownUp(() => start(r.run, r.hist));
    return;
  }
  if (a === 'modes') {
    ui.after = null;
    if (playing) {
      ui.close();
      shelf();
      ui.iris(true);
    }
    modes();
    return;
  }
  if (a === 'laro') {
    audio.start();
    audio.sfx('pop');
    laro(b.dataset.m);
    return;
  }
  if (a === 'tolaro') {
    ui.after = null;
    ui.close();
    ui.drawIris(0);
    ui.k = ui.kT = 0;
    at = mem.at = LIST.findIndex((x) => x.id === 'laro');
    keep();
    shelf();
    ui.iris(true);
    modes();
    return;
  }
  if (a === 'gabay') {
    audio.sfx('page');
    if (playing) {
      ui.after = null;
      ui.close();
      at = mem.at = LIST.findIndex((x) => x.id === 'gabay');
      keep();
      shelf();
      ui.iris(true);
    }
    guide(ui, b.dataset.g, b);
    return;
  }
  if (a === 'install') {
    install(drawPwa);
    return;
  }
  if (a === 'tour') {
    ui.after = null;
    ui.close();
    startTour();
    return;
  }
  if (a === 'aff') {
    const m = document.getElementById(b.getAttribute('aria-controls'));
    m.hidden = !m.hidden;
    b.setAttribute('aria-expanded', String(!m.hidden));
    return;
  }
  if (a === 'wipe') {
    if (b.dataset.sure) {
      erase();
      Object.assign(mem, { name: '', hero: 'ate', age: '', ends: {}, runs: {}, last: {}, laro: {}, at: 0 });
      delete mem.help;
      delete mem.toured;
      delete mem.opened;
      at = 0;
      ui.close();
      shelf();
    } else {
      b.dataset.sure = 1;
      b.textContent = 'Pindutin ulit para burahin ang pangalan, edad, notebook, score at mga ending';
    }
    return;
  }
  if (['snd', 'tts', 'big'].includes(a)) {
    ui.set[a] = !ui.set[a];
    b.setAttribute('aria-checked', ui.set[a]);
    if (a === 'snd' && ui.set.snd) audio.start();
    sets();
  }
}
const sets = () => {
  mem.set = { ...ui.set };
  keep();
  apply();
};
function apply() {
  document.documentElement.classList.toggle('lg', !!ui.set.big);
  audio.set(ui.set.snd);
  audio.songs.choose(ui.set.song);
}

// ---- reading aloud with the device's own voice, when it has a Filipino one
let voice = null;
const SAY = {
  sweet: [1.55, 1.02],
  migo: [1.65, 1.05],
  ate: [1.45, 1.0],
  kuyaYou: [1.3, 1.0],
  tonton: [1.2, 1.02],
  isay: [1.4, 1.0],
  mama: [1.15, 0.97],
  teacher: [1.2, 0.97],
  lola: [0.95, 0.85],
  papa: [0.7, 0.95],
  neighbor: [1.1, 0.97],
  dado: [0.75, 0.98],
  tino: [0.65, 0.88],
  kapitana: [1.15, 0.97],
  kapitan: [0.72, 0.96],
  lita: [1.1, 0.96],
  gusting: [0.68, 0.95],
  tess: [1.25, 0.98],
  n: [1.0, 0.95],
};
function voices() {
  try {
    const l = speechSynthesis.getVoices(),
      re = /^(fil|tl)([-_]|$)/i;
    voice = l.find((v) => re.test(v.lang) && v.localService) ?? l.find((v) => re.test(v.lang)) ?? null;
  } catch {
    voice = null;
  }
}
function speak(id, text) {
  if (!voice || !ui.set.tts || !ui.set.snd) return null;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text),
      p = SAY[id === 'you' ? ({ ate: 'ate', kuya: 'kuyaYou' }[stage.look] ?? stage.look) : id] ?? [1, 1];
    u.voice = voice;
    u.lang = voice.lang;
    u.pitch = p[0];
    u.rate = p[1];
    const r = new Promise((res) => {
      u.onend = u.onerror = () => res();
      setTimeout(res, 2500 + text.length * 120);
    });
    speechSynthesis.speak(u);
    ui.hushVoice = () => {
      try {
        speechSynthesis.cancel();
      } catch {
        /* already quiet */
      }
    };
    return r;
  } catch {
    return null;
  }
}

// ---- controls
function bind() {
  try {
    voices();
    speechSynthesis.addEventListener('voiceschanged', voices);
  } catch {
    /* no speech here */
  }
  ui.onRedo = redo;
  ui.onSheetAct = act;
  ui.onSheet = (on) => {
    if (!on) audio.trying = false;
    if (playing) audio.pause(on && ui.set.snd);
  };
  audio.low = () => tour.on || (!!playing && !gaming); // people are talking, so the song stays behind them
  $('bMenu').onclick = settings;
  $('bBook').onclick = () => {
    audio.sfx('page');
    ui.book(D?.run ?? cur, { chap: !watching && playing && !!cur && hist.length > 0 && !D?.done ? LISTI : '' });
  };
  $('bSkip').onclick = (e) => {
    e.stopPropagation();
    D?.skip();
  };
  const tap = () => {
    audio.start();
    if (playing && !ui.asking) D?.tap();
  };
  $('stage').addEventListener('click', tap);
  $('bal').addEventListener('click', tap);
  let x0 = null;
  $('stage').addEventListener('pointerdown', (e) => {
    x0 = e.clientX;
    audio.start();
  });
  addEventListener('pointerup', (e) => {
    if (x0 != null && !playing && !ui.covered && !tour.on && Math.abs(e.clientX - x0) > 46)
      turn(at + (e.clientX < x0 ? 1 : -1));
    x0 = null;
  });
  addEventListener('pointercancel', () => {
    x0 = null;
  }); // the browser took the touch over, for example to scroll: forget it, so that the next tap is not read as a swipe
  addEventListener('keydown', (e) => {
    if (tour.on) return;
    if (e.key === 'Escape' && !ui.locked) ui.close();
    if (ui.covered || ui.sorting || /INPUT|BUTTON/.test(document.activeElement?.tagName)) return;
    if (!playing) {
      if (e.key === 'ArrowRight') turn(at + 1);
      if (e.key === 'ArrowLeft') turn(at - 1);
      return;
    }
    if (ui.asking) {
      const b = $('panel').querySelectorAll('.ch')[+e.key - 1];
      b?.click();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      D?.tap();
    }
  });
  addEventListener('resize', () => {
    stage.size();
    ui.drawIris(ui.k);
    ui.fit();
  });
  document.addEventListener('visibilitychange', () => audio.pause(document.hidden || (ui.covered && playing)));
  $('stage').addEventListener('webglcontextlost', (e) => e.preventDefault());
  $('stage').addEventListener('webglcontextrestored', () => stage.size());
}
if (typeof DEV !== 'undefined' && DEV)
  window.GAME = {
    BASURA,
    get stage() {
      return stage;
    },
    ui,
    audio,
    mem,
    LIST,
    STORIES,
    URI,
    byId,
    here,
    U,
    get D() {
      return D;
    },
    get cur() {
      return cur;
    },
    get hist() {
      return hist;
    },
    get watching() {
      return watching;
    },
    get gaming() {
      return gaming;
    },
    tick,
    start,
    fresh,
    redo,
    shelf,
    turn,
    play,
    endingOf,
    chapters,
    ctxNow,
    ctxCover,
    watch,
    pickAgain,
    wback,
    tour,
    startTour,
    offer,
    settings,
    how,
    about,
    who,
    modes,
    laro,
    guide: (k, b) => guide(ui, k, b),
    get voice() {
      return voice;
    },
  };
boot();
