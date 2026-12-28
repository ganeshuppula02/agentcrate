```
Bug:   given 3 items at 19.95 and a 15% coupon, expected 50.87, got 50.88
Cause: cart.js:4 rounds the discount on every item, before cart.js:5 adds them up.
       One item is 19.95 x 0.85 = 16.9575, rounded to 16.96. Three of those are 50.88,
       so the rounding error is counted three times instead of once.
Fix:   total() in cart.js now adds up the undiscounted prices in whole cents,
       then applies the coupon and rounds once.
Proof: 2 new tests, both failing before the fix and passing after it (output below)
Also check: cart.js has no other case. I only had this one file, so search the rest for
       the same pattern: order confirmation, invoices, refunds, tax per line.
```

**Fix**

```diff
--- a/cart.js
+++ b/cart.js
@@ -1,6 +1,5 @@
 // cart.js
 export function total(items, couponPct = 0) {
-  return items
-    .map((i) => Math.round(i.price * (1 - couponPct / 100) * 100) / 100)
-    .reduce((a, b) => a + b, 0);
+  const subtotalCents = items.reduce((sum, i) => sum + Math.round(i.price * 100), 0);
+  return Math.round((subtotalCents * (100 - couponPct)) / 100) / 100;
 }
```

**Regression test**, `test/cart.test.js`

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { total } from '../cart.js';

const cart = (...prices) => prices.map((price) => ({ price }));

test('coupon is applied to the subtotal and rounded once', () => {
  // 3 x 19.95 = 59.85; 59.85 x 0.85 = 50.8725 -> 50.87
  assert.equal(total(cart(19.95, 19.95, 19.95), 15), 50.87);
});

test('coupon rounding does not undercharge either', () => {
  // 3 x 1.06 = 3.18; 3.18 x 0.90 = 2.862 -> 2.86
  assert.equal(total(cart(1.06, 1.06, 1.06), 10), 2.86);
});
```

**Before and after** (`node --test`, Node 22)

| | Before | After |
|---|---|---|
| 3 × 19.95, 15% | 50.88, fails | 50.87, passes |
| 3 × 1.06, 10% | 2.85, fails | 2.86, passes |

**How I checked the explanation**

- If per-item rounding is the cause, some carts must come out too *low*. They do: 3 × 1.06 with 10% off gave 2.85 instead of 2.86. So the bug also undercharges; it is not always a cent too high.
- I compared the new code with exact integer arithmetic on 175,000 carts (1 to 5 equal items, 0.01 to 50.00, seven coupon values from 0 to 33%). There were no differences.

**Two things to know**

- Totals without a coupon change slightly too. Three items at 19.95 used to return `59.849999999999994` and now return `59.85`, because the sum is done in whole cents.
- If a receipt shows a discounted price per line, those lines (16.96 each) will add up to 50.88, not 50.87. Show the coupon as one line under the subtotal instead.

Not run: your API and your existing test suite, which I did not have.
