import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimate, sanitizeInventory, inventorySummary, presets } from '../src/data/calculator.ts';
test('empty inventory never recommends or prices a unit', () => {
  assert.equal(estimate({}).tier, null);
  assert.equal(estimate({}).total, 0);
  assert.equal(estimate({}).overflow, false);
});
test('adds circulation once and chooses next available size', () => {
  const r = estimate({ sofa: 1, cama: 1 });
  assert.equal(r.raw, 7);
  assert.equal(r.total, 8.8);
  assert.equal(r.tier, 10);
  assert.equal(r.count, 2);
});
test('boundary selects exact tier, next tier and custom for overflow', () => {
  assert.equal(estimate({ cama: 2 }).tier, 10);
  assert.equal(estimate({ cama: 2, cajaM: 1 }).tier, 15);
  const r = estimate({ cama: 99 });
  assert.equal(r.tier, null);
  assert.equal(r.overflow, true);
  assert.equal(r.total, 495);
});
test('untrusted shared and saved state is whitelisted and bounded', () => {
  assert.deepEqual(
    sanitizeInventory({
      sofa: -1,
      cama: 3.8,
      mesa: Infinity,
      nevera: 10000,
      cajaM: '8',
      unknown: 2,
    }),
    { cama: 3, nevera: 99 },
  );
  assert.deepEqual(sanitizeInventory(null), {});
  assert.deepEqual(sanitizeInventory([]), {});
});
test('presets and contact summary stay consistent with displayed estimate', () => {
  assert.equal(estimate(presets.mudanza).total, 18);
  assert.equal(estimate(presets.mudanza).tier, 20);
  const summary = inventorySummary({ sofa: 2 });
  assert.match(summary, /2 × Sofá/);
  assert.match(summary, /7,5 m²/);
  assert.match(summary, /10 m²/);
  assert.doesNotMatch(summary, /undefined|NaN/);
});
