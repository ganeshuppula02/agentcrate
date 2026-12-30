**Why it is slow:** for every order, the code walks through the customer list until it finds the email, cleaning up both emails each time. That's up to 38,000 x 11,000 = 418 million comparisons. It isn't the CSV loading or Python. How sure: high, because I timed this function alone.

**The change**
```python
def add_names(orders, customers):
    names = {}
    for c in customers:
        # setdefault keeps the FIRST customer with this email, as before
        names.setdefault(c["email"].strip().lower(), c["name"])
    result = []
    for order in orders:
        email = order["email"].strip().lower()
        if email in names:
            result.append({**order, "name": names[email]})
    return result
```
It goes through the customers once to build a lookup, then finds each order's name in one step.

**Proof** (measured here on made-up data: 38,000 orders and 11,275 customers, 275 of them listed twice, three runs each)
| | Before | After |
|---|---|---|
| Time | 28.3 to 29.1 seconds | 0.014 to 0.015 seconds |
| Same results? | 36,250 rows | 36,250 rows, identical, in the same order |

Your machine will show different times, but this part should drop far below 5 seconds. Reading the files comes on top of that.

**Check it yourself**

Keep the old version as `add_names_old`, then run this on your real files:
```python
import time

sample = orders[:2000]
t = time.perf_counter(); old = add_names_old(sample, customers)
print("old", time.perf_counter() - t)
t = time.perf_counter(); new = add_names(sample, customers)
print("new", time.perf_counter() - t)
print("same results:", old == new)
```
Only switch over if the last line says `True`. For the invoices, compare one full run as well.

**What stays the same, and what could differ**
- **Customers listed twice:** still the first one. The common shortcut, `{c["email"]: c["name"] for c in customers}`, keeps the *last* one. In a smaller test it changed the name on 95 of 3,799 matched orders.
- **Orders with no matching customer** are still dropped without a word. In my test that was 1,750 orders. Your old code does this too, so check that no invoices are going missing.
- **Blank emails** still match a customer whose email is blank, as before.
- Order and capitals are handled as before. The lookup needs a little more memory, too little to matter.

**Not worth doing yet**
- 16 cores and multiprocessing: at best about 16 times faster, for more money. This is over 1,000 times faster in my test.
- Rust: the same loop would still do the same needless work.
- CSV loading: time it only if the job is still slow after this.
