# Loans: data dictionary

**One row is:** one item borrowed by one member. **Identified by:** should be `loan_id`, but 1046 appears twice.

**Based on:** 9 sample rows and the owner's notes. The full sheet may contain other values.

*Told* = the owner said so. *Seen* = the rows show it. *Guess* = worked out from the name or pattern.

| Column | Meaning | Type and unit | Values seen | Blanks | Source |
|---|---|---|---|---|---|
| `loan_id` | Loan number | Whole number | 1041 to 1049; no 1047 | None | Told |
| `mem_no` | Member number | 4-digit code, keep the zeros | 6 members | None | Guess |
| `item` | What was borrowed | Text | 8 different items | None | Seen |
| `out` | Date borrowed | Day/month/year | 03/11/2026 to 19/12/2026 | None | Guess |
| `due` | Date it should come back, 7 days after `out` | Day/month/year | 10/11/2026 to 26/12/2026 | None | 7 days: Told, fits all 9 rows |
| `back` | Date it came back | Day/month/year | 09/11/2026 to 01/12/2026 | 4 rows, see below | Guess |
| `st` | Status | 1-letter code | O, R, L, X | None | Told, except X |
| `dep` | Deposit | Pounds | 15.00 to 30.00, and one 1500 | None | Told |
| `fee` | Charge for the loan | Pounds | 3.00 to 6.00, and one 300 | None | Guess |
| `tot` | `dep` plus `fee` | Pounds | 18.00 to 36.00, and one 1800 | None | Told |

## Codes

| Column | Code | Meaning | Rows | Source |
|---|---|---|---|---|
| `st` | R | Returned | 5 | Told |
| `st` | O | Out | 2 | Told |
| `st` | L | Lost | 1 | Told |
| `st` | X | **Unknown** | 1 | Not explained |

## Watch out

- **An empty `back` doesn't always mean the member still has it.** Of the 4 blanks, 2 are O, 1 is L (lost) and 1 is X. Check `st` as well.
- **`tot` isn't income.** It includes the deposit, which may be given back. For money earned, look at `fee`.
- **Dates are day first.** 03/11/2026 is 3 November. A spreadsheet with US settings may read it as 11 March.
- **Member numbers can lose their zeros.** 0072 may turn into 72 if the column isn't set to text.
- **R doesn't mean on time.** Loan 1042 came back 4 days late, with no sign of an extra charge.

## Rows that break the rules

| Row | Column | Found | Expected |
|---|---|---|---|
| 1046, Wallpaper steamer | `loan_id` | 1046 again | A number of its own. 1047 is missing, so perhaps that |
| 1045, Sander | `dep`, `fee`, `tot` | 1500, 300, 1800 | Pounds. Probably pence: 15.00, 3.00, 18.00 |
| 1046, Hedge trimmer | `tot` | 26.00 | 24.00 (20.00 + 4.00) |
| 1048, Hammer drill | `st` | X | O, R or L |

I haven't changed any of these.

## Ask the owner

These are for you to answer before the 8th:

1. What does X mean on loan 1048, and where is that hammer drill?
2. Is the deposit given back? Always, or not if something is late or lost? This decides what the library really earns and owes.
3. Is 1045 in pence? Until it's fixed, it will swamp any total.
4. Why is the hedge trimmer's total £2 too high: a typo, or an extra charge?
5. Should the wallpaper steamer be 1047? Is anything else filed under 1046?
6. Is the fee always 20% of the deposit? It is in all 9 rows.
7. Is there one hammer drill or several? Nothing in the sheet tells them apart.

**Personal data:** `mem_no` identifies people when matched to your members list, and the rows show what they borrowed and when. Check that only people who need the sheet can open it.
