**Confirm before using**
- **The saving is not 30%.** Monthly for a year is £9.99 x 12 = £119.88. Yearly is £96, so people save £23.88, which is just under 20%. I used the pounds figure.
- **Saved classes:** are they deleted for good, or do they come back if someone rejoins? I assumed deleted.
- **Yearly:** is the £96 taken in one payment, and does it renew by itself? I assumed one payment.

## Text

### 1. Payment fails

| Part | Now | New |
|---|---|---|
| Title | Oops! Error 402. | Your payment didn't go through |
| Message | Invalid card. | You haven't been charged. Check your card number and expiry date, or try another card. If it still doesn't work, wait a little while or contact your bank. |
| Button | – | Try again |

Why: it answers "was I charged?" first, and doesn't blame the card when it could be the bank.

### 2. Ending a membership

| Part | Now | New |
|---|---|---|
| Title | Are you sure you want to cancel? | End your membership? |
| Message | – | You can keep booking until [31 January], the end of the month you've paid for. After that, your saved classes will be deleted. |
| Button 1 | Cancel | Keep membership |
| Button 2 | OK | End membership |

Why: "Cancel" could mean two opposite things here, which may be behind some of your messages.

### 3. Offering yearly

| Part | Now | New |
|---|---|---|
| Title | Save 30% with yearly! | Save £23.88 with yearly |
| Message | – | Pay £96 once for the year, instead of £9.99 a month (£119.88 over a year). |
| Button 1 | Yes please | Choose yearly (13) |
| Button 2 | No thanks, I don't care about my health | Stay on monthly (15) |

Why: the old "no" button is 39 characters, so it breaks your limit, and it shames people for choosing monthly. A real saving in pounds makes the offer without that.

### 4. "My classes" with nothing booked

| Part | Now | New |
|---|---|---|
| Title | No data. | No classes yet |
| Message | – | When you book a class, you'll find it here. |
| Button | – | Find a class |

Why: it says nothing is broken and gives one next step.

### 5. Phone number

| Part | Now | New |
|---|---|---|
| Label | Phone | Phone number |
| Hint, always showing under the label | – | Numbers only, no spaces. For example, 07700900123 |
| Error | Invalid input | Please enter your phone number using numbers only, with no spaces. For example, 07700900123 |

Why: people see the rule before they make the mistake.

A better fix is to let the app accept spaces and remove them itself. Then most people never see this error.

## Words to use everywhere

It does matter: two names make people wonder if they are paying for two things.

| Use | Instead of |
|---|---|
| Membership | Subscription, plan |
| End membership | Cancel membership |
| Monthly, yearly | Per month, annual |
| Class | Session, booking |

## Also needed

- **After ending a membership:** "Your membership will end on [31 January]. You can keep booking until then."
- **After a payment works:** "You're all set. Your [monthly] membership has started."
- **"My classes" can't load:** "We couldn't load your classes. Any bookings you've made are safe. Check your connection and try again." Only use this if your developer agrees that bookings are safe.

Ask someone qualified to check what you must say about renewing, ending a membership and refunds, as the rules depend on where you sell.
