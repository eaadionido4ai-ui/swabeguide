// What the game remembers, kept only in this browser's localStorage. Nothing here is ever sent anywhere.
// The careful reading below comes from HANDAventures, after its code review in December 2026. This game's own code still needs a review.
const KEY = 'swabe:v1';
const isRecord = (v) => !!v && typeof v === 'object' && !Array.isArray(v),
  recordOr = (v) => (isRecord(v) ? v : {});
// A damaged save must never stop the game from opening: parts that make no sense are dropped, and the rest is kept.
export function parseSave(text) {
  let s;
  try {
    s = recordOr(JSON.parse(text));
  } catch {
    s = {};
  }
  const set = recordOr(s.set),
    pace = ['auto', 'slow', 'tap'].includes(set.pace) ? set.pace : undefined,
    song = ['basura', 'tara', 'none'].includes(set.song) ? set.song : undefined;
  return {
    name: typeof s.name === 'string' ? s.name.slice(0, 14) : '',
    hero: s.hero === 'kuya' ? 'kuya' : 'ate',
    age: typeof s.age === 'string' ? s.age : '',
    ends: Object.fromEntries(Object.entries(recordOr(s.ends)).filter(([, found]) => Array.isArray(found))),
    runs: recordOr(s.runs),
    last: recordOr(s.last),
    set: Object.fromEntries(
      Object.entries({
        snd: typeof set.snd === 'boolean' ? set.snd : undefined,
        big: typeof set.big === 'boolean' ? set.big : undefined,
        tts: typeof set.tts === 'boolean' ? set.tts : undefined,
        pace,
        song,
      }).filter(([, v]) => v !== undefined),
    ),
    laro: Object.fromEntries(
      Object.entries(recordOr(s.laro)).filter(
        ([, r]) => isRecord(r) && Number.isFinite(r.best) && Number.isInteger(r.dahon) && r.dahon >= 0 && r.dahon <= 3,
      ),
    ),
    at: Number.isInteger(s.at) && s.at >= 0 ? s.at : 0,
    ...(s.toured ? { toured: 1 } : {}),
    ...(s.opened ? { opened: 1 } : {}),
    ...(isRecord(s.help) ? { help: s.help } : {}),
  };
}
const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; /* storage is blocked: play without saving */
  }
};
export const mem = parseSave(read());
export const keep = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(mem));
  } catch {
    /* storage is full or blocked: play on without saving */
  }
};
export const erase = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* storage is blocked, so there is nothing to erase */
  }
};
