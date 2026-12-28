# Appointment reminder texts

Status: draft | Decision needed: who pays for the texts, from Ana. At €0.07 each, the busiest pilot salon would use most of its €29 fee.

## Problem

Pet owners miss grooming appointments, and the salon loses a slot it cannot refill. In February 2027 the five pilot salons had 93 no-shows in 1,240 bookings (7.5%). At about €40 each, that is roughly €3,720.

The problem is uneven: two salons lose 18% and 26% of bookings, the other three 5% to 6%. The notes assume owners forget, but nothing in them shows why people miss appointments.

## Evidence check

| Claim in the notes | What the data shows | Effect on this spec |
|---|---|---|
| "Our no-show rate is 18%" | 18.0% is Dona Tosca alone (27 of 150). All five together: 93 ÷ 1,240 = 7.5% | Baseline is 7.5% |
| "Get it down to 5%" | From 7.5%, that means 31 fewer no-shows a month (93 to 62), a third. From 18% it would have been 72% | See the target below |
| One text per booking | 980 of 1,240 bookings (79.0%) have a mobile number; Dona Tosca 58.0%, Pelo Fino 57.1% | The salons with the worst rates are the hardest to reach |
| Send 24 hours before | About 15% of bookings are made later than that | At most about 67% of bookings get a text (79.0% × 85%, if the two are unrelated) |
| "SMS should be free on every plan" | Patas Limpias: 361 × 85% × €0.07 = €21.48 a month, 74% of its €29 fee. With every number on file: 410 × 85% × €0.07 = €24.40, 84% | Free texts are not affordable at the current price |

## Goal and metrics

- **Metric:** no-shows ÷ bookings, all pilot salons together, from the dashboard. Also report each salon separately.
- **Baseline:** 7.5% (93 of 1,240, February 2027). This is one month, so add March and April before launch.
- **Target (proposal):** 6.0% for June 2027, the last month of Q2. That is about 19 fewer no-shows a month. If no-shows are spread evenly, about 62 of the 93 were reachable, so texts must prevent about 30% of those. Ana's 5% would need about 50%.
- **Guardrail (proposal):** SMS spend for the pilot stays at or below €70 a month. Expected: 980 × 85% × €0.07 = €58.31.

## Users and main scenario

A pet owner with a Tuesday 10:00 appointment gets a text on Monday at 10:00 naming the salon, day and time, with a number to call if they cannot come. They call, and the salon refills the slot.

## Scope: requirements

| ID | Requirement | Priority |
|---|---|---|
| R1 | Each eligible booking gets one text, at the same local clock time on the day before | Must |
| R2 | Times are calculated and shown in the salon's own time zone | Must |
| R3 | Texts go only to owners with recorded permission, and stop when it is withdrawn | Must |
| R4 | Moved, cancelled and late bookings never cause a wrong text | Must |
| R5 | If a text cannot be sent, the salon can see that | Must |
| R6 | The text names the salon, day, time and salon phone number, says replies are not read, and contains no promotion | Must |
| R7 | A salon can turn reminders off for all its bookings | Should |
| R8 | An owner with several bookings at one salon on one day gets one combined text | Could |

## Acceptance criteria

"Reminder time" means the same local clock time on the day before the appointment.

**R1**
- Given a booking for Tuesday 15 June 2027 at 10:00 with a mobile number and permission, when it is 10:00 local time on Monday 14 June, then one text is sent within 5 minutes.
- Given a booking with no mobile number, when the reminder time passes, then no text is sent and the booking shows "No mobile number".
- Given the sending job runs twice for one booking, then the owner receives one text.

**R2**
- Given 10:00 appointments on 15 June 2027 in Lisbon and Madrid, then the texts go at 09:00 UTC and 08:00 UTC on 14 June, and both say 10:00.
- Given a Madrid appointment on Sunday 31 October 2027 at 10:00, the day the clocks change, then the text goes on Saturday 30 October at 10:00 local time (08:00 UTC).
- Given a salon with no time zone set, then no texts are sent for it and its settings show "Set your time zone to send reminders".

**R3**
- Given permission is recorded, then the record shows the date and who recorded it, and the text is sent.
- Given an owner with no permission recorded, including every existing owner at launch, then no text is sent.
- Given permission is withdrawn 1 minute before the reminder time, then no text is sent.

**R4**
- Given a booking moved from Tuesday 10:00 to Thursday 15:00 before its reminder time, then one text is sent, on Wednesday at 15:00.
- Given a booking cancelled 1 minute before its reminder time, then no text is sent.
- Given a booking made 3 hours before its start, then no text is sent.
- Given a booking moved after its text was sent, then a new text is sent only if the new reminder time is still ahead.

**R5**
- Given the provider accepts the text, then the booking shows "Reminder sent" with the time.
- Given the provider is down at the reminder time, then sending is retried every 15 minutes for 4 hours. If it still fails, the booking shows "Reminder not sent" and no more attempts are made.
- Given the provider rejects the number as invalid, then there is no retry and the booking shows "Check mobile number".

**R6**
- Given a sent text, then it contains the salon name, weekday, date, local time, salon phone number and "Replies are not read".
- Given a salon with no phone number saved, then no texts are sent for it and its settings show "Add a phone number to send reminders".

## Non-goals

- **Replying to cancel.** Lucía's request has real value, because it could refill slots. Ana wants v1 simple and Marek says replies are more work. The phone number covers cancelling for now. Reconsider after the June result.
- **Marketing texts.** Owners have already complained about them.
- **Same-day texts for late bookings.** These owners booked within the last day.
- **Salons choosing the timing or wording.** One version is needed to measure the effect.
- **Release beyond the five pilot salons.** Price and permission must be settled first.

## Dependencies, cost and risks

- **New data:** salon time zone, and permission per owner with date and source. Neither exists today.
- **Cost if every booking with a number gets a text:** €68.60 a month for the pilot, against 5 × €29 = €145 in fees. By salon: Patas Limpias €25.27, Rabo Feliz €21.70, Canela & Co €14.14, Dona Tosca €6.09, Pelo Fino €1.40.
- **Message length may raise the cost.** Many providers bill long texts, or texts with some accented letters, as several messages. Marek to confirm.
- **Collecting permission will delay the effect.** Nobody has it recorded on day one, so June may show less than reminders can do.
- **Not estimated:** engineering effort. The main uncertainties are existing UTC bookings, permission records and provider delivery reports.

## Assumptions

- Dashboard no-shows exclude cancellations. If not, the baseline is too high.
- "Mobile number" means a working one. If many are old, fewer texts arrive.
- Permission belongs to one owner at one salon. If it is shared across salons, R3 changes.
- Forgetting causes a good share of no-shows. If not, reminders will miss the target. Ask Dona Tosca and Pelo Fino to note reasons for a month.

## Open questions

| Question | Who decides | Needed by | Recommended answer |
|---|---|---|---|
| Who pays for texts after the pilot? | Ana | Before any promise to salons | Free in the pilot. Then include 100 texts a month (€7, 24% of the fee) and charge the rest at cost |
| Is 6.0% acceptable instead of 5%? | Ana | Before design starts | Yes, and review after June |
| What permission do reminder texts need in Spain and Portugal, and how must people be able to opt out? | A privacy lawyer | Before design of R3 | Treat it as required until answered. Without replies, the opt-out needs a link or a call to the salon |
| Do existing owners need to be asked again? | A privacy lawyer | Before launch | Assume yes |
| Does the provider bill by message part? | Marek | Before the pilot budget is set | Ask the provider in writing |
| Which salons are in Lisbon? | Lucía | Before launch | Confirm with each salon |
