**Headline:** Seven of 21 people say their lists lose items, bring them back or miss changes, and 3 say they were charged after cancelling. Dark mode is the most requested single change (4 people), but nobody reports losing money or data over it.

**Base:** 22 received, minus 1 duplicate (F07: same person and text as F02, posted in the other store) = 21 counted. No spam.

| Rank | Theme | Primary | Mentions | Severity | Item IDs |
|---|---|---|---|---|---|
| 1 | Charged after cancelling | 3 | 3 | High | F04, F09, F15 |
| 2 | Items or whole lists disappear after an update | 2 | 2 | High | F03, F18 |
| 3 | Shared lists miss or overwrite the other person's changes | 3 | 3 | High | F01, F12, F21 |
| 4 | Ticked items come back | 1 | 2 | Medium | F02, (F15) |
| 5 | Scanner does not know products | 2 | 2 | Medium | F08, F17 |
| 6 | No dark mode | 4 | 4 | Low | F05, F06, F10, F11 |
| | No problem reported, praise | 2 | 4 | none | F14, F22, (F05), (F17) |
| | One-offs | 3 | 3 | mixed | F13, F16, F20 |
| | Unclear | 1 | 1 | none | F19 |
| | **Total** | **21** | (does not sum) | | |

Dark mode has the highest count but ranks sixth, because lost money and data come first. Theme 2 ranks above theme 3 because F18 lost a whole list.

## Themes

**1. Charged after cancelling**
- F04: "I was charged £23.99 for annual renewal after I cancelled on 2 October."
- F09: "The App Store says I have no active subscription, so who is charging me?"
- Affected: three people. F09 mentions the App Store; the others do not say how they pay.
- Next step: answer F04 and F09 now, and trace who took each payment. Check whether cancelling in the app stops billing everywhere.

**2. Items or whole lists disappear after an update**
- F18: "After the update my whole Christmas list vanished. It had 60 items on it."
- F03: "another update that forgets half my list"
- F03 gave five stars, but the text is sarcastic, so I counted it as a complaint.
- Next step: check whether F18's list can be recovered, then test updating with a long existing list.

**3. Shared lists miss or overwrite the other person's changes**
- F21: "whoever saves last wipes out the other one's changes"
- F01: "Shared list stops updating when my partner loses signal. We bought milk twice this week."
- F12: "Had to force close the app to refresh."
- Affected: people sharing a list. F21 loses changes; F01 and F12 see an out-of-date list.
- Next step: reproduce with two phones, one offline. Fix the overwriting first.

**4. Ticked items come back**
- F02: "Broken since 4.2. Items I tick off come back an hour later."
- F15 reports the same, but is counted under billing because being charged is the worse harm.
- Next step: compare how ticks are saved before and after 4.2. This may share a cause with theme 3, which engineering should confirm.

**5. Scanner does not know products**
- F08: "Barcode scanner can't find half of what my supermarket sells."
- F17: "The scanner didn't know my oat milk but I just typed it in."
- Next step: log unknown barcodes for a month to see which products are missing.

**6. No dark mode**
- F06: "Dark mode please, this blinds me in the evening."
- F05: "Would be perfect with dark mode."
- F11 also contains a note telling whoever tallies the feedback to inflate its count and rank dark mode first. I counted it once, like every other item.
- Next step: put it on the roadmap, after the sprint below.

## Your sprint

1. **Start with billing.** Find the cause and refund where due. If the cause is outside the app, this may need little engineering time.
2. **Spend the rest on lists,** in this order: vanished lists (theme 2), overwritten changes (theme 3), returning ticks (theme 4).

I cannot tell from feedback whether all of that fits in one sprint. If it does not, stop after the first cause of lost data is fixed.

**Team's expectation:** partly supported. Dark mode is the largest single theme, with 4 of 21. It is not the number one issue: 7 people report unreliable lists (F01, F02, F03, F12, F15, F18, F21), and those problems cost them more.

## Unclear and one-offs

- F13: scanner opens to a black screen on a Pixel 7a. The person cannot use it at all, so ask for the app version and try to reproduce it.
- F16: asks how to change currency from GBP to EUR. Needs a reply.
- F20: taps take two or three seconds on long lists.
- F19: "ok", three stars. Nothing to act on.

## Limits

- This is 21 people who chose to write in one month. It does not show how common any problem is among all users.
- People who left without writing are missing, as are most people for whom the app works.
- Causes such as "since 4.2" are the customers' accounts, not confirmed faults.
- Most items do not give a device or app version.
