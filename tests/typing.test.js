import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WORDS, rng, makeText, drillText, createSession, press, stats, correctChars, weakKeys } from '../src/typing.js';

const type = (s, text, t0 = 0, dt = 100) => { let t = t0; for (const c of text) { s = press(s, c, t); t += dt; } return s; };

test('seeded text is repeatable and has the requested length', () => {
  assert.equal(makeText(5, 10), makeText(5, 10));
  assert.equal(makeText(5, 10).split(' ').length, 10);
  assert.notEqual(makeText(5, 10), makeText(6, 10));
  assert.ok(rng(3)() < 1);
});

test('word list has no empty entries', () => {
  assert.ok(WORDS.length > 200 && WORDS.every((w) => w.length > 0));
});

test('typing the target exactly finishes with no mistakes', () => {
  const s = type(createSession('hello world'), 'hello world');
  assert.ok(s.endedAt !== null);
  assert.equal(s.mistakes, 0);
  assert.equal(correctChars(s), 11);
});

test('wpm uses five characters per word', () => {
  // 50 characters in 60 seconds is 10 wpm
  const target = 'a'.repeat(50);
  let s = createSession(target);
  s = press(s, 'a', 0);
  for (let i = 1; i < 49; i++) s = press(s, 'a', i * 1224);
  s = press(s, 'a', 60000);
  assert.equal(stats(s, 60000).wpm, 10);
});

test('mistakes lower accuracy and are tracked per character', () => {
  const s = type(createSession('cat'), 'cxt');
  assert.equal(s.mistakes, 1);
  assert.deepEqual(s.errors, { a: 1 });
  assert.equal(stats(s, 1000).accuracy, 66.7);
  assert.equal(correctChars(s), 2);
});

test('backspace removes a character but keeps the recorded mistake', () => {
  let s = type(createSession('abc'), 'ax');
  s = press(s, 'Backspace', 500);
  assert.equal(s.typed, 'a');
  assert.equal(s.mistakes, 1);
  s = type(s, 'bc', 600);
  assert.equal(s.typed, 'abc');
  assert.ok(s.endedAt !== null);
});

test('keys like Shift are ignored and a finished session is frozen', () => {
  let s = createSession('ab');
  assert.equal(press(s, 'Shift', 0), s);
  s = type(s, 'ab');
  assert.equal(press(s, 'z', 9999), s);
});

test('stats before typing', () => {
  assert.deepEqual(stats(createSession('abc'), 1000), { wpm: 0, rawWpm: 0, accuracy: 100, done: false });
});

test('weak keys sort by error count', () => {
  assert.deepEqual(weakKeys({ a: 1, b: 4, c: 4, d: 2 }, 3), [['b', 4], ['c', 4], ['d', 2]]);
});

test('drill text favours words with the weak keys', () => {
  const t = drillText(1, { z: 5, q: 3 }, 30);
  const words = t.split(' ');
  assert.ok(words.every((w) => /[zq]/.test(w)) || WORDS.filter((w) => /[zq]/.test(w)).length < 5);
  const d2 = drillText(1, { w: 5 }, 30).split(' ');
  assert.ok(d2.every((w) => w.includes('w')));
  assert.equal(drillText(2, {}, 8), makeText(2, 8));
});
