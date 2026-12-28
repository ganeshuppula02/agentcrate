The clean file has 13 orders. Four rows need a decision from you before you load it: two Online dates and one Lisbon order number used twice. Your original `orders-march.csv` is unchanged.

`orders-march-clean.csv`

```csv
order_id,shop,order_date,customer,postcode,amount,currency,status,needs_review
B-1001,Boston,2026-03-17,Dana Whitlock,02118,84.50,USD,Shipped,
B-1002,Boston,2026-03-04,Marcus Oyelaran,02127,1250.00,USD,Shipped,
B-1003,Boston,2026-03-22,Ivy Chen,02118,46.00,USD,Shipped,
B-1004,Boston,2026-03-09,Theo Brandt,02130,46.00,USD,Returned,
L-2001,Lisbon,2026-03-17,Rita Fonseca,1100-148,89.90,EUR,Shipped,
L-2002,Lisbon,2026-03-04,Joao Meireles,1200-109,1250.00,EUR,Shipped,
L-2003,Lisbon,2026-03-28,Carla Pinto,1100-148,1310.50,EUR,Shipped,
L-2004,Lisbon,2026-03-11,Rita Fonseca,1100-148,89.90,EUR,Shipped,
L-2005,Lisbon,2026-03-12,Nuno Sardinha,1250-096,42.00,EUR,Shipped,order_id used twice with different amounts
L-2005,Lisbon,2026-03-12,Nuno Sardinha,1250-096,24.00,EUR,Shipped,order_id used twice with different amounts
W-3001,Online,,Priti Anand,02139,59.00,USD,Shipped,order_date ambiguous
W-3002,Online,,Sam Okafor,60614,75.25,USD,Pending,order_date ambiguous
W-3003,Online,2026-03-19,Lena Voss,94110,,,Cancelled,
```

`orders-march-changes.csv`

```csv
source_row,column,old_value,new_value,rule
2,order_date,03/17/2026,2026-03-17,month first
2,amount,$84.50,84.50,symbol to currency column; comma is thousands
3,order_date,03/04/2026,2026-03-04,month first
3,postcode,2127,02127,"leading zero restored, US ZIP has 5 digits"
3,amount,"$1,250",1250.00,symbol to currency column; comma is thousands
3,status,shipped,Shipped,capitalisation
4,order_date,03/22/2026,2026-03-22,month first
4,amount,$46.00,46.00,symbol to currency column; comma is thousands
4,status,SHIPPED,Shipped,capitalisation
5,(row),"B-1003,Boston,03/22/2026,Ivy Chen,02118,$46.00,SHIPPED",,removed: identical to row 4
6,order_date,03/09/2026,2026-03-09,month first
6,postcode,2130,02130,"leading zero restored, US ZIP has 5 digits"
6,amount,$46.00,46.00,symbol to currency column; comma is thousands
7,order_date,17/03/2026,2026-03-17,day first
7,amount,"€89,90",89.90,"symbol to currency column; dot is thousands, comma is decimal"
8,order_date,04/03/2026,2026-03-04,day first
8,amount,€1.250,1250.00,"symbol to currency column; dot is thousands, comma is decimal"
9,order_date,28/03/2026,2026-03-28,day first
9,amount,"€1.310,50",1310.50,"symbol to currency column; dot is thousands, comma is decimal"
9,status,shiped,Shipped,misspelling
10,order_date,11/03/2026,2026-03-11,day first
10,amount,"€89,90",89.90,"symbol to currency column; dot is thousands, comma is decimal"
11,order_date,12/03/2026,2026-03-12,day first
11,amount,"€42,00",42.00,"symbol to currency column; dot is thousands, comma is decimal"
12,order_date,12/03/2026,2026-03-12,day first
12,amount,"€24,00",24.00,"symbol to currency column; dot is thousands, comma is decimal"
13,(row),"order_id,shop,order_date,customer,postcode,amount,status",,removed: repeated header
14,order_date,03/05/2026,,blanked: order of day and month unknown
14,amount,$59.00,59.00,symbol to currency column; comma is thousands
15,order_date,04/03/2026,,blanked: order of day and month unknown
15,amount,$75.25,75.25,symbol to currency column; comma is thousands
16,amount,N/A,,placeholder to blank
17,(row),"TOTAL,,,,,3,164.30,",,"removed: total line, not an order"
all,currency,(new column),USD / EUR / blank,taken from the symbol in the raw amount
all,needs_review,(new column),note on rows 11 12 14 15,see decision table
```

## Summary

Rows: 16 in - 2 non-record rows - 1 duplicate = 13 out

| Column | Problem found | Rule applied | Evidence | Cells changed |
|---|---|---|---|---|
| order_date | Three date conventions | Boston: month first | 03/17 and 03/22 only work that way | 4 |
| order_date | | Lisbon: day first | 17/03 and 28/03 only work that way | 6 |
| order_date | | Online: slash dates left blank | No value proves the order | 2 |
| amount | Symbols, two number styles | Boston and Online: comma is thousands, dot is decimal | $84.50, $75.25 | 6 |
| amount | | Lisbon: dot is thousands, comma is decimal, so €1.250 is 1250.00 | €1.310,50 | 6 |
| amount | `N/A` placeholder | Blank | Order W-3003 is cancelled | 1 |
| postcode | Lost leading zero | Restored for 2127 and 2130 | Boston ZIP codes have 5 digits; 02118 is intact | 2 |
| status | `shipped`, `SHIPPED`, `shiped` | `Shipped` | Same word | 3 |
| currency | Mixed in with amount | New column, filled from the symbol | Raw amounts | New |
| needs_review | | New column | See below | New |

Totals of the clean file, not converted: USD 1,560.75 (Boston 1,426.50, Online 134.25) and EUR 2,806.30 (Lisbon).

**Do not reuse the old TOTAL of 3,164.30.** It adds dollars to euros, counts B-1003 twice, and matches the rows only if €1.250 is read as 1.25.

## Needs your decision

| Source row | Column | Raw value | Possible readings | What would settle it |
|---|---|---|---|---|
| 14 (W-3001) | order_date | 03/05/2026 | 5 March or 3 May | The order in the shop system, or the export's date setting |
| 15 (W-3002) | order_date | 04/03/2026 | 3 April or 4 March | Same. The file name does not help: either convention puts one of these two orders outside March |
| 11 and 12 (L-2005) | order_id, amount | €42,00 and €24,00 | One order with a mistyped amount, or two orders sharing a number | The Lisbon receipt. Both rows are kept, so the EUR total may be too high by 24.00 or 42.00 |

## Assumptions

- One row is one order, identified by `order_id`.
- `$` means US dollars, since the Boston and Online postcodes are US ZIP codes.
- `shiped` is a typo for `Shipped`.
- L-2001 and L-2004 (Rita Fonseca, €89,90 each) are separate orders: their IDs and dates differ.
