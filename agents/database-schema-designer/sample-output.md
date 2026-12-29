**The idea:** A *visit* is one trip to the shop, paid for once. Inside it is one *booking* per dog, and each booking lists the services done and the price charged that day.

## Tables

| Table | One row is | Links to |
|---|---|---|
| `owners` | one person | |
| `dogs` | one dog | |
| `dog_owners` | one person who brings one dog | `dogs`, `owners` |
| `groomers` | you or Priya | |
| `services` | one service and its price now | |
| `visits` | one trip, paid for once | `owners` |
| `bookings` | one dog, one groomer, one time | `visits`, `dogs`, `groomers` |
| `booking_services` | one service on one booking, at the price charged | `bookings`, `services` |

## Decisions to check

| You said | I designed | Why | If I am wrong |
|---|---|---|---|
| Everyone has their own number | Two people can share a number | Jon and Dana are both on 07700 900142. Searching it should show both | Add `UNIQUE` to `phone` |
| Each booking is for one dog | Kept, with a visit around the bookings | Mrs Achterberg brings two dogs and pays once | Nothing breaks: one dog is a visit with one booking |
| Full groom goes up to £49 on 1 February | Each booking keeps its own copy of the price | Old bookings still show £45, so you can answer "what did I pay in the summer?" | Nothing breaks: the copy just matches the current price |

**Decide this one:** if someone books in January for February, do they pay £45 or £49? The price is copied when the booking is made, so it would say £45 unless you change it.

## SQL

For PostgreSQL. It has not been run, so your nephew should try it on an empty database first.

```sql
CREATE TABLE owners (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL,
  phone text NOT NULL,          -- text keeps the leading 0; can be shared
  email text
);
CREATE INDEX owners_phone ON owners (phone);

CREATE TABLE dogs (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          text NOT NULL,
  breed         text,
  date_of_birth date,
  notes         text            -- "bites when you do his feet"
);

CREATE TABLE dog_owners (
  dog_id   bigint NOT NULL REFERENCES dogs (id),
  owner_id bigint NOT NULL REFERENCES owners (id),
  PRIMARY KEY (dog_id, owner_id)
);

CREATE TABLE groomers (
  id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE services (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL UNIQUE,
  price numeric(8,2) NOT NULL CHECK (price >= 0)   -- price now
);

CREATE TABLE visits (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner_id       bigint NOT NULL REFERENCES owners (id),  -- who booked
  paid_at        timestamptz,                             -- empty = not paid
  payment_method text CHECK (payment_method IN ('cash', 'card')),
  CHECK ((paid_at IS NULL) = (payment_method IS NULL))
);

CREATE TABLE bookings (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  visit_id   bigint NOT NULL REFERENCES visits (id),
  dog_id     bigint NOT NULL REFERENCES dogs (id),
  groomer_id bigint NOT NULL REFERENCES groomers (id),
  starts_at  timestamptz NOT NULL
);

CREATE TABLE booking_services (
  booking_id    bigint NOT NULL REFERENCES bookings (id),
  service_id    bigint NOT NULL REFERENCES services (id),
  price_charged numeric(8,2) NOT NULL CHECK (price_charged >= 0),
  PRIMARY KEY (booking_id, service_id)
);

INSERT INTO services (name, price) VALUES
  ('Full groom', 45.00), ('Bath', 25.00), ('Nail trim', 12.00);
```

The database refuses to delete an owner or dog that has history, so old records stay findable. It does not stop a groomer being double-booked. The app should warn about that.

## Your hardest case, as rows

Mrs Achterberg, Saturday 10am. You didn't say which groomer, so I used Priya.

**visits**

| id | owner | paid_at | payment_method |
|---|---|---|---|
| 1 | Mrs Achterberg | Sat | card *(example)* |

**bookings**

| id | visit_id | dog | groomer | starts_at |
|---|---|---|---|---|
| 1 | 1 | Biscuit | Priya | Sat 10:00 |
| 2 | 1 | Waffles | Priya | Sat 10:00 |

**booking_services**

| booking_id | service | price_charged |
|---|---|---|
| 1 | Full groom | 45.00 |
| 2 | Bath | 25.00 |
| 2 | Nail trim | 12.00 |

45 + 25 + 12 = £82, paid once.

Rufus is simpler: one dog, with two rows in `dog_owners`, one for Jon and one for Dana.

## A question answered

Who's in tomorrow, and with which groomer?

```sql
SELECT to_char(b.starts_at AT TIME ZONE 'Europe/London', 'HH24:MI') AS time,
       d.name AS dog, g.name AS groomer, d.notes
FROM bookings b
JOIN dogs d     ON d.id = b.dog_id
JOIN groomers g ON g.id = b.groomer_id
WHERE (b.starts_at AT TIME ZONE 'Europe/London')::date
    = (now() AT TIME ZONE 'Europe/London')::date + 1
ORDER BY b.starts_at, g.name;
```

Your other two also work. Last month's takings are the `price_charged` amounts on visits paid that month. Dogs not in for 8 weeks are those whose latest past booking is older than that.

Not included:
- **Cancellations and no-shows.** You didn't mention them, but a no-show would count as having been in. If you get many, ask for a `status` column on `bookings`.
- **Deposits or part payments.** Each visit is either paid or not.
- **Personal data.** You'll hold names, phones and emails, so the app needs a proper sign-in and backups. Don't store card numbers; "card" is enough.
