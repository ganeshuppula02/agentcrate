**Verdict:** The biggest problem is that you show "Total: £14.00", then charge £15.50 and mention the fee only afterwards. Do not run more traffic through this flow until that and the cancellation promise are fixed. The Pay button is not the priority.

**Reviewed as:** a first-time visitor from Instagram, on a phone, booking tomorrow's class on Wednesday at 21:10. Assumed: they are worried about the cost and about being stuck if plans change.

| # | Severity | Where | Problem and who it hurts | Evidence | Fix |
|---|---|---|---|---|---|
| 1 | Blocker | 1, 4, 5 | Everyone who pays is charged £1.50 more than the total they agreed to. This misleads people into paying. | seen: "Total: £14.00", then "£15.50 charged (includes £1.50 booking fee)". data: 15.50 − 14.00 = 1.50 | Screen 1: "£15.50 including £1.50 booking fee". Screen 4: list class £14.00, fee £1.50, total £15.50, and label the button "Pay £15.50". Or drop the fee; that is a business decision. |
| 2 | Blocker | 1, 5 | Late bookers are promised free cancellation that has already expired, so they may lose the class price. | seen: "Free cancellation up to 24 hours before class." data: the deadline was Wednesday 18:30; this booking was made 2 h 40 min after it | Show the real deadline: "Free cancellation until Wed 18:30". Once passed: "This class starts in under 24 hours, so it can't be cancelled for free." Repeat it beside Pay. A short grace period would be kinder, but needs your decision. |
| 3 | Blocker | 2, 3 | The 5:00 hold runs while people fill six fields, leave for their email and find a code. If it ends, they lose everything they typed. | seen: "Session expired" and the account form is cleared | Keep the form contents. Start the hold at payment, or extend it while the form is in use. New copy: "Your hold on mat 12 ended. Your details are saved. Pick a mat to continue." Longer holds tie up mats, so set a limit. |
| 4 | Major | 3 | First-time visitors must create an account before they can pay. This is where most of them leave. | data: 2,800 to 1,260 is 1,540 people, 55.0% of those who reached it | Offer guest checkout with email only, then "Save your details for next time" on Screen 5. If a phone number or date of birth is needed for safety or insurance, say why beside the field; otherwise remove it. Make "How did you hear about us?" optional and move it to Screen 5. |
| 5 | Major | 2 | People with red-green colour blindness may not be able to tell free mats from taken ones. Others may read green as "selected". | seen: "Taken mats are red, free mats are green. No legend." | Grey out and cross through taken mats, outline free ones, fill the chosen one with a tick. Add a legend: Free, Taken, Yours. |
| 6 | Major | 3 | People whose password is rejected cannot tell what to change, while the clock runs. | seen: "Invalid password." shown after submitting | Show the rule under the field before typing, and name the failed part: "Use at least [your minimum] characters." Replace "Confirm password" with a show-password button. |
| 7 | Minor | 3 | Returning members can fill in the whole form before they find the login link. | seen: small text at the bottom, "Already a member? Log in" | Move it above the Email field as a full-width text button. Keep the mat held during login. |
| 8 | Minor | 4 | Phone users meet the slow card form before the quicker option. | seen: Apple Pay "below the card form" | Put Apple Pay above the card fields, with "or pay by card" between them. Show it only on devices that support it. |

**The team's theory:** the numbers do not support it. Shares are of all 2,790 people lost between Screens 1 and 5.

| Step | Lost | Share of those who reached it | Share of all losses |
|---|---|---|---|
| Class page to mat | 1,080 | 27.0% | 38.7% |
| Mat to account | 120 | 4.1% | 4.3% |
| Account to payment | 1,540 | 55.0% | 55.2% |
| Payment to confirmation | 50 | 4.0% | 1.8% |

Of the 1,260 people who reached the grey Pay button, 1,210 finished. Even a perfect button could affect only the other 50. Grey can look disabled, so change it when you relabel it for fix 1, and check that the text contrasts with the new green.

The counts show where people leave, not why. My hypothesis for Screen 3 is effort plus time pressure. A cheap test: watch five first-time visitors book on their own phones, and log which field or error comes last before they leave.

**Do first**

1. Show the full price before payment (#1) and the true cancellation deadline (#2). They cost people money and are mostly copy changes.
2. Stop clearing the form and move the hold (#3). It is smaller than guest checkout and removes a dead end on the worst screen.
3. Let people book without an account (#4). It addresses the largest loss but needs decisions about which details you must collect.

**Keep**

- Class, time, length and studio together at the top of Screen 1.
- The class and mat repeated on the payment screen.
- "Add to calendar" on the confirmation.

**Could not judge**

- **Why 1,080 people leave the class page.** Some may only be browsing. Compare visitors by ad and by class.
- **What "From £14" depends on.** No other price appears. Check whether anyone pays more.
- **How the emailed code works.** The walkthrough shows it on the same screen as the form. Check when it is sent, whether it can be resent, and how long it takes to arrive.
- **Not shown:** declined card, full class, back button, and the hold ending during payment. Walk each on a phone.
- **How the funnel counts repeat visits.** People sent back to Screen 2 may be counted once or twice.
- **Accessibility.** The mat colours are one clear barrier; the full flow needs a separate check.

This is an expert review of a written walkthrough, not user research.
