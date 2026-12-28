I look after a small online candle shop. The person who built our site has moved on and I only really know Excel. A member called yesterday, annoyed: she bought 3 candles at £18 each and got charged for delivery, but our site says free delivery over £50. 3 x 18 is 54! Is the code broken? Can you explain what this bit does so I can answer her?

```python
def order_total(items, is_member):
    # add up the basket
    total = 0
    for item in items:
        total += item["price"] * item["qty"]

    # members get 15% off
    if is_member:
        total = total * 0.90

    # free delivery on orders over 50
    if total <= 50:
        total += DELIVERY_FEE

    return round(total, 2)
```

Delivery is £4.99 by the way. Also what should she have paid in total?
