**I would not sign this off yet.** The totals agree only because the errors cancel: 1,032.40 of differences one way and 1,032.40 the other.

Result: not reconciled. 5 exceptions worth 2,064.80; net difference 0.00.

**Control totals** (header rows left out)

| | A: Ledger receipts | B: Bank credits |
|---|---|---|
| Rows | 11 | 12 |
| Total | 8,763.55 | 8,763.55 |
| Matched rows | 8 | 9 |
| Matched value | 7,281.15 | 7,281.15 |
| In exceptions | 3 rows, 1,482.40 | 3 rows, 1,482.40 |

**Exceptions (largest first)**

| # | Type | A ref | A amount | B ref | B amount | A minus B | Likely cause | Next step |
|---|---|---|---|---|---|---|---|---|
| 1 | Only in B | - | - | Line 11, Quayside Books, 24 Jun | 880.00 | -880.00 | Receipt not posted; no such customer in the June ledger | Find the invoice or remittance for Quayside Books |
| 2 | Probable timing | INV-2051, Alder Homes, 30 Jun | 730.00 | - | - | 730.00 | Posted on the last day of June, so it may have cleared in July | Look for 730.00 on the July statement |
| 3 | Possible duplicate | INV-2046, Otter Cafe, 8 Jun | 212.40 | - | - | 212.40 | Same customer, date and amount as INV-2045, but only one bank credit. Either posted twice or one invoice is unpaid | Check whether both invoices are real, and which one the 9 Jun credit paid |
| 4 | Only in B | - | - | Line 12, TFR 7719, 26 Jun | 152.40 | -152.40 | Unknown; "TFR" suggests a transfer, so it may not be a customer receipt | Ask the bank or treasury for the sender of 7719 |
| 5 | Amount difference | INV-2042, Pike & Rowe | 540.00 | Line 2, "PIKE ROWE 2042" | 450.00 | 90.00 | Possibly swapped digits (540 / 450), or a short payment | Compare the invoice with the customer's remittance |

**Bridge**

| | |
|---|---|
| Total A | 8,763.55 |
| - only in A (730.00 + 212.40) | -942.40 |
| + only in B (880.00 + 152.40) | +1,032.40 |
| - amount differences (INV-2042) | -90.00 |
| **= Total B** | **8,763.55** |

**Matches**

| Pass | A ref(s) | B ref(s) | Amount | Days apart |
|---|---|---|---|---|
| 1. Reference and amount | INV-2041 Harrow Dental | Line 1 | 1,280.00 | 1 |
| 1. Reference and amount | INV-2050 Kestrel Print | Line 9 | 90.00 | 1 |
| 2. Party and amount | INV-2043 Lumen Studio | Line 3 | 315.50 | 1 |
| 2. Party and amount | INV-2044 Castle Vets | Line 4 | 860.00 | 3 (over a weekend) |
| 2. Party and amount | INV-2045 Otter Cafe | Line 5 | 212.40 | 1 |
| 2. Party and amount | INV-2047 Marsh Legal | Line 6 | 1,975.00 | 1 |
| 2. Party and amount | INV-2048 Fenn Cycles | Line 7 | 148.25 | 3 (over a weekend) |
| 3. One to many | INV-2049 Dray Logistics | Lines 8 + 10 | 2,400.00 (2 × 1,200.00) | 1 and 7 |

- **Otter Cafe:** the bank line gives no invoice number, so the open item could be INV-2045 instead of INV-2046.
- **Dray Logistics:** accepted because the bank lines are labelled PT1 and PT2 and add up exactly. The ledger shows the full 2,400.00 on 15 June, a week before the second half arrived.

**Rules used:** key is the invoice number where the bank shows one, otherwise customer name (ignoring case, "LTD", "LLP" and "&") plus amount. Date window: bank 0 to 3 days after ledger, or up to 7 days for labelled part payments. Tolerance: 0.00. Period: 1 to 30 June 2026 on both sides.
