import test from 'node:test';
import assert from 'node:assert/strict';
import { validateTip, collectionForTier, hasAccess } from '../tips.mjs';

const good = { match: 'Arsenal v Chelsea', league: 'Premier League', kickoff: '2026-12-30 15:00', prediction: 'Over 2.5 goals', odds: 1.85, result: 'pending' };

test('accepts a well-formed tip', () => {
  assert.deepEqual(validateTip(good), []);
});

test('rejects missing fields and out-of-range odds', () => {
  assert.ok(validateTip({ ...good, match: '' }).length > 0);
  assert.ok(validateTip({ ...good, odds: 0.5 }).length > 0);
  assert.ok(validateTip({ ...good, odds: '2' }).length > 0);
  assert.ok(validateTip({ ...good, result: 'maybe' }).length > 0);
});

test('maps tiers to collections and rejects unknown tiers', () => {
  assert.equal(collectionForTier('free'), 'free_tips');
  assert.equal(collectionForTier('vip'), 'vip_tips');
  assert.equal(collectionForTier('vvip'), 'vvip_tips');
  assert.throws(() => collectionForTier('gold'));
});

test('VIP subscribers reach VIP and VVIP tips; VVIP subscribers reach only VVIP', () => {
  const future = new Date('2030-01-01');
  const now = new Date('2026-12-29');
  assert.equal(hasAccess({ tier: 'vip', active: true, expiresAt: future }, 'vip', now), true);
  assert.equal(hasAccess({ tier: 'vip', active: true, expiresAt: future }, 'vvip', now), false);
  assert.equal(hasAccess({ tier: 'vvip', active: true, expiresAt: future }, 'vip', now), true);
  assert.equal(hasAccess({ tier: 'vvip', active: true, expiresAt: future }, 'vvip', now), true);
});

test('expired, inactive or missing subscriptions get no paid access', () => {
  const now = new Date('2026-12-29');
  assert.equal(hasAccess({ tier: 'vvip', active: true, expiresAt: new Date('2026-01-01') }, 'vvip', now), false);
  assert.equal(hasAccess({ tier: 'vvip', active: false, expiresAt: new Date('2030-01-01') }, 'vvip', now), false);
  assert.equal(hasAccess(null, 'vip', now), false);
  assert.equal(hasAccess(null, 'free', now), true);
});
