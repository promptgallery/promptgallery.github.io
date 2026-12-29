import test from 'node:test';
import assert from 'node:assert/strict';
import { OPTIONS, START, compose, swatch, normalise, readSaved, shuffle, mix, LIMIT, MAX_SAVED } from '../core.js';

test('prompt includes every choice', () => {
  const p = compose({ ...START, avoid: 'text, people.' });
  assert.ok(p.startsWith('An old rowing boat, set in a flooded meadow'));
  for (const k in OPTIONS) assert.ok(p.toLowerCase().includes(OPTIONS[k].find((o) => o[0] === START[k])[2].toLowerCase()), k);
  assert.ok(p.endsWith('Avoid: text, people.')); assert.ok(!/\.\.|,,|undefined/.test(p));
});
test('setting keeps its own preposition, and may be blank', () => {
  assert.match(compose({ ...START, subject: 'fox', setting: 'Under a bridge.' }), /^Fox under a bridge\. /);
  assert.match(compose({ ...START, subject: 'fox', setting: 'an inn' }), /^Fox, set in an inn\. /);
  assert.match(compose({ ...START, subject: 'fox', setting: '' }), /^Fox\. /);
  assert.equal(compose({ ...START, subject: ' . ' }), '');
});
test('bad data falls back to safe values', () => {
  const v = normalise({ subject: 'a\n\tb'.repeat(500), light: 'nope', palette: '__proto__' });
  assert.equal(v.light, 'golden'); assert.equal(v.palette, 'ember'); assert.ok([...v.subject].length <= LIMIT); assert.ok(!/[\n\t]/.test(v.subject));
  for (const x of [null, undefined, 5, []]) assert.equal(normalise(x).subject, '');
});
test('every combination that changes geometry gives finite shapes and valid colours', () => {
  for (const [light] of OPTIONS.light) for (const [composition] of OPTIONS.composition) for (const [palette] of OPTIONS.palette) for (const [mood] of OPTIONS.mood) for (const [shape] of OPTIONS.shape) {
    const s = swatch({ ...START, light, composition, palette, mood, shape }), ids = s.gradients.map((g) => g.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const { attrs } of s.shapes) {
      assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(attrs))); assert.ok(/^#[\da-f]{6}$/.test(attrs.fill) || ids.includes(attrs.fill.slice(5, -1)), attrs.fill);
      for (const k of ['r', 'width', 'height']) if (k in attrs) assert.ok(attrs[k] > 0);
    }
  }
});
test('picture is repeatable and follows light and palette', () => {
  const j = (v) => JSON.stringify(swatch({ ...START, ...v }));
  assert.equal(j({}), j({}));
  for (const k of ['light', 'palette']) assert.equal(new Set(OPTIONS[k].map(([id]) => j({ [k]: id }))).size, OPTIONS[k].length);
});
test('the monochrome palette stays grey under every light', () => {
  for (const [light] of OPTIONS.light) for (const c of JSON.stringify(swatch({ ...START, palette: 'ink', light })).match(/#[\da-f]{6}/g)) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); assert.ok(Math.max(r, g, b) - Math.min(r, g, b) <= 3, `${light} ${c}`);
  }
});
test('saved data and shuffle', () => {
  assert.deepEqual(readSaved('{bad'), []); assert.deepEqual(readSaved('null'), []); assert.equal(readSaved(JSON.stringify(Array(99).fill(START))).length, MAX_SAVED);
  for (const x of [0, 0.5, 0.9999]) { const s = shuffle(() => x); assert.deepEqual(normalise(s), s); }
  assert.equal(mix('#000000', '#ffffff', 0.5), '#808080');
});
