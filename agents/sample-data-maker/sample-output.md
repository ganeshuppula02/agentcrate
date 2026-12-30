- **I haven't used your real guest.** Please take that row out of any test files, even if they are a regular.
- **Two rules clash with the rest.** 30% of 12 is 3.6 bookings, so I made 4 (33%): two guests with two bookings each. And `cancelled_on` can't be filled for every row when only a quarter are cancelled, so it's empty for the other 9.
- **No Gmail address.** A made-up one could belong to a stranger, who would get your emails. Change row GH-9001 to your own address to see the confirmation arrive.

```csv
booking_id,guest_name,email,phone,room,check_in,nights,check_out,rate,total,status,cancelled_on
GH-9001,Imran Whitcombe,imran.whitcombe@example.com,07700 900101,Garden,2027-03-01,1,2027-03-02,85,85,confirmed,
GH-9002,Siobhán O'Dowd,siobhan.odowd@example.com,07700 900102,Loft,2027-03-06,2,2027-03-08,110,220,confirmed,
GH-9003,Chidi Ferncastle,chidi.ferncastle@example.org,07700 900103,Harbour,2027-03-28,7,2027-04-04,140,980,confirmed,
GH-9004,"Tolland, Bea",bea.tolland@example.com,07700 900104,Garden,2027-04-02,3,2027-04-05,85,255,pending,
GH-9005,Imran Whitcombe,imran.whitcombe@example.com,07700 900101,Harbour,2027-04-09,2,2027-04-11,140,280,confirmed,
GH-9006,Wen Li Harcourt,wenli.harcourt@example.org,07700 900105,Loft,2027-04-15,4,2027-04-19,110,440,cancelled,2027-04-14
GH-9007,Gwenllian Pryce-Abara,gwenllian.pryceabara@example.com,07700 900106,Garden,2027-04-23,5,2027-04-28,85,425,confirmed,
GH-9008,Siobhán O'Dowd,siobhan.odowd@example.com,07700 900102,Loft,2027-04-30,3,2027-05-03,110,330,pending,
GH-9009,Marek Dunmore,marek.dunmore@example.org,07700 900107,Harbour,2027-05-07,2,2027-05-09,140,280,cancelled,2027-03-19
GH-9010,Asha Kettleby,asha.kettleby@example.com,07700 900108,Garden,2027-05-14,6,2027-05-20,85,510,pending,
GH-9011,Jo Li,jo.li@example.com,07700 900109,Loft,2027-05-21,1,2027-05-22,110,110,cancelled,2027-05-01
GH-9012,Tobias Oyelowo-Finch,tobias.oyelowofinch@example.org,07700 900110,Harbour,2027-05-31,4,2027-06-04,140,560,confirmed,
```

## Checked
| Rule | Result |
|---|---|
| Rows, unique IDs | 12, all different |
| Status | 6 confirmed, 3 pending, 3 cancelled |
| Check-in 1 March to 31 May 2027 | First 1 March, last 31 May |
| Nights | From 1 to 7, and check-out matches in every row |
| Total = nights × rate | Correct in all 12, adding up to £4,475 |
| `cancelled_on` before check-in | All 3 |
| Returning guests | 4 bookings: 9001 and 9005, 9002 and 9008 |

**Edge cases:**
- 9002: accent and apostrophe
- 9003, 9008 and 9012: stay crosses a month end
- 9004: comma inside a quoted name
- 9006: cancelled the day before arrival
- 9011: very short name

**Assumed:** rates are pounds per night. Check-out can fall after 31 May. Phone numbers come from the UK range set aside for fiction, so texts won't reach anyone.
