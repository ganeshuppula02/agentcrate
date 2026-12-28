**Feature:** when a class is full, members can wait for a spot and get it fairly if someone drops out.

**Settle first**

| Conflict or gap | Example that breaks it | Recommended answer | Who decides |
|---|---|---|---|
| 24 hours to accept is longer than the time left | Class is Thursday 18:00. Most people cancel around 06:00 that day, 12 hours before. The first person could answer until **Friday 06:00**, after the class is over | **2 hours to accept, with no new offers in the last 2 hours.** Here, offers could go out at 06:00, 08:00, 10:00, 12:00, 14:00 and 16:00, so six people get a chance | Bettina |
| Premium first, or first come first served? | Ana joins at 09:00, and Premium member Ben at 09:05. Two rules, two winners | First come, first served, because the website promises it | Bettina, with sales |
| Accepting after free cancelling has ended | Someone accepts at 08:00 on Thursday, then can't cancel for free | Say so clearly before they accept | Bettina |
| Text or app notification? | An offer is missed because notifications are off | Start with email, which works today. Add texts later | Product owner |

**Assumed:** staff can already book a member into a class by hand, and "max 10" means 10 per class.

## Stories in order

### 1. Get a freed spot from the waiting list (thinnest path)

As a member, I want to join the list for a full class, so that I can get a spot if someone drops out.
- Given a class is full, when I tap "Join waiting list", then I see my place, such as "You're 3rd".
- Given 10 people are waiting, when I open the class, then I see "Waiting list full" and can't join.
- Given people are waiting, when someone cancels, then other members can't book the free spot.
- Given a spot is free, when the front desk opens the class, then they see the list in joining order and can phone the first person.
- Given that person says yes, when staff book them in, then they get the usual booking email and leave the list.

Not in this story: automatic offers (4 and 5).
Needs first: none

### 2. Leave the waiting list

As a member, I want to take myself off, so that I'm not offered a class I can't make.
- Given I'm on a list, when I tap "Leave waiting list", then my name goes and everyone behind me moves up one.
- Given I left, when I join again, then I go to the end.

Needs first: 1

### 3. Add a caller to the waiting list

As front desk staff, I want to add someone who phones, so that callers get the same chance as app users.
- Given a class is full, when I add a caller's name and phone number, then they go to the end of the same list.
- Given 10 people are waiting, when I try to add another, then I'm told the list is full.

Needs first: 1

### 4. Accept a spot from an email

As a member, I want to accept a spot from an email, so that I don't have to wait for a call.
- Given I'm first and a spot opens at 06:00, when the offer is sent, then my email says I have until 08:00.
- Given the class starts in under 12 hours, when I open the offer, then I see that I can't cancel for free.
- Given it's before 08:00, when I accept, then I'm booked and off the list.
- Given it's 08:00 or later, when I try to accept, then I'm told the offer has ended and front desk sees it wasn't taken.

Uses the 2-hour rule, so settle that first. Front desk still contacts the next person, and phones anyone without an email.
Needs first: 1

### 5. Get the next offer automatically

As a member who is next in line, I want the offer as soon as the person ahead says no or runs out of time, so that spots don't go to waste.
- Given the first person hasn't answered by 08:00, when their time ends, then the second person gets an offer until 10:00.
- Given the first person says no at 06:30, when they decline, then the second person gets an offer until 08:30.
- Given a class starts at 18:00, when a spot opens after 16:00, then no offer goes out and the spot opens to everyone.

Needs first: 4

**---- You could stop here: members and callers can wait, leave and be offered spots in a fair order, with no work for staff except calling people without email. ----**

### 6. Get the offer by text

As a member who misses emails, I want a text, so that I see the offer in time.
- Given I've agreed to texts, when I'm offered a spot, then I get a text with the class, the deadline and a link to accept.
- Given I haven't agreed, when I'm offered a spot, then I get only the email.

You don't send texts yet. Before this story, spend a fixed, short time answering: which service, what does each text cost, and can we tell if it arrived?
Needs first: 4

## Where each request went

| Request | Story |
|---|---|
| Free cancelling up to 12 hours before | No change; explained in 4 |
| Message the first person, then the next | 1 (by phone), 4, 5 |
| 24 hours to accept | 4 and 5, as 2 hours, to be agreed |
| Text or app notification | Email in 4, text in 6. App notifications left out: people switch them off |
| Premium first | Left out: it breaks the website promise. If Bettina changes that, it becomes a new story |
| First come, first served | 1 |
| Front desk sees the list | 1 |
| Front desk adds callers | 3 |
| "Usually 4 people cancel" | Place in the list is in 1. The prediction is left out until you check past bookings can support it |
| Max 10 | 1, 3 |
| Members remove themselves | 2 |
| Database, API, screens, notifications | Each story includes the part it needs, so there is something to show after story 1 |

Story 1 looks the largest. If it is too big for your team, move the limit of 10 into its own story. Ask a qualified person about consent before you send texts.
