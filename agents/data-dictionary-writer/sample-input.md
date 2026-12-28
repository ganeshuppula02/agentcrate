I'm leaving on the 8th and someone new takes over our tool library spreadsheet (people borrow drills, ladders etc). Can you write up what all the columns mean so they're not stuck? This is a bit of the Loans sheet:

```
loan_id,mem_no,item,out,due,back,st,dep,fee,tot
1041,0072,Hammer drill,03/11/2026,10/11/2026,09/11/2026,R,20.00,4.00,24.00
1042,0115,Step ladder,05/11/2026,12/11/2026,16/11/2026,R,15.00,3.00,18.00
1043,0072,Tile cutter,07/11/2026,14/11/2026,,L,25.00,5.00,30.00
1044,0208,Pressure washer,14/11/2026,21/11/2026,20/11/2026,R,30.00,6.00,36.00
1045,0031,Sander,18/11/2026,25/11/2026,,O,1500,300,1800
1046,0115,Hedge trimmer,21/11/2026,28/11/2026,27/11/2026,R,20.00,4.00,26.00
1046,0140,Wallpaper steamer,24/11/2026,01/12/2026,01/12/2026,R,15.00,3.00,18.00
1048,0208,Hammer drill,12/12/2026,19/12/2026,,X,20.00,4.00,24.00
1049,0099,Post hole digger,19/12/2026,26/12/2026,,O,25.00,5.00,30.00
```

What I know off the top of my head:
- st is the status: O = out, R = returned, L = lost. just those three
- loan_id is unique, one per loan
- loans are always a week
- dep is the deposit, in pounds. tot is deposit plus fee
- if back is empty they've still got it
