Your colleague is right that fixing `/docs/*` turns all three tests green. It is not a five-minute job, though: five other changes hit this code, and the tests notice none of them. The worst is that **`/orders` loses its 100-row cap, and anyone can download every order.**

**Upgrade:** express 4.19.2 -> 5.1.0. **Verdict: ready after** the patch below and a newer Node in the Dockerfile.

| # | Breaking change | Hits this code at | Loud or silent | Effect if ignored | Fix |
|---|---|---|---|---|---|
| 1 | `req.query` is a getter, so changes to it are lost | `src/app.js:10`, read at `:15` | Silent | The cap and the default of 25 both vanish: `/orders` returns all 500 rows | Keep the limit in `res.locals` |
| 2 | Query parser is now "simple" | `src/app.js:15` | Silent | `filter[status]=open` is ignored, so shops see cancelled orders too | Set `query parser` to `extended` |
| 3 | `urlencoded()` defaults to `extended: false` | `src/app.js:5` | Silent | `contact[email]` is lost, `notified` is `null` | Pass `extended: true` |
| 4 | Needs Node 18 or later | `Dockerfile:1` (Node 16) | Silent | Installs with warnings and starts, but unsupported | `node:22-alpine`, same as your laptops |
| 5 | `req.body` is `undefined` when nothing was parsed | `src/app.js:20` | Silent until such a request | Cancelling with no body, or with JSON, returns 500 instead of 200 | `req.body ?? {}` |
| 6 | `*` in a path needs a name, and the value is an array | `src/app.js:24-25` | Loud | App crashes on start | Use a regular expression, which works in both versions |

If the route is renamed to `/docs/*splat` instead, `/docs/` with nothing after it returns 404; today it redirects.

**Does not apply** (searched `app.js`, `orders.js`, `server.js` and the test)

- **Removed methods:** no `app.del`, `req.param`, `res.sendfile`, `res.redirect('back')`, or old `res.send`/`res.json` argument orders.
- **Optional `?` in paths:** none used.
- **Rejected promises:** no handler is async.
- **`res.status()` range:** the only call is `404`, at line 28.
- **Also in the release notes:** no use of `express.static`, `res.clearCookie`, `res.vary`, `res.render` or `app.param`.

**Patch**

```diff
--- a/src/app.js
+++ b/src/app.js
@@ -2,26 +2,27 @@
 const { listOrders, cancelOrder } = require('./orders');
 
 const app = express();
-app.use(express.urlencoded());
+app.set('query parser', 'extended'); // reads filter[status]=open
+app.use(express.urlencoded({ extended: true })); // reads contact[email]=...
 
 // Anyone can call /orders, so never return more than 100 rows.
 function clampLimit(req, res, next) {
   const n = Number(req.query.limit) || 25;
-  req.query.limit = Math.min(n, 100);
+  res.locals.limit = Math.min(n, 100);
   next();
 }
 
 app.get('/orders', clampLimit, (req, res) => {
-  const { filter = {}, limit } = req.query;
-  res.json(listOrders({ status: filter.status, limit }));
+  const { filter = {} } = req.query;
+  res.json(listOrders({ status: filter.status, limit: res.locals.limit }));
 });
 
 app.post('/orders/:id/cancel', (req, res) => {
-  const { reason, contact = {} } = req.body;
+  const { reason, contact = {} } = req.body ?? {};
   res.json(cancelOrder(req.params.id, { reason, email: contact.email }));
 });
 
-app.get('/docs/*', (req, res) => {
+app.get(/^\/docs\/(.*)$/i, (req, res) => {
   res.redirect(`https://docs.quillpost.example/${req.params[0]}`);
 });
 
--- a/package.json
+++ b/package.json
@@ -7,6 +7,6 @@
     "test": "node --test"
   },
   "dependencies": {
-    "express": "^4.19.2"
+    "express": "^5.1.0"
   }
 }
--- a/Dockerfile
+++ b/Dockerfile
@@ -1,4 +1,4 @@
-FROM node:16-alpine
+FROM node:22-alpine
 WORKDIR /app
 COPY package*.json ./
 RUN npm ci --omit=dev
