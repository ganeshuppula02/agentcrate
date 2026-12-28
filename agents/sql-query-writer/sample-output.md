```sql
WITH in_scope_orders AS (
  SELECT o.id AS order_id,
         COALESCE(c.region, 'No region') AS region
  FROM orders o
  JOIN customers c ON c.id = o.customer_id
  WHERE o.status <> 'cancelled'
    -- London midnight; the bound is converted, so placed_at stays indexable
    AND o.placed_at >= TIMESTAMP '2026-07-01 00:00' AT TIME ZONE 'Europe/London'
    AND o.placed_at <  TIMESTAMP '2026-10-01 00:00' AT TIME ZONE 'Europe/London'
    AND NOT EXISTS (
      SELECT 1 FROM internal_accounts ia WHERE ia.customer_id = o.customer_id
    )
),
order_sales AS (
  SELECT i.order_id, SUM(i.qty * i.unit_price_pence) AS sales_pence
  FROM order_items i
  JOIN in_scope_orders s ON s.order_id = i.order_id
  GROUP BY i.order_id
),
order_refunds AS (
  SELECT r.order_id, SUM(r.amount_pence) AS refund_pence
  FROM refunds r
  JOIN in_scope_orders s ON s.order_id = r.order_id
  GROUP BY r.order_id
)
SELECT s.region,
       ROUND(SUM(COALESCE(os.sales_pence, 0) - COALESCE(rf.refund_pence, 0)) / 100.0, 2)
         AS net_revenue_gbp
FROM in_scope_orders s
LEFT JOIN order_sales   os ON os.order_id = s.order_id
LEFT JOIN order_refunds rf ON rf.order_id = s.order_id
GROUP BY s.region
ORDER BY net_revenue_gbp DESC;
```

**Returns:** one row per region that had orders, with net revenue in pounds.

**How it works**
- `in_scope_orders` picks the orders. Each order has one customer, and `NOT EXISTS` cannot add rows, so there is one row per order.
- `order_sales` and `order_refunds` are each summed to one row per order before joining, so neither can multiply the other.
- The last step subtracts, treating "no refunds" as 0, and converts pence to pounds.

**What went wrong in your draft**
- **`NOT IN` with a null:** the new starter's null `customer_id` means the test is never true, so every row is dropped. This is why it came back empty.
- **Items joined to refunds:** order 501 has 2 items and 2 refunds, which makes 4 rows. It counts as £850.00 instead of £425.00. This is why the numbers were too high.
- **Orders with no refund:** the sum becomes null and the sale vanishes. Order 502 (£80.50) would be lost even with the dates fixed.
- **`BETWEEN ... '2026-09-30'`:** it stops at midnight at the start of 30 September, so order 502, placed that afternoon, is missed.
- **Time zone:** the dates use the session's time zone. If that is UTC, order 505 (£75.00) is missed, as it was placed at 00:30 on 1 July in London.
- **`/ 100`:** whole-number division drops the pence, so £80.50 becomes 80.

**Definitions I assumed**
- **Q3 2026:** 1 July to 30 September, London time, decided by when the order was placed.
- **Refunds:** all refunds to date on those orders, even if paid later. If finance books refunds in the quarter they are paid, `order_refunds` needs to become a separate total filtered on `refunded_at`, including refunds on orders from earlier quarters. On your sample rows, North would be £525.00 instead of £500.00. **Confirm this one with finance.**
- **Internal test accounts:** customers whose id is in `internal_accounts`. A colleague whose `customer_id` is still null there cannot be excluded, because `customers` has no email to match on.
- **Null region:** shown as `No region`. To hide it, add `AND c.region IS NOT NULL` to `in_scope_orders`.

**Trace** (by hand, on your sample rows)

| Order | In scope? | Sales | Refunds | Net |
|---|---|---|---|---|
| 501, North | Yes; 2 items, 2 refunds | £500.00 | £75.00 | £425.00 |
| 502, South | Yes; 16:20 London on 30 Sept, no refunds | £80.50 | £0.00 | £80.50 |
| 503, South | No, cancelled | | | |
| 504, North | No, internal account | | | |
| 505, North | Yes; 00:30 London on 1 July, no refunds | £75.00 | £0.00 | £75.00 |

Result: **North £500.00, South £80.50.** Your draft without the internal accounts line, in a UTC session, gives North 850 and no South.

**Check before trusting it**

1. The total, built without the per-order steps:

   ```sql
   WITH ids AS (
     SELECT id FROM orders
     WHERE status <> 'cancelled'
       AND placed_at >= TIMESTAMP '2026-07-01 00:00' AT TIME ZONE 'Europe/London'
       AND placed_at <  TIMESTAMP '2026-10-01 00:00' AT TIME ZONE 'Europe/London'
       AND customer_id NOT IN (SELECT customer_id FROM internal_accounts
                               WHERE customer_id IS NOT NULL)
   )
   SELECT ( (SELECT COALESCE(SUM(qty * unit_price_pence), 0) FROM order_items
             WHERE order_id IN (SELECT id FROM ids))
          - (SELECT COALESCE(SUM(amount_pence), 0) FROM refunds
             WHERE order_id IN (SELECT id FROM ids)) ) / 100.0 AS total_gbp;
   ```

   This should return the sum of all regions (580.50 on the sample rows). If not, a join is losing or multiplying rows.

2. Status values:

   ```sql
   SELECT status, COUNT(*) FROM orders GROUP BY status;
   ```

   This should return only `paid`, `shipped` and `cancelled`. Anything else, such as `Cancelled`, is being counted as revenue.

3. Orders refunded for more than they sold:

   ```sql
   SELECT r.order_id
   FROM refunds r
   GROUP BY r.order_id
   HAVING SUM(r.amount_pence) > (SELECT COALESCE(SUM(i.qty * i.unit_price_pence), 0)
                                 FROM order_items i WHERE i.order_id = r.order_id);
   ```

   This should return no rows. Any it does return point to duplicate refunds, or refunds covering something not in `order_items`, such as delivery.

Not run against your database.
