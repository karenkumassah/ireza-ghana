import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePayment, extendedExpiry, tierAfterApproval } from '../payments.mjs';

const good = { plan: 'vip', network: 'mtn', senderNumber: '0244123456', reference: 'MP250101ABC', amount: 100 };

test('accepts a complete Mobile Money payment', () => {
  assert.deepEqual(validatePayment(good), []);
});

test('rejects bad plan, network, sender number, reference and amount', () => {
  assert.ok(validatePayment({ ...good, plan: 'gold' }).length > 0);
  assert.ok(validatePayment({ ...good, network: 'visa' }).length > 0);
  assert.ok(validatePayment({ ...good, senderNumber: '244123456' }).length > 0);
  assert.ok(validatePayment({ ...good, senderNumber: '+233244123456' }).length > 0);
  assert.ok(validatePayment({ ...good, reference: 'ab' }).length > 0);
  assert.ok(validatePayment({ ...good, reference: 'bad ref!' }).length > 0);
  assert.ok(validatePayment({ ...good, amount: 0 }).length > 0);
});

test('extends from the current expiry when access is still running', () => {
  const now = new Date('2026-12-29T00:00:00Z');
  const future = new Date('2027-01-05T00:00:00Z');
  const result = extendedExpiry(future, 7, now);
  assert.equal(result.toISOString(), '2027-01-12T00:00:00.000Z');
});

test('starts from now when there is no current or it has expired', () => {
  const now = new Date('2026-12-29T00:00:00Z');
  assert.equal(extendedExpiry(null, 7, now).toISOString(), '2027-01-05T00:00:00.000Z');
  assert.equal(extendedExpiry(new Date('2026-01-01T00:00:00Z'), 7, now).toISOString(), '2027-01-05T00:00:00.000Z');
});

test('an active VVIP member who buys VIP keeps VVIP', () => {
  const now = new Date('2026-12-29T00:00:00Z');
  const vvip = { tier: 'vvip', active: true, expiresAt: new Date('2027-01-10T00:00:00Z') };
  assert.equal(tierAfterApproval('vip', vvip, now), 'vvip');
  assert.equal(tierAfterApproval('vip', null, now), 'vip');
  assert.equal(tierAfterApproval('vvip', { tier: 'vip', active: true, expiresAt: new Date('2027-01-10T00:00:00Z') }, now), 'vvip');
});
