need test bookings for a guest house booking app, CSV, 12 rows

columns: booking_id, guest_name, email, phone, room, check_in, nights, check_out, rate, total, status, cancelled_on

rules
- half confirmed, a quarter pending, a quarter cancelled
- check in between 1 March and 31 May 2027, 1 to 7 nights
- total = nights x rate. rooms are Garden 85, Loft 110, Harbour 140
- cancelled_on always filled in, and before check in
- 30% of the bookings should be returning guests (same email twice)
- UK guests

here's a real one so you can see how it looks, you can keep her in there as she's a regular:
GH-0412,Rosamund Achterberg,r.achterberg@mailbox.example,07700 900618,Loft,2026-10-09,3,2026-10-12,110,330,confirmed,

also at least one of the emails should be a proper gmail so I can see the confirmation arrive
