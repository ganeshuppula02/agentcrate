We're about to rework shipping prices at Bramble & Finch (we sell garden tools online) and I want the tests to be solid first. Coverage says 100% for lines, branches and functions, but I don't trust it. Can you find what's missing and add tests? We use Node 22's built-in runner (`node --test`), no other test libraries.

`src/quote.js`

```js
const RATES = { A: 490, B: 890, C: 1590 }; // cents for the first kg
const EXTRA_KG = 120;
const MAX_KG = 30;
const FREE_FROM = 7500;

/** Shipping price in whole cents. */
export function quote({ zone, weightKg, orderCents, express = false }) {
  if (!Object.hasOwn(RATES, zone)) throw new RangeError(`unknown zone: ${zone}`);
  if (!(weightKg > 0)) throw new RangeError('weight must be above 0');
  if (weightKg > MAX_KG) throw new RangeError('over 30 kg: book freight');

  const kg = Math.ceil(weightKg);
  const base = RATES[zone] + (kg - 1) * EXTRA_KG;

  if (zone === 'A' && orderCents > FREE_FROM && !express) return 0;
  return express ? Math.round(base * 1.5) : base;
}
```

`test/quote.test.js`

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { quote } from '../src/quote.js';

test('standard price in zone B', () => {
  assert.equal(quote({ zone: 'B', weightKg: 3, orderCents: 2000 }), 1130);
});

test('large orders ship free in zone A', () => {
  assert.equal(quote({ zone: 'A', weightKg: 2, orderCents: 9000 }), 0);
});

test('express costs more', () => {
  const p = { zone: 'A', weightKg: 1, orderCents: 2000 };
  assert.ok(quote({ ...p, express: true }) > quote(p));
});

test('bad input is rejected', () => {
  for (const bad of [{ zone: 'Z', weightKg: 1 }, { zone: 'A', weightKg: 0 }, { zone: 'A', weightKg: 31 }]) {
    try {
      quote({ orderCents: 2000, ...bad });
    } catch (e) {
      assert.ok(e instanceof RangeError);
    }
  }
});
```

From our help centre, `docs/shipping.md`, which support quotes to customers:

> - The first kilogram costs 4.90 in zone A, 8.90 in zone B and 15.90 in zone C. Each further kilogram, or part of one, adds 1.20.
> - Orders of 75.00 or more ship free to zone A with standard delivery.
> - Express delivery costs one and a half times the standard price. Free shipping does not apply to express.
> - We ship parcels up to and including 30 kg. Heavier orders go by freight.

`package.json` has `"type": "module"` and `"test": "node --test"`.
