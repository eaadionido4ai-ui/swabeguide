// The background music: two songs made for this game, each a loop of about a minute. The quiet strings of the serious scenes are in audio.js.
export const SONGS = {
  basura: { file: 'music/tugtog-basura.mp3', loop: 62.2222, phrase: 8.8889 },
  tara: { file: 'music/tara-sweetizens.mp3', loop: 62.9508, phrase: 7.8689 },
};
export const FIRST_SONG = 'basura'; // what plays until the player chooses. 'none' is a choice too
// Each file begins with the last tenth of a second of its loop, so that the loop closes whatever silence a phone's decoder adds in front.
const LEAD = 0.1;
const HOLD = 2500; // how long the strings hold back while a song is on its way
const AGAIN = 15000; // when to ask again for a song that did not come

async function bytes(id) {
  const inside = globalThis.SWABE_MUSIC?.[id]; // the single offline file carries the songs in itself
  if (inside) return Uint8Array.from(atob(inside), (c) => c.charCodeAt(0)).buffer;
  const answer = await fetch(SONGS[id].file);
  if (!answer.ok) throw new Error(`${SONGS[id].file}: ${answer.status}`);
  return answer.arrayBuffer();
}
const decode = (ctx, data) =>
  new Promise((done, fail) => {
    ctx.decodeAudioData(data, done, fail)?.catch?.(fail); // older iPhones know only the callbacks
  });

export class Music {
  constructor() {
    this.id = FIRST_SONG;
    this.left = {}; // where each song stopped, so that it goes on from there
    this.now = null; // the song that is playing
    this.ready = null; // the song that is ready to play. Only one is kept, since a minute of sound takes 20 MB or more
    this.coming = null; // the song on its way
  }
  choose(id) {
    this.id = id === 'none' || SONGS[id] ? id : FIRST_SONG;
  }
  // gets the file while the opening screen waits for a press, so that the song starts with the press
  early() {
    if (this.id === 'none' || this.first) return;
    this.first = { id: this.id, data: bytes(this.id) };
    this.first.data.catch(() => {}); // load() below notices
  }
  load(ctx) {
    const id = this.id,
      t = performance.now();
    if (this.coming?.id === id && !(this.coming.failed && t - this.coming.since > AGAIN)) return;
    const job = (this.coming = { id, since: t, failed: false }),
      early = this.first?.id === id ? this.first.data : null;
    this.first = {};
    (early ?? bytes(id))
      .then((data) => decode(ctx, data))
      .then((sound) => {
        if (this.coming !== job) return; // another song was chosen meanwhile
        this.ready = { id, sound };
        this.coming = null;
      })
      .catch(() => {
        job.failed = true;
      });
  }
  /* Called many times a second while the sound runs. light: this is no serious scene. level: how loud.
     The answer says who plays: the song, the strings, or nobody. */
  tick(ctx, bus, light, level) {
    const { id } = this;
    if (this.now && (!light || this.now.id !== id)) this.stop(ctx);
    if (id === 'none') return 'nobody';
    if (!light) return 'strings';
    if (this.ready?.id !== id) {
      this.load(ctx);
      return this.coming.failed || performance.now() - this.coming.since > HOLD ? 'strings' : 'nobody';
    }
    if (!this.now) this.play(ctx, bus, level);
    else if (this.now.level !== level) {
      this.now.level = level;
      this.ramp(ctx, this.now.gain.gain, level, 0.8);
    }
    return 'song';
  }
  ramp(ctx, gain, to, sec) {
    const t = ctx.currentTime;
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(gain.value, t);
    gain.linearRampToValueAtTime(to, t + sec);
  }
  play(ctx, bus, level) {
    const { id, sound } = this.ready,
      { loop, phrase } = SONGS[id],
      from = (Math.ceil((this.left[id] ?? 0) / phrase - 0.01) * phrase) % loop, // it goes on at the start of its next phrase
      t = ctx.currentTime + 0.03,
      src = ctx.createBufferSource(),
      gain = ctx.createGain();
    src.buffer = sound;
    src.loop = true;
    src.loopStart = LEAD;
    src.loopEnd = LEAD + loop;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(level, t + (from > 0.1 ? 0.6 : 0.04));
    src.connect(gain);
    gain.connect(bus);
    src.start(t, LEAD + from);
    this.now = { id, src, gain, t, from, level };
  }
  stop(ctx, sec = 0.9) {
    const { id, src, gain, t, from } = this.now;
    this.now = null;
    this.left[id] = (from + Math.max(0, ctx.currentTime - t)) % SONGS[id].loop;
    this.ramp(ctx, gain.gain, 0, sec);
    src.stop(ctx.currentTime + sec + 0.05);
  }
}
