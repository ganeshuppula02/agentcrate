I need net revenue by region for Q3 2026 (item sales minus refunds, in pounds), excluding cancelled orders and our internal test accounts. We're in London and finance works in London time. My draft came back completely empty, and when I deleted the internal accounts line the numbers were far too high. Postgres 16.

```sql
CREATE TABLE customers (id int PRIMARY KEY, name text NOT NULL, region text);          -- region can be null
CREATE TABLE orders (id int PRIMARY KEY, customer_id int NOT NULL REFERENCES customers(id),
                     status text NOT NULL,          -- 'paid', 'shipped', 'cancelled'
                     placed_at timestamptz NOT NULL);
CREATE TABLE order_items (id int PRIMARY KEY, order_id int NOT NULL REFERENCES orders(id),
                          qty int NOT NULL, unit_price_pence int NOT NULL);
CREATE TABLE refunds (id int PRIMARY KEY, order_id int NOT NULL REFERENCES orders(id),
                      amount_pence int NOT NULL, refunded_at timestamptz NOT NULL);
CREATE TABLE internal_accounts (email text NOT NULL, customer_id int);                 -- null until the person signs up
```

My draft:

```sql
SELECT c.region, SUM(i.qty * i.unit_price_pence - r.amount_pence) / 100 AS net_revenue
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN order_items i ON i.order_id = o.id
LEFT JOIN refunds r ON r.order_id = o.id
WHERE o.status <> 'cancelled'
  AND o.placed_at BETWEEN '2026-07-01' AND '2026-09-30'
  AND c.id NOT IN (SELECT customer_id FROM internal_accounts)
GROUP BY c.region;
```

Some rows to test with:

| customers | id | name | region |
|---|---|---|---|
| | 1 | Bramble Ltd | North |
| | 2 | Coldwell & Co | South |
| | 3 | QA Robot | North |

| orders | id | customer_id | status | placed_at (UTC) |
|---|---|---|---|---|
| | 501 | 1 | shipped | 2026-07-14 10:00 |
| | 502 | 2 | paid | 2026-09-30 15:20 |
| | 503 | 2 | cancelled | 2026-08-02 09:00 |
| | 504 | 3 | paid | 2026-08-11 12:00 |
| | 505 | 1 | paid | 2026-06-30 23:30 |

| order_items | id | order_id | qty | unit_price_pence |
|---|---|---|---|---|
| | 1 | 501 | 1 | 30000 |
| | 2 | 501 | 2 | 10000 |
| | 3 | 502 | 1 | 8050 |
| | 4 | 503 | 1 | 99900 |
| | 5 | 504 | 1 | 100 |
| | 6 | 505 | 3 | 2500 |

| refunds | id | order_id | amount_pence | refunded_at (UTC) |
|---|---|---|---|---|
| | 1 | 501 | 5000 | 2026-07-20 11:00 |
| | 2 | 501 | 2500 | 2026-10-03 09:00 |

| internal_accounts | email | customer_id |
|---|---|---|
| | qa@example.com | 3 |
| | newstarter@example.com | null |
