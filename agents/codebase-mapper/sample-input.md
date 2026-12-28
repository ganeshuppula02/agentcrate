I've just inherited this service from a team that left. I need to understand how it works, and my first task will be adding WhatsApp messages for the "delivered" status. Can you map it for me? This is the whole repo apart from the lockfile.

```
Procfile
README.md
config/channels.json
migrations/001_events.sql
package.json
src/channels/email.js
src/channels/slack.js
src/channels/sms.js
src/dispatcher.js
src/lib/db.js
src/lib/queue.js
src/lib/signature.js
src/main.js
src/migrate.js
src/routes.js
src/server.js
```

`README.md`

````markdown
# courier-notify

Sends delivery notifications to shoppers when a parcel changes status.

## Architecture

- `src/server.js` is the HTTP entry point. Carriers call `POST /webhooks/carrier`.
- Incoming events are pushed to a Redis queue (`REDIS_URL`).
- A separate worker process (`npm run worker`) pops events and sends email, SMS or Slack messages.

## Running

    npm install
    npm start
````

`package.json`

```json
{
  "name": "courier-notify",
  "version": "2.4.1",
  "type": "module",
  "scripts": {
    "start": "node src/main.js",
    "migrate": "node src/migrate.js"
  },
  "dependencies": {
    "fastify": "^5.2.0",
    "pg": "^8.13.0"
  }
}
```

`Procfile`

```
web: npm start
release: npm run migrate
```

`config/channels.json`

```json
{
  "delivered": ["email"],
  "out_for_delivery": ["email", "sms"],
  "exception": ["sms"]
}
```

`src/main.js`

```js
import Fastify from 'fastify';
import { registerRoutes } from './routes.js';
import { startDispatcher } from './dispatcher.js';

const app = Fastify({ logger: true });
registerRoutes(app);
await app.listen({ port: Number(process.env.PORT ?? 3000), host: '0.0.0.0' });
startDispatcher(app.log);
```

`src/server.js`

```js
import http from 'node:http';
import { enqueue } from './lib/queue.js';

http.createServer((req, res) => {
  if (req.method !== 'POST' || req.url !== '/webhooks/carrier') return res.writeHead(404).end();
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', async () => {
    await enqueue(JSON.parse(raw));
    res.writeHead(202).end();
  });
}).listen(process.env.PORT ?? 3000);
```

`src/routes.js`

```js
import { enqueue } from './lib/queue.js';
import { verifySignature } from './lib/signature.js';

export function registerRoutes(app) {
  app.get('/healthz', async () => ({ ok: true }));

  app.post('/webhooks/carrier', { preHandler: verifySignature }, async (req, reply) => {
    const { eventId, parcelId, status, recipient } = req.body;
    await enqueue({ eventId, parcelId, status, recipient });
    return reply.code(202).send();
  });
}
```

`src/dispatcher.js`

```js
import { readFile } from 'node:fs/promises';
import { claimNext, complete, release } from './lib/queue.js';

const rules = JSON.parse(await readFile(new URL('../config/channels.json', import.meta.url)));
const POLL_MS = 1000;

export function startDispatcher(log) {
  const tick = async () => {
    try {
      let event;
      while ((event = await claimNext())) await dispatch(event, log);
    } catch (err) {
      log.error(err);
    }
    setTimeout(tick, POLL_MS);
  };
  tick();
}

async function dispatch(event, log) {
  try {
    for (const name of rules[event.status] ?? []) {
      const channel = await import(`./channels/${name}.js`);
      await channel.send(event.recipient, event);
    }
    await complete(event.id);
  } catch (err) {
    log.error({ err, id: event.id }, 'send failed');
    await release(event.id);
  }
}
```

`src/lib/queue.js`

```js
import { pool } from './db.js';

export async function enqueue({ eventId, parcelId, status, recipient }) {
  await pool.query(
    `INSERT INTO events (carrier_event_id, parcel_id, status, recipient)
     VALUES ($1, $2, $3, $4) ON CONFLICT (carrier_event_id) DO NOTHING`,
    [eventId, parcelId, status, recipient],
  );
}

export async function claimNext() {
  const { rows } = await pool.query(
    `UPDATE events SET state = 'sending', attempts = attempts + 1
     WHERE id = (SELECT id FROM events WHERE state = 'queued' AND attempts < 5
                 ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 1)
     RETURNING *`,
  );
  return rows[0];
}

export const complete = (id) => pool.query(`UPDATE events SET state = 'sent' WHERE id = $1`, [id]);
export const release = (id) => pool.query(`UPDATE events SET state = 'queued' WHERE id = $1`, [id]);
```

`src/lib/db.js`

```js
import pg from 'pg';

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
```

`src/lib/signature.js`

```js
import { createHmac, timingSafeEqual } from 'node:crypto';

export async function verifySignature(req, reply) {
  const expected = createHmac('sha256', process.env.CARRIER_SECRET).update(JSON.stringify(req.body)).digest();
  const given = Buffer.from(req.headers['x-signature'] ?? '', 'hex');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return reply.code(401).send({ error: 'bad signature' });
  }
}
```

`src/channels/email.js`

```js
export async function send(recipient, event) {
  const res = await fetch('https://api.mailer.example/v1/send', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.MAILER_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ to: recipient.email, template: `parcel-${event.status}`, data: { parcel: event.parcel_id } }),
  });
  if (!res.ok) throw new Error(`mailer ${res.status}`);
}
```

`src/channels/sms.js`

```js
export async function send(recipient, event) {
  const res = await fetch('https://sms.example/messages', {
    method: 'POST',
    headers: { 'x-api-key': process.env.SMS_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({ to: recipient.phone, text: `Parcel ${event.parcel_id}: ${event.status.replaceAll('_', ' ')}` }),
  });
  if (!res.ok) throw new Error(`sms ${res.status}`);
}
```

`src/channels/slack.js`

```js
export async function send(recipient, event) {
  const res = await fetch(process.env.SLACK_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text: `Parcel ${event.parcel_id} is ${event.status}` }),
  });
  if (!res.ok) throw new Error(`slack ${res.status}`);
}
```

`src/migrate.js`

```js
import { readFile, readdir } from 'node:fs/promises';
import { pool } from './lib/db.js';

const dir = new URL('../migrations/', import.meta.url);
for (const file of (await readdir(dir)).sort()) {
  await pool.query(await readFile(new URL(file, dir), 'utf8'));
}
await pool.end();
```

`migrations/001_events.sql`

```sql
CREATE TABLE IF NOT EXISTS events (
  id bigserial PRIMARY KEY,
  carrier_event_id text NOT NULL UNIQUE,
  parcel_id text NOT NULL,
  status text NOT NULL,
  recipient jsonb NOT NULL,
  state text NOT NULL DEFAULT 'queued',
  attempts int NOT NULL DEFAULT 0
);
```

