// The child's own move, in Tagalog, English or both. It is read on the device, with no internet: words are matched to one
// of the story's own paths, so every reminder still comes from the script. Anything else becomes a small moment, and the
// story asks again.
const tidy = (t) =>
  String(t)
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[^\p{L}\p{N}' ]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const STOP = new Set(
  "the a an and or to of in on at is are be it its it's i i'll we us me my our you your he she him her with for from so that this then will can could want go going let's lets let just up out some one do don't not no just ok okay please po ako ko ang ng sa na si mga kay ni para lang yung nang kung ito iyon yun yan iyan natin namin atin akin tayo kami kayo sila siya niya nila kaniya kanya kanila sina nina kina muna pero kasi dahil habang kapag pag may din rin daw raw pala naman sana baka gusto kailangan puwede pwede dapat pong ka mo ba pa ay at kang nating naming kong tayong akong agad".split(
    ' ',
  ),
);
const stem = (w) => w.replace(/'s$/, '').replace(/(ing|ed|es|s)$/, (m, _, i) => (i > 2 ? '' : m));
const words = (t) =>
  tidy(t)
    .split(' ')
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map(stem);
const NOT =
  /\b(don't|dont|do not|doesn't|not|no|never|won't|wont|can't|cant|refuse|huwag|wag|hindi|ayaw|ayoko|stop(?! to\b)|without|leave|forget|ignore|avoid|(?:stay |keep |get |go |move |step )?(?:far )?(?:away|far) from|(?:(?:la)?l(?:um)?a|[mp]ala|(?:in)?ila)yo(?: \w+){0,3}? sa|(?:la)?layuan|iwas\w*|umiwas|iwan\w*)\b/;
const NEG = /\b(?:huwag|wag|hindi|ayaw|ayoko|don't|dont|not|never|without|no need to)(?: (?!zz\b)[^ ]+){0,3} $/; // said just before a word, it turns the word around
const RISK =
  /(?<!\b(?:not|isn't|no) )\b(dangerous|danger|unsafe|risky|delikado|mapanganib|bad idea|too deep|malalim|dirty|marumi|germs)\b/;
// Filipino words take prefixes and infixes (takbo, tumakbo, tatakbo), so they may start anywhere in a word. English ones start a word.
const TL = new Set(
  'tulong handa laro labas mamaya uwi bahay loob saranggola sandali bitaw iwan takbo hila kunin akyat laruan halaman buhat pasok ligpit hagdan bubong ilaw kandila posporo sindi kwarto layo gitna silip tingin bintana hintay antay pinto sabihin sumbong tawag tulak kahoy patpat aso marumi langoy tubig sige gamot talon taas lipat nood sama tara lakad dito bilis guhit yakap balik kuryente paa totoo tago lihim wala kahon mabigat turo ilalim mesa yuko dapa ulo pila tahimik sunod gamit lilim pader init silong tanong hanap puntahan puno mainit delikado saksak kasya gapang baba kama hawak salat kamay buksan bumbero sunog lapit panood takot sarili sulok patay hinga iyakin tigil papasok kapatid tanggal talun tsinelas yapak kabit pasuk sama daan lusong ikot habol habul lutas alis takas tawid hugas sund nahimik sara bunot bunut paalam kinig silong lundag kapit hiwalay bukod tapon balot walis pulot pulut dampot damput hayaan haluin siksik gawa kulay pintura label dala bayong supot sabi alok kompost sara hawak banlaw hugas yupi halo bili paso tanim abot kalat sipa pagsabi espesyal kahon salamin bubog basag dyaryo ulam gulay plastik pasalamat ayos ipon tabi pasama guro lusong kanal bota rake linis bote usok siga abo hukay patuyo tuyo ubos buhos samahan espada tusok bato'.split(
    ' ',
  ),
);
const alt = (a) =>
  a[0] === '\\'
    ? a
    : a === 'tulong'
      ? 't(?:um|in)?ul[ou]ng'
      : TL.has(a)
        ? /^[aeiou]/.test(a)
          ? a
          : a[0] + '(?:um|in)?' + a.slice(1)
        : '\\b(?:(?:[mnp]ag|i|ma|na|i?pa)(?:\\w{2})?)?' + a + (/^(no|go|lot|hot|fit|off|it)$/.test(a) ? '\\b' : '');
const read = (re) => re && new RegExp(re.source.split('|').map(alt).join('|'), 'gi');

// A choice copied out, or nearly, always means that choice, whatever the rules below would make of its words.
const bits = (t) => new Set(tidy(t).replace(/'/g, '').split(' ')),
  same = (a, b) => {
    let n = 0;
    for (const w of a) if (b.has(w)) n++;
    return n / (a.size + b.size - n);
  };
const copied = (typed, choices) => {
  const a = bits(typed),
    no = NOT.test(tidy(typed));
  if (a.size < 3) return null;
  const z = choices.map((c) =>
      Math.max(
        0,
        ...[c.label, c.say, ...(c.also ?? [])]
          .filter((l) => l && NOT.test(tidy(l)) === no)
          .map((l) => same(a, bits(l))),
      ),
    ),
    top = Math.max(...z);
  return top >= 0.7 && z.filter((x) => x > top - 0.25).length === 1 ? z.indexOf(top) : null;
};
// which of the choices does it mean? null if none. ways: { like, sure }, scene: { aside }
export function match(typed, choices, ways, scene = {}) {
  const twin = copied(typed, choices);
  if (twin != null) return twin;
  const t = tidy(String(typed).replace(/[,;.!]+/g, ' zz ')),
    like = ways.map((w) => read(w.like)),
    hits = (i, x) => new Set(x.match(like[i] ?? /(?!)/g) ?? []).size;
  if (asideOf(typed, scene)) return null;
  const good = choices.findIndex((c) => c.kind === 'good'),
    no = t.search(NOT),
    sure = ways.findIndex((w) => {
      const m = w.sure?.exec(t);
      return m && !NEG.test(t.slice(0, m.index));
    });
  if (sure >= 0) return sure;
  const count = (x) =>
    choices.map((c, i) => {
      const L = new Set(words(c.label + ' ' + (c.say ?? '') + ' ' + (c.also ?? []).join(' ')));
      let n = 3 * hits(i, x);
      for (const w of new Set(words(x))) if (L.has(w)) n += 1;
      return n;
    });
  if (no >= 0) {
    // "don't go outside", "away from the window": what follows counts for the other path, up to a comma or a "but"
    const b = t.slice(no).replace(NOT, ' '),
      cut = b.search(
        /huwag|wag|hindi|yo\b|yuan|iwas/.test(t.match(NOT)[0])
          ? /\b(zz|but|and|then|just|instead|kundi|at|pero|tapos|saka|dito|doon)\b/
          : /\b(zz|but|and|then|just|instead|kundi)\b/,
      ),
      deny = cut >= 0 ? b.slice(0, cut) : b,
      rest = t.slice(0, no) + ' ' + (cut >= 0 ? b.slice(cut) : ''),
      d = choices.map((_, i) => hits(i, deny)),
      r = choices.map((_, i) => hits(i, rest));
    if (choices.length === 2) {
      const v = [d[1] + r[0], d[0] + r[1]];
      if (v[0] + v[1] > 0) return v[0] !== v[1] ? (v[0] > v[1] ? 0 : 1) : d[0] !== d[1] ? (d[0] > d[1] ? 1 : 0) : null;
    } else if (d.some((x) => x > 0)) {
      const n = count(rest),
        m = Math.max(...n);
      return m < 2 || n.filter((x) => x === m).length > 1 ? null : n.indexOf(m);
    }
  }
  const n = count(t),
    best = Math.max(...n);
  if (RISK.test(t) && good >= 0 && (best > 0 || /\b(it|that|this|too|very)\b/.test(t))) return good;
  return best < 2 || n.filter((x) => x === best).length > 1 ? null : n.indexOf(best);
}
export const asideOf = (typed, scene) => scene.aside?.find(([re]) => re.test(tidy(typed)))?.[1] ?? null; // a fair idea that is neither path gets its own answer
// small moments: [words, what the body does, mood, what the nearest person says]
const FUN = [
  [
    /\b(kill|suicide|hurt myself|die|mamatay|magpakamatay|(?:saktan|patayin) (?:ko )?(?:na )?(?:ang )?(?:aking )?sarili|ayoko na(?:ng)? mabuhay)\b/,
    null,
    'sad',
    null,
    'care',
  ],
  [
    /\b(danc\w*|\w*sayaw\w*|sumayaw|budots|tiktok)\b/,
    'dance',
    'joy',
    ['Ha ha! Ang galing mong sumayaw!', 'Ang galing! Napangiti mo ang lahat.'],
  ],
  [
    /\b(sing\w*|song|\w*kanta\w*|kumanta|\w*awit|karaoke)\b/,
    'sing',
    'joy',
    ['Ang gandang kanta! Nakaka-good vibes.', 'Ha ha! Ang galing mong kumanta.'],
  ],
  [
    /\b(hug\w*|\w*yakap\w*|yumakap|cuddle)\b/,
    'hug',
    'tender',
    ['Naku, kailangan ko ’yan.', 'Gumaan ang pakiramdam ko sa yakap mo.'],
  ],
  [/\b(laugh\w*|joke\w*|funny|\w*tawa\w*|tumawa|\w*biro|tickle)\b/, 'laugh', 'joy', ['Ha ha! Nakakatawa ka talaga.']],
  [
    /\b(scared|afraid|cry\w*|\w*takot\w*|\w*iyak\w*|nervous|worried|kaba|kabado|kinakabahan|nag aalala)\b/,
    'heart',
    'worried',
    ['Normal lang ang mag-alala. Magkakasama tayo.', 'Ganyan din ako minsan. Nandito lang kami.'],
  ],
  [
    /\b(pray\w*|\w*dasal\w*|manalangin|god|lord|diyos|panginoon)\b/,
    'heart',
    'tender',
    ['Ang bait ng naisip mo. Ingatan natin ang isa’t isa.'],
  ],
  [
    /\b(eat|food|hungry|snack\w*|\w*gutom|\w*kain\w*|kumain|merienda|meryenda|rice|milo)\b/,
    'think',
    'happy',
    ['Ha ha, lagi kang gutom! Mamaya na ang pagkain, promise.'],
  ],
  [
    /\b(sleep\w*|nap|\w*tulog\w*|tired|pagod|\w*antok)\b/,
    'wobble',
    'sleepy',
    ['Inaantok ka na? Samahan mo muna kami nang kaunti pa.'],
  ],
  [
    /\b(pee|poop|toilet|bathroom|cr|\w*wiwi|\w*ihi|\w*tae|banyo)\b/,
    'wobble',
    'worried',
    ['Ha ha, bilis! Tapos bumalik ka agad.'],
  ],
  [
    /\b(fly|lumipad|lilipad|magic\w*|mahika|superpower\w*|superhero|laser|dragon|teleport|invisible|darna|robot|portal|time travel)\b/,
    'cheer',
    'joy',
    ['Ha ha! Sana nga puwede. Ano talaga ang magagawa natin?', 'Nag-iisip muna ang hero. Ano talaga ang gagawin mo?'],
  ],
  [
    /\b(punch|kick|fight|shoot|gun|stab|\w*suntok|suntukin|sumuntok|sipain|away|hit him|hit her|sapak\w*)\b/,
    'shake',
    'worried',
    ['Bawal manakit. Nagtutulungan tayo.'],
  ],
  [
    /\b(thank\w*|salamat|sorry|pasensya|patawad|love you|mahal)\b/,
    'bow',
    'tender',
    ['Ang bait mo naman.', 'Naku, salamat.'],
  ],
  [
    /\b(jump|hop|talon|tumalon|run around|takbo|tumakbo)\b/,
    'hop',
    'joy',
    ['Ang taas ng energy mo! Magtira ka para mamaya.'],
  ],
  [
    /\b(nothing|wala|idk|i don't know|(?:di|hindi) ko alam|ewan|bahala)\b/,
    'shrug',
    'think',
    ['Okay lang ’yan. Mag-isip ka muna.'],
  ],
  [
    /(\?|^(why|what|how|when|where|who|bakit|ano|paano|saan|sino|kailan)\b)/,
    'think',
    'think',
    ['Good question! Ano sa tingin mo ang pinakamabuting gawin?'],
  ],
];
const ELSE = [
  'Hmm. Ano kaya ang mabuti para sa lahat at sa environment?',
  'Mag-isip tayo. Ano ang tamang gawin sa basura?',
  'Naiintindihan kita. Pero ano ang gagawin natin ngayon?',
];
// when something is broken or burning, nobody laughs or dances
const NUDGE = {
  migo: ['{sib}, ano ang gagawin natin?', 'Ano na ang gagawin natin, {sib}?'],
  tonton: ['Huwag muna! Ano ang gagawin natin?', 'Dali! Ano ang pinaka-safe na gawin?'],
};
const TENSE = {
    tense: ['Huwag muna! Ano ang gagawin para safe ang lahat?', 'Mag-isip tayo. Ano ang pinaka-safe na gawin?'],
  },
  PLAY = new Set(['dance', 'sing', 'laugh', 'cheer', 'hop', 'wobble']);
let last = '';
const pick = (l) => {
  const k = l.filter((x) => x !== last);
  return (last = k[Math.floor(Math.random() * k.length)] ?? l[0]);
};
export function moment(typed, tone, who) {
  const t = tidy(typed) + (/\?\s*$/.test(typed) ? ' ?' : ''),
    T = (tone === 'tense' && NUDGE[who]) || TENSE[tone];
  for (const [re, act, mood, say, kind] of FUN)
    if (re.test(t)) {
      if (kind === 'care') return { care: true };
      return T && (PLAY.has(act) || (act === 'think' && mood === 'happy'))
        ? { act: 'think', mood: 'worried', say: pick(T) }
        : { act, mood, say: pick(say) };
    }
  return { act: 'think', mood: T ? 'worried' : 'think', say: pick(T ?? ELSE) };
}
