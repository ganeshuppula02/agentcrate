You were right not to trust the 100%. I made 27 small deliberate breaks in `quote.js`, one at a time, and your four tests noticed only 4. I added 10 tests, and they found a bug: **an order of exactly 75.00 is charged for shipping, but your help centre says it ships free.**

Add to the end of `test/quote.test.js`:

```js
// Expected prices below come from docs/shipping.md, in cents.

test('first kilogram is priced per zone', () => {
  assert.equal(quote({ zone: 'A', weightKg: 1, orderCents: 2000 }), 490);
  assert.equal(quote({ zone: 'B', weightKg: 1, orderCents: 2000 }), 890);
  assert.equal(quote({ zone: 'C', weightKg: 1, orderCents: 2000 }), 1590);
});

test('part of a kilogram is charged as a full one', () => {
  // 1.2 kg = first kg + 1 started kg: 490 + 120
  assert.equal(quote({ zone: 'A', weightKg: 1.2, orderCents: 2000 }), 610);
});

test('free shipping starts at 75.00, not just below or well above it', () => {
  assert.equal(quote({ zone: 'A', weightKg: 1, orderCents: 7499 }), 490);
  assert.equal(quote({ zone: 'A', weightKg: 1, orderCents: 7501 }), 0);
});

test('an order of exactly 75.00 ships free', { todo: 'quote.js uses > but docs/shipping.md says "75.00 or more"' }, () => {
  assert.equal(quote({ zone: 'A', weightKg: 1, orderCents: 7500 }), 0);
});

test('large orders outside zone A still pay shipping', () => {
  assert.equal(quote({ zone: 'B', weightKg: 1, orderCents: 9000 }), 890);
  assert.equal(quote({ zone: 'C', weightKg: 1, orderCents: 9000 }), 1590);
});

test('express costs one and a half times the standard price', () => {
  // 2 kg in zone A: (490 + 120) x 1.5
  assert.equal(quote({ zone: 'A', weightKg: 2, orderCents: 2000, express: true }), 915);
});

test('large express orders are not free', () => {
  // 490 x 1.5
  assert.equal(quote({ zone: 'A', weightKg: 1, orderCents: 9000, express: true }), 735);
});

test('30 kg ships as a parcel, anything heavier is rejected', () => {
  // 490 + 29 x 120
  assert.equal(quote({ zone: 'A', weightKg: 30, orderCents: 2000 }), 3970);
  assert.throws(() => quote({ zone: 'A', weightKg: 30.1, orderCents: 2000 }), RangeError);
});

test('unknown zone is rejected', () => {
  assert.throws(() => quote({ zone: 'Z', weightKg: 1, orderCents: 2000 }), RangeError);
});

test('weight that is not above 0 is rejected', () => {
  for (const weightKg of [0, -1, undefined]) {
    assert.throws(() => quote({ zone: 'A', weightKg, orderCents: 2000 }), RangeError);
  }
});
```

```
Suite: 13 passing, 1 expected failure (was 4 passing)
```

| Behaviour | Was it protected? | New test | Fails when I... |
|---|---|---|---|
| First-kg price in A, B, C | B only | first kilogram is priced per zone | change C from 1590 to 1490 |
| Started kilogram is charged in full | No | part of a kilogram is charged as a full one | change `ceil` to `floor` or `round` |
| Free-shipping limit is 75.00 | No, any limit below 90.00 passed | free shipping starts at 75.00, not just below or well above it | set `FREE_FROM` to 5000 or 8000 |
| Exactly 75.00 is free | No | an order of exactly 75.00 ships free | fails today (the bug); passes with `>=` |
| Free shipping is for zone A only | No | large orders outside zone A still pay shipping | remove `zone === 'A'` |
| Express is 1.5 times standard | No, only "more than standard" | express costs one and a half times the standard price | change 1.5 to 1.4 |
| Express is never free | No | large express orders are not free | remove `!express` |
| 30 kg is allowed, more is not | No | 30 kg ships as a parcel, anything heavier is rejected | change `>` to `>=`, or set the limit to 40 |
| Unknown zone is an error | No | unknown zone is rejected | remove the zone check |
| Weight must be above 0 | No | weight that is not above 0 is rejected | remove the check, or write it as `weightKg <= 0` |

**Possible bug:** `src/quote.js:15`. `docs/shipping.md` says "Orders of 75.00 or more ship free to zone A". The code uses `orderCents > FREE_FROM`, so an order of exactly 75.00 pays 4.90 or more. The fix is `>=`. I left the code alone and marked that test `todo`, so the suite stays green and the bug stays visible. With `>=` in place all 14 tests pass; then remove the `todo` option, or the test can never turn the suite red.

**Weak existing tests**

- **"bad input is rejected"** cannot fail when a check goes missing. Its only assertion is inside `catch`, so if `quote` stops throwing, nothing is checked. All three input checks could be deleted with the suite still green.
- **"express costs more"** passes for any multiplier above 1.
- **"large orders ship free in zone A"** uses 90.00, too far from the limit to protect it.

**Gaps left open**

- **Rounding of express prices.** Every standard price is an even number today, so `Math.round` never changes anything and no test can protect it. Once new rates include odd cents, decide how half a cent rounds and add a test.
- **Missing or invalid `orderCents`.** The code charges normal shipping. No rule says whether it should be an error instead.

**Not run:** nothing was left to reasoning. Each break was undone, and `quote.js` is identical to your original.
