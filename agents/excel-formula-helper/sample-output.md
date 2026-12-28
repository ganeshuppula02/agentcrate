**Fix first:** Sam's end time in **D7** is typed `12.00` with a dot. Excel reads that as the number 12, not noon, and Sam would get **16 hours** instead of 4 with no error. Retype it as `12:00`.

**1. Hours per shift.** Put this in **F2**, then fill down to F7:

```
=ROUND(MOD(D2-C2,1)*1440-E2,0)/60
```

Format column F as Number, 2 decimal places. It may still be set to a time from your earlier try.

**2. Summary.** Type `Name`, `Hours`, `Pay` in H1, I1, J1, and Maya, Jon, Sam in H2 to H4.

Put this in **I2**, then fill down to I4 (format as Number, 2 decimal places):

```
=SUMIF(A:A,H2,F:F)
```

Put this in **J2**, then fill down to J4 (format as Currency):

```
=ROUND(I2*12.5,2)
```

Works in: any Excel including 2019, and Google Sheets.

**How it works**
- `D2-C2`: end minus start. Excel counts times as parts of a day.
- `MOD(…,1)`: makes shifts that pass midnight come out right.
- `*1440`: turns that into minutes (1,440 in a day).
- `-E2`: takes off the break, already in minutes.
- `ROUND(…,0)/60`: tidies to whole minutes, then turns them into hours.
- `SUMIF`: adds up column F wherever column A has that person's name.

**Check it on your data** (worked out by hand, not run in a spreadsheet; Sam's time corrected)

| Person | Shifts | Hours | Pay |
|---|---|---|---|
| Maya | 7.5 + 4.5 + 4.75 | **16.75** | £209.38 |
| Jon | 7.5 + 7 | **14.5** | £181.25 |
| Sam | 4 | **4** | £50.00 |

Jon matches your paper total. **Maya is 16.75, not 17.** The difference is exactly her 15-minute break on 7 November, so it was probably missed or rounded on paper.

**Why yours went wrong:** the break is in minutes, but Excel took `-E2` as 30 *days*. That made a negative time, which Excel shows as ######.

**If a number looks wrong:** a shift showing far too many hours usually means a time typed with a dot or an end time left blank.

This takes breaks off as unpaid, as your own totals did. Check your break and pay rules with whoever runs payroll.
