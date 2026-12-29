import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSave } from '../src/save.js';

const EMPTY = { name: '', hero: 'ate', age: '', ends: {}, runs: {}, last: {}, set: {}, laro: {}, at: 0 };

test('a new player, or a save that is not JSON, starts empty', () => {
  for (const text of [null, '', '{', 'null', '5', '[]', '"x"']) assert.deepEqual(parseSave(text), EMPTY);
});

test('damaged parts are dropped and the rest is kept', () => {
  const damaged = {
    name: 'Ana',
    hero: 'x',
    ends: { bahay: ['hero'], paaralan: 7 },
    runs: null,
    last: 3,
    set: { snd: 'oo', pace: 'slow', song: 'iba' },
    laro: { madali: { best: 9, of: 10, dahon: 2 }, hawak: { best: 'x', dahon: 9 } },
    at: -3,
  };
  assert.deepEqual(parseSave(JSON.stringify(damaged)), {
    ...EMPTY,
    name: 'Ana',
    ends: { bahay: ['hero'] },
    set: { pace: 'slow' },
    laro: { madali: { best: 9, of: 10, dahon: 2 } },
  });
});

test('a good save comes back unchanged', () => {
  const good = {
    ...EMPTY,
    name: 'Ana',
    hero: 'kuya',
    age: '7-9',
    set: { snd: false, big: true, tts: true, pace: 'tap', song: 'tara' },
    at: 2,
    toured: 1,
    opened: 1,
    help: { pace: 'auto', tts: false },
  };
  assert.deepEqual(parseSave(JSON.stringify(good)), good);
});