--- a/test/app.test.js
+++ b/test/app.test.js
@@ -22,3 +22,31 @@
   const res = await fetch(`${base}/docs/api/orders`, { redirect: 'manual' });
   assert.equal(res.headers.get('location'), 'https://docs.quillpost.example/api/orders');
 });
+
+test('never returns more than 100 orders', async () => {
+  const rows = await (await fetch(`${base}/orders?limit=100000`)).json();
+  assert.equal(rows.length, 100);
+});
+
+test('returns 25 orders when no limit is given', async () => {
+  const rows = await (await fetch(`${base}/orders`)).json();
+  assert.equal(rows.length, 25);
+});
+
+test('filters orders by status', async () => {
+  const rows = await (await fetch(`${base}/orders?filter[status]=cancelled&limit=50`)).json();
+  assert.equal(rows.length, 50);
+  assert.ok(rows.every((o) => o.status === 'cancelled'));
+});
+
+test('cancel passes on the contact email', async () => {
+  const body = new URLSearchParams({ reason: 'damaged', 'contact[email]': 'shop@example.com' });
+  const res = await fetch(`${base}/orders/7/cancel`, { method: 'POST', body });
+  assert.equal((await res.json()).notified, 'shop@example.com');
+});
+
+test('cancel works without a request body', async () => {
+  const res = await fetch(`${base}/orders/7/cancel`, { method: 'POST' });
+  assert.equal(res.status, 200);
+  assert.deepEqual(await res.json(), { id: '7', status: 'cancelled', notified: null });
+});
```

Create the lockfile with `npm install express@5.1.0`; don't edit it by hand.

`extended` keeps your shops' URLs and form working, at a cost: nested input is accepted from anyone, so treat `filter` and `contact` as untrusted.

**Proof** (run in scratch copies on Node 22)

| Code | Express | Tests |
|---|---|---|
| Original | 4.19.2 | 3 of 3 pass |
| Only `/docs/*` fixed | 5.1.0 | 3 of 3 pass; with the new tests, 3 of 8 |
| Patched | 4.19.2 | 8 of 8 pass |
| Patched | 5.1.0 | 8 of 8 pass |

| Request | Express 4 | Express 5, only `/docs/*` fixed | Express 5, patched |
|---|---|---|---|
| `/orders?limit=100000` | 100 rows | **500 rows** | 100 rows |
| `/orders` | 25 rows | **500 rows** | 25 rows |
| `/orders?filter[status]=open&limit=50` | 0 cancelled | **10 cancelled** | 0 cancelled |
| Cancel with `contact[email]` | email passed on | **`null`** | email passed on |
| Cancel with no body | 200 | **500** | 200 |

On Node 16.20.2, installing 5.1.0 gave only "Unsupported engine" warnings and `/orders` answered, so the Dockerfile problem won't announce itself. I did not build the Docker image.

**Rollout**

1. Ship the `app.js` and test changes on Express 4. They behave the same there.
2. Ship Node 22 in the Dockerfile. Check for other places that set Node, such as CI or hosting; I saw none.
3. Bump Express.
4. Watch the size of `/orders` responses, 500s on cancel, and the share of cancellations with `notified: null`.
5. To roll back, revert only the bump. The rest can stay.

**An older bug, not fixed here:** `/orders?limit=-1` returns 499 rows on both versions, because negative numbers pass the cap. It defeats the same protection, so fix it soon: `Math.min(Math.max(n, 1), 100)`.

**Sources**

- Your migration notes: all six rows. I could not open the official guide, so compare against it once: [Migrating to Express 5](https://expressjs.com/en/guide/migrating-5.html).
- [Express 5.1.0 release history](https://github.com/expressjs/express/blob/v5.1.0/History.md): confirms rows 2, 3 and 5, and supplied the extra items under "Does not apply".
- The npm registry entry for 5.1.0 confirms Node 18 or later. It also lists 5.3.0 as the newest release; I kept to your target.
