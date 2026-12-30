import test from 'node:test';
import assert from 'node:assert/strict';
import { leagues, bettingSite } from '../config.js';

test('lists the major football competitions without duplicates', () => {
  for (const name of ['Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1', 'Champions League', 'Europa League', 'Ghana Premier League']) {
    assert.ok(leagues.includes(name), name + ' missing');
  }
  assert.equal(new Set(leagues).size, leagues.length);
});

test('betting reference is an official https link and not an affiliate link', () => {
  assert.equal(new URL(bettingSite.url).protocol, 'https:');
  assert.equal(new URL(bettingSite.url).hostname, 'www.sportybet.com');
  assert.ok(!/ref|affiliate|aff=|utm_/i.test(bettingSite.url));
});
