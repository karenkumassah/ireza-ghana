import test from 'node:test';
import assert from 'node:assert/strict';
import { isSoldOut, normalizeCart, validCatalogProduct } from '../cart-utils.mjs';

test('normalizes valid rows, merges duplicate keys, and drops unsafe rows', () => {
  assert.deepEqual(normalizeCart([
    { key: 'untrusted', product: 'soap', variant: '', qty: 2 },
    { key: 'soap:', product: 'soap', variant: '', qty: 1 },
    { product: 'unknown', variant: '', qty: 1 },
    { product: 'holder', variant: 'Purple', qty: 1 },
    { product: 'money', variant: 'KAWS', qty: 0 },
    { product: 'money', variant: 'KAWS', qty: 1.5 },
  ]), [{ key: 'soap:', product: 'soap', variant: '', qty: 3 }]);
});

test('enforces quantity bounds and catalog design membership', () => {
  assert.deepEqual(normalizeCart([
    { product: 'soap', variant: '', qty: 51 },
    { product: 'money', variant: 'Old design', qty: 1 },
    { product: 'money', variant: 'KAWS design', qty: 1 },
  ], { money: { designs: ['KAWS design'] } }), [
    { key: 'money:KAWS design', product: 'money', variant: 'KAWS design', qty: 1 }
  ]);
});

test('catalog product validation rejects invalid values', () => {
  const valid = { name: 'Soap', price: 20, description: 'A product', stock: null, soldout: false };
  assert.equal(validCatalogProduct(valid), true);
  assert.equal(validCatalogProduct({ ...valid, price: NaN }), false);
  assert.equal(validCatalogProduct({ ...valid, stock: -2 }), false);
});

test('isSoldOut drives preorder eligibility', () => {
  assert.equal(isSoldOut(undefined), false);
  assert.equal(isSoldOut(null), false);
  assert.equal(isSoldOut({ soldout: false, stock: null }), false);
  assert.equal(isSoldOut({ soldout: false, stock: 5 }), false);
  assert.equal(isSoldOut({ soldout: true, stock: 5 }), true);
  assert.equal(isSoldOut({ soldout: false, stock: 0 }), true);
  assert.equal(isSoldOut({ stock: 0 }), true);
});
