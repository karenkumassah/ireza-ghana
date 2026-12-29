import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { PLANS, NETWORK_PROVIDER, paystackAmount, validateStartRequest, validateOtp, nextStep, signatureValid, isPaidTransaction } from '../functions/logic.mjs';
import { plans } from '../config.js';

test('plan prices and lengths match the public config', () => {
  for (const [key, p] of Object.entries(PLANS)) {
    assert.equal(plans[key].amount, p.amount, key + ' amount');
    assert.equal(plans[key].days, p.days, key + ' days');
  }
  assert.deepEqual(Object.keys(plans).sort(), Object.keys(PLANS).sort());
});

test('maps our networks to Paystack providers and converts GH₵ to pesewas', () => {
  assert.deepEqual(NETWORK_PROVIDER, { mtn: 'mtn', telecel: 'vod', at: 'tgo' });
  assert.equal(paystackAmount(100), 10000);
  assert.equal(paystackAmount(300), 30000);
});

test('validates the start request', () => {
  const ok = { plan: 'vip', network: 'mtn', phone: '0244123456' };
  assert.equal(validateStartRequest(ok), '');
  assert.notEqual(validateStartRequest({ ...ok, plan: 'gold' }), '');
  assert.notEqual(validateStartRequest({ ...ok, network: 'visa' }), '');
  assert.notEqual(validateStartRequest({ ...ok, phone: '+233244123456' }), '');
  assert.notEqual(validateStartRequest(null), '');
});

test('validates OTP input and payment ids', () => {
  assert.equal(validateOtp({ paymentId: 'NXNX' + 'A1'.repeat(9), otp: '123456' }), '');
  assert.notEqual(validateOtp({ paymentId: 'bad', otp: '123456' }), '');
  assert.notEqual(validateOtp({ paymentId: 'NXNX' + 'A1'.repeat(9), otp: 'abc' }), '');
});

test('turns Paystack charge statuses into member steps', () => {
  assert.equal(nextStep({ status: 'send_otp', display_text: 'Enter OTP' }).step, 'otp');
  assert.equal(nextStep({ status: 'pay_offline' }).step, 'approve');
  assert.equal(nextStep({ status: 'pending' }).step, 'approve');
  assert.equal(nextStep({ status: 'success' }).step, 'done');
  assert.equal(nextStep({ status: 'failed', gateway_response: 'Declined' }).message, 'Declined');
});

test('accepts only a correctly signed webhook body', () => {
  const secret = 'sk_test_example';
  const body = JSON.stringify({ event: 'charge.success', data: { reference: 'X' } });
  const sig = createHmac('sha512', secret).update(body).digest('hex');
  assert.equal(signatureValid(body, sig, secret), true);
  assert.equal(signatureValid(body + ' ', sig, secret), false);
  assert.equal(signatureValid(body, sig, 'other'), false);
  assert.equal(signatureValid(body, '', secret), false);
  assert.equal(signatureValid(undefined, sig, secret), false);
});

test('approves only a successful GHS transaction for the exact amount', () => {
  const pay = { amount: 100 };
  assert.equal(isPaidTransaction({ status: 'success', currency: 'GHS', amount: 10000 }, pay), true);
  assert.equal(isPaidTransaction({ status: 'success', currency: 'GHS', amount: 5000 }, pay), false);
  assert.equal(isPaidTransaction({ status: 'failed', currency: 'GHS', amount: 10000 }, pay), false);
  assert.equal(isPaidTransaction({ status: 'success', currency: 'USD', amount: 10000 }, pay), false);
  assert.equal(isPaidTransaction(null, pay), false);
});
