**In one sentence:** This adds up the basket, takes off the member discount, adds delivery if what's left is £50 or less, and gives the final total.

**Your question:** It isn't crashing or miscounting. It checks for free delivery **after** taking off her member discount. Her £54 became £48.60, which is under £50, so delivery was added. Your site just says "over £50", so her complaint is reasonable.

**Worked example:** 3 candles at £18, member

| Step | Total now | Why |
|---|---|---|
| Add up the basket | £54.00 | 3 × £18 |
| Member discount | £48.60 | `total * 0.90` keeps 90%, so 10% off |
| Delivery check | £53.59 | £48.60 is not over £50, so £4.99 is added |

She should have been charged **£53.59** by this code. If her receipt shows something else, the cause is somewhere other than this bit.

**Watch out for**
- **The discount doesn't match its own note.** The note says `members get 15% off`, but the code takes off **10%**. This affects every member order. The code can't tell us which is right, so check what you promise members.
- Exactly £50.00 still pays delivery, which does match "over £50".

**What she should have paid** depends on your two rules:

| | Free delivery judged before discount | Judged after discount (as now) |
|---|---|---|
| **10% off** (as now) | £48.60, refund £4.99 | £53.59, no refund |
| **15% off** | £45.90, refund £7.69 | £50.89, refund £2.70 |

**For your reply to her:** "You're right that your candles came to £54. Our system checks for free delivery after your member discount, which took you just under £50. Our site doesn't make that clear, and I'm looking into it." Since the site doesn't explain the rule, refunding the £4.99 would be a fair gesture.

Once you've picked both rules, a developer can change this quickly, or you can reword the site to match.

Not shown here: where the delivery fee is set. I used the £4.99 you gave me.
