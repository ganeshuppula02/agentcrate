Please take our orders API at Quillpost (we sell stationery to shops) from Express 4 to 5. The lockfile has 4.19.2; the target is 5.1.0. A colleague tried it last month and said "only the `/docs/*` route blew up, once that's fixed all three tests are green, so it's a five-minute job". Is that right? Please give me the list of what affects us and the patch.

`src/app.js`

```js
const express = require('express');
const { listOrders, cancelOrder } = require('./orders');

const app = express();
app.use(express.urlencoded());

// Anyone can call /orders, so never return more than 100 rows.
function clampLimit(req, res, next) {
  const n = Number(req.query.limit) || 25;
  req.query.limit = Math.min(n, 100);
  next();
}

app.get('/orders', clampLimit, (req, res) => {
  const { filter = {}, limit } = req.query;
  res.json(listOrders({ status: filter.status, limit }));
});

app.post('/orders/:id/cancel', (req, res) => {
  const { reason, contact = {} } = req.body;
  res.json(cancelOrder(req.params.id, { reason, email: contact.email }));
});

app.get('/docs/*', (req, res) => {
  res.redirect(`https://docs.quillpost.example/${req.params[0]}`);
});

app.use((req, res) => res.status(404).json({ error: 'not found' }));

module.exports = app;
```

`src/orders.js`

```js
const orders = Array.from({ length: 500 }, (_, i) => ({
  id: String(i + 1),
  status: i % 5 === 0 ? 'cancelled' : 'open',
}));

exports.listOrders = ({ status, limit }) =>
  orders.filter((o) => !status || o.status === status).slice(0, limit);

exports.cancelOrder = (id, { reason, email }) => ({ id, status: 'cancelled', reason, notified: email ?? null });
```

`test/app.test.js`

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

let base, server;
test.before(() => new Promise((done) => {
  server = app.listen(0, () => { base = `http://localhost:${server.address().port}`; done(); });
}));
test.after(() => server.close());

test('lists orders with a limit', async () => {
  const rows = await (await fetch(`${base}/orders?limit=10`)).json();
  assert.equal(rows.length, 10);
});

test('cancels an order', async () => {
  const res = await fetch(`${base}/orders/7/cancel`, { method: 'POST', body: new URLSearchParams({ reason: 'damaged' }) });
  assert.deepEqual(await res.json(), { id: '7', status: 'cancelled', reason: 'damaged', notified: null });
});

test('redirects old docs links', async () => {
  const res = await fetch(`${base}/docs/api/orders`, { redirect: 'manual' });
  assert.equal(res.headers.get('location'), 'https://docs.quillpost.example/api/orders');
});
```

`package.json`

```json
{
  "name": "orders-api",
  "version": "3.8.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "test": "node --test"
  },
  "dependencies": {
    "express": "^4.19.2"
  }
}
```

`Dockerfile`

```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
CMD ["npm", "start"]
```

`server.js` only calls `require('./src/app').listen(process.env.PORT)`. Our laptops run Node 22. Shops call the API with URLs like `/orders?filter[status]=open&limit=50`, and the cancel form posts `reason` and `contact[email]`.

My notes from the Express 5 migration guide, in case you can't open it:

- Needs Node 18 or later.
- Removed: `app.del()`, `req.param(name)`, `res.send(body, status)`, `res.redirect('back')`, `res.sendfile()`.
- Path syntax: `*` must have a name, as in `/*splat`; the captured value is an array of path segments. `?` for optional is replaced by braces.
- Rejected promises in handlers go to the error handler by themselves.
- `express.urlencoded()`: `extended` is now `false` by default.
- `req.body` is `undefined` when no body was parsed; it used to be `{}`.
- `req.query` is a getter and can no longer be assigned; the default query parser is now "simple" instead of "extended".
- `res.status()` accepts only integers from 100 to 999.
