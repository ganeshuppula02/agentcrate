I need a PRD for appointment reminders so design can start next week. Notes below are pasted from Slack and our dashboard.

**About us:** Groomwell is booking software for dog groomers. €29 a month per salon, flat price. Five salons are in the pilot group.

**Idea (Ana, founder):** Text pet owners before their appointment so they stop forgetting. Our no-show rate is 18% and it's killing salons. Let's get it down to 5% by the end of Q2 2027. SMS should be free on every plan, that's the selling point.

**Marek (engineering):** SMS provider charges €0.07 per message. We'd send one per booking. Provider has two-way replies but it's more work. We store appointment times in UTC and have no time zone field for the salon. Two pilot salons are in Lisbon, three in Madrid.

**Lucía (support):** Salons ask about this a lot. Owners want to be able to reply to cancel so the slot can be refilled. Also, some pet owners have already complained about marketing texts from their salon. We don't record whether someone agreed to get texts.

**Ana again:** Keep it simple, send it 24 hours before. No replies in v1. Actually replies would be great if easy.

**Dashboard, February 2027, pilot salons**

| Salon | Bookings | No-shows | Bookings with a mobile number |
|---|---|---|---|
| Patas Limpias | 410 | 21 | 361 |
| Rabo Feliz | 365 | 19 | 310 |
| Canela & Co | 280 | 17 | 202 |
| Dona Tosca | 150 | 27 | 87 |
| Pelo Fino | 35 | 9 | 20 |

About 15% of bookings are made less than 24 hours ahead. A missed appointment costs a salon around €40.
