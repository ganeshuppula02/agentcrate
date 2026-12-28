**Before you commit:**
- **This does change things for users.** The old code tried 3 times and waited up to 30 seconds each time. The new helper tries twice and waits 10. A slow payment that used to go through can now fail. If you didn't mean that, set `tries=3` and `timeout=30`.
- Remove `print("CHARGE DEBUG", order.as_json())` in `charge`. It writes every customer's order to your logs.
- The footer now says Mon-Fri instead of Mon-Sat. That has nothing to do with payments, so check it belongs here.

If you keep it all in one commit:

```
Cut payment tries to 2 and timeout to 10s

Charges and refunds now give up after 2 tries instead of 3, and wait
up to 10 seconds per try instead of 30. Slow payments that used to
succeed may now fail.

Both use a new post_with_retry helper in place of two copied loops.

Also change the footer opening hours from Mon-Sat to Mon-Fri.
```

**Better as 3 commits**, so you can undo the new limits without losing the tidy-up:

1. `shop/payments.py`, the helper only, with `tries=3` and `timeout=30`

```
Share retry code between charge and refund
```

2. `shop/payments.py`, the new limits

```
Cut payment tries to 2 and timeout to 10s

Slow charges and refunds that used to succeed may now fail.
```

3. `shop/templates/footer.html`

```
Remove Saturday from footer opening hours
```

If the shorter limits were an accident, put them back and use only messages 1 and 3. Then "nothing changes for users" is true of the payment code.

One thing to check: a timeout doesn't prove the payment failed, so a retry could charge someone twice. The old code had this risk too, but giving up sooner makes it more likely. Ask your payment provider how to make retries safe.

Assumed: messages follow your recent style. They leave out the debug print, as you'll be removing it. Why did the limits and the opening hours change? If there's a reason, add it.
