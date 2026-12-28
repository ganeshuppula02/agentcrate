Our cart total is a cent too high when a coupon is used. Three items at 19.95 with a 15% coupon should come to 50.87 (15% off the 59.85 subtotal, rounded once), but the API returns 50.88.

```js
// cart.js
export function total(items, couponPct = 0) {
  return items
    .map((i) => Math.round(i.price * (1 - couponPct / 100) * 100) / 100)
    .reduce((a, b) => a + b, 0);
}
```
