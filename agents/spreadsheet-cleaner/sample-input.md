Can you clean this up so I can load it into our reporting tool? It's three shops' order exports that someone pasted together (Boston, Lisbon and our Online store). I need dates as YYYY-MM-DD, plain numbers in the amount column, and the duplicates taken out. File is `orders-march.csv`:

```csv
order_id,shop,order_date,customer,postcode,amount,status
B-1001,Boston,03/17/2026,Dana Whitlock,02118,$84.50,Shipped
B-1002,Boston,03/04/2026,Marcus Oyelaran,2127,"$1,250",shipped
B-1003,Boston,03/22/2026,Ivy Chen,02118,$46.00,SHIPPED
B-1003,Boston,03/22/2026,Ivy Chen,02118,$46.00,SHIPPED
B-1004,Boston,03/09/2026,Theo Brandt,2130,$46.00,Returned
L-2001,Lisbon,17/03/2026,Rita Fonseca,1100-148,"€89,90",Shipped
L-2002,Lisbon,04/03/2026,Joao Meireles,1200-109,€1.250,Shipped
L-2003,Lisbon,28/03/2026,Carla Pinto,1100-148,"€1.310,50",shiped
L-2004,Lisbon,11/03/2026,Rita Fonseca,1100-148,"€89,90",Shipped
L-2005,Lisbon,12/03/2026,Nuno Sardinha,1250-096,"€42,00",Shipped
L-2005,Lisbon,12/03/2026,Nuno Sardinha,1250-096,"€24,00",Shipped
order_id,shop,order_date,customer,postcode,amount,status
W-3001,Online,03/05/2026,Priti Anand,02139,$59.00,Shipped
W-3002,Online,04/03/2026,Sam Okafor,60614,$75.25,Pending
W-3003,Online,2026-03-19,Lena Voss,94110,N/A,Cancelled
TOTAL,,,,,"3,164.30",
```
