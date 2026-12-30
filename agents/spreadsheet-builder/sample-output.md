**Two things before you share anything:**
- **Don't put the reason for a concession in this sheet, or share it with the whole choir.** Everyone would see that Callum lost his job, and who owes money. Hiding a column doesn't protect it. I've left the column out. Keep this sheet to yourself, and tell people their own balance privately.
- **Your numbers don't add up.** 15 full + 10 concession = 25, not 24. The total is also not £1,440, because concessions pay £40. It is £1,260 with 15 full and 9 concession, or £1,240 with 14 and 10. The sheet has a check cell for this.

**Works in:** Google Sheets and Excel. **Tabs:** Settings, Members

## 1. Paste this
Tab "Settings", click cell A1, paste:
```
Setting	Value
Full rate	60
Concession rate	40
Due date	2027-01-31
Number of members	24

Total expected	
Total paid	
Still to come in	
Number late	
Members check	
```

Tab "Members", click cell A1, paste:
```
Name	Rate	Payment 1	Payment 2	Payment 3	Fee	Paid	Owes	Status
Bernadette	Full	60						
Callum	Concession	20						
Yusuf	Full	20	20					
Moira	Concession	50						
```

## 2. Add these formulas
| Tab | Cell | Formula | Copy down to |
|---|---|---|---|
| Members | F2 | `=IF(A2="","",IF(B2="Full",Settings!$B$2,IF(B2="Concession",Settings!$B$3,"Check rate")))` | F200 |
| Members | G2 | `=IF(A2="","",SUM(C2:E2))` | G200 |
| Members | H2 | `=IF(A2="","",F2-G2)` | H200 |
| Members | I2 | `=IF(A2="","",IF(H2<0,"Overpaid",IF(H2=0,"Paid",IF(TODAY()>Settings!$B$4,"Late","Owes"))))` | I200 |
| Settings | B7 | `=SUM(Members!F2:F200)` | |
| Settings | B8 | `=SUM(Members!G2:G200)` | |
| Settings | B9 | `=SUMIF(Members!H2:H200,">0")` | |
| Settings | B10 | `=COUNTIF(Members!I2:I200,"Late")` | |
| Settings | B11 | `=IF(COUNTA(Members!A2:A200)=B5,"OK","Members listed: "&COUNTA(Members!A2:A200)&", expected: "&B5)` | |

## 3. Check it works
Up to 31 January 2027, with these four people:

| Row | By hand | Sheet should show |
|---|---|---|
| Bernadette | 60 − 60 = 0 | Owes 0, Paid |
| Callum | 40 − 20 = 20 | Owes 20, "Owes" |
| Yusuf | 60 − (20 + 20) = 20 | Owes 20, "Owes" |
| Moira | 40 − 50 = −10 | Owes −10, "Overpaid" |
| Settings B7, B8 | 60 + 40 + 60 + 40; 60 + 20 + 40 + 50 | 200; 170 |
| Settings B9 | 20 + 20 | 40 |
| Settings B11 | 4 people so far, 24 expected | "Members listed: 4, expected: 24" |

From 1 February, Callum and Yusuf change to "Late" by themselves.

**How to use it:**
- Type only in Members columns A to E, and in Settings B2 to B5. The rest are formulas.
- Type the rate exactly as "Full" or "Concession". Anything else shows "Check rate" and an error, so you'll notice.
- Add the other members below Moira. B11 turns to "OK" when all 24 are in.

**Not possible or assumed:**
- Formulas can't send emails. Sort by Status and message the late ones yourself.
- Moira's £10 is not taken off the "Still to come in" total. Ask if she'd like it back or kept for next term.
- Worked out by hand, not run in a spreadsheet. Try it in a new file first.
