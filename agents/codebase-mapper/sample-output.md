# courier-notify in one paragraph

courier-notify tells shoppers by email or SMS when a carrier reports a new parcel status. It runs as **one Node process** that does two jobs: it receives carrier webhooks and saves them to a Postgres table, and once a second it checks that table and sends whatever is waiting. The README describes a different design, with Redis and a separate worker, that does not match this code.

```
carrier -> POST /webhooks/carrier -> events table (Postgres)
           [web process]                  |
                                          v
           [same process] dispatcher -> config/channels.json -> email | sms
```

## Entry points

| Starts from | File | What it does |
|---|---|---|
| `Procfile` `web: npm start` -> `package.json` `start` | `src/main.js` | Starts the web server, then the dispatcher |
| `Procfile` `release: npm run migrate` -> `package.json` `migrate` | `src/migrate.js` | Runs every file in `migrations/` |

## Parts

| Part | Files | Job | Depends on |
|---|---|---|---|
| Webhook | `src/routes.js`, `src/lib/signature.js` | Check the signature, save the event | Queue |
| Queue | `src/lib/queue.js`, `src/lib/db.js` | Add, claim, complete and release events | Postgres |
| Dispatcher | `src/dispatcher.js` | Pick up events and choose channels | Queue, rules, channels |
| Rules | `config/channels.json` | Which channels each status uses | Nothing |
| Channels | `src/channels/*.js` | One file per channel, each exporting `send(recipient, event)` | Outside services |
| Database setup | `src/migrate.js`, `migrations/001_events.sql` | Create the `events` table | Postgres |

## Main flows

1. **Receive an event:** `POST /webhooks/carrier` (`src/routes.js:registerRoutes`) -> `src/lib/signature.js:verifySignature` -> `src/lib/queue.js:enqueue` -> row in `events` with state `queued` -> reply 202. A repeated `eventId` is ignored.
2. **Send messages:** `src/dispatcher.js:startDispatcher` -> `src/lib/queue.js:claimNext` (state `sending`, attempts + 1) -> `src/dispatcher.js:dispatch` -> look up the status in `config/channels.json` -> import `src/channels/<name>.js` -> `send` for each channel in order -> `complete` (state `sent`).
3. **When a send fails:** `dispatch` catches the error -> `src/lib/queue.js:release` (back to `queued`) -> claimed again, up to 5 attempts in total. **Every channel for that event runs again**, including ones that already worked.

## State and outside services

| What | Used for | Opened in | Configured by |
|---|---|---|---|
| Postgres, table `events` | The queue and its history | `src/lib/db.js:pool` | `DATABASE_URL` |
| Email service | Email, template `parcel-<status>` | `src/channels/email.js:send` | `MAILER_KEY` |
| SMS service | Text messages | `src/channels/sms.js:send` | `SMS_KEY` |
| Slack webhook | Nothing now; no status uses it | `src/channels/slack.js:send` | `SLACK_WEBHOOK_URL` |

`CARRIER_SECRET` (`src/lib/signature.js`) and `PORT` (`src/main.js`) are also read.

## Docs versus code

| The docs say | The code does | Evidence |
|---|---|---|
| `src/server.js` is the HTTP entry point | `src/main.js` is | `package.json:scripts.start` |
| Events go to a Redis queue (`REDIS_URL`) | They go to a Postgres table; no Redis package is listed and nothing reads `REDIS_URL` | `src/lib/queue.js:enqueue`, `package.json:dependencies` |
| A separate worker runs with `npm run worker` | No such script; the web process does the sending | `package.json:scripts`, `src/main.js` |
| Sends email, SMS or Slack | Slack is in no rule | `config/channels.json` |
| Run `npm install`, then `npm start` | You also need `npm run migrate` first, or there is no table | `Procfile`, `migrations/001_events.sql` |

## Where to change things

| To do this | Start here | Watch out for |
|---|---|---|
| **Add WhatsApp for "delivered"** | See the steps below | One failing channel repeats the others |
| Change which channels a status uses | `config/channels.json` | Read once at start, so restart. A status that is not listed is marked `sent` with no message |
| Change email wording | The email service; only the template name is in this repo | A new status needs a template called `parcel-<status>` |
| Change retries | `src/dispatcher.js`, `src/lib/queue.js:claimNext` | Retries have no delay, so a short outage can use up all 5. The event then stays `queued` and is never sent |
| Accept a new webhook field | `src/routes.js`, `enqueue`, a new migration | Every migration runs on every release, so it must be safe to repeat |
| Fix rejected webhooks (401) | `src/lib/signature.js:verifySignature` | It signs a re-created copy of the JSON, not the original bytes, so a carrier that formats JSON differently is rejected (inferred from `JSON.stringify(req.body)`) |

### Your first task: WhatsApp for "delivered"

1. **Create `src/channels/whatsapp.js`** exporting `send(recipient, event)`. Copy the shape of `src/channels/sms.js`: use `recipient.phone` and `event.parcel_id`, and throw if the reply is not OK. The dispatcher finds it by file name, so there is nothing to register.
2. **Change `config/channels.json`** to `"delivered": ["email", "whatsapp"]`. The name must match the file exactly.
3. **Add the new API key** to the environment, then deploy or restart.

**Settle these two points first:**

- **Duplicate emails.** If WhatsApp fails, the event is retried and the email goes out again, up to 5 times. To prevent it, record which channels have succeeded for each event, which means a new column or table and a change in `dispatch`.
- **Missing phone numbers.** "Delivered" only uses email today, so nothing shows that carriers send a phone number for it. Look at `recipient` in recent `delivered` rows. If the number can be missing, have `whatsapp.js` skip that person instead of throwing.

## Not reached, not read, not sure

- **`src/server.js`:** not reached from any entry point I found. Don't start it: it accepts webhooks without checking the signature.
- **`src/channels/slack.js`:** not used by the current rules, but adding `"slack"` to the config would switch it on. It is dormant, not dead.
- **Events stuck in `sending`:** if the process stops in the middle of a send, I found nothing that puts the event back in the queue (inferred from `claimNext`, which only picks `queued`).
- **Not seen:** the lockfile, production settings, and the format carriers really send. The listing contains no tests or CI config.
- I read the code and did not run it.
