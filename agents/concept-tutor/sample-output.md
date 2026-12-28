# What a positive screening test means
You will be able to: work out how likely a positive result is to be real, using a head count instead of formulas.
Pitched at: first-term nursing student, comfortable with percentages and fractions (stated). No probability notation.

## Where it goes wrong
Your three definitions are right. **The worked answer in your notes is wrong: it is about 15%, not 95%.** Your lecturer is right.

This is the misstep: "the test is right 95% of the time for healthy people, **so only 5% of positives are wrong**."

The first half is true. But that 5% is a share of *healthy people*, and the notes turn it into a share of *positive results*. Those are two different groups, so the percentage cannot be carried across.

## The idea
Imagine a crowd being screened. Almost everyone is healthy, and only a few have the condition.

The test makes a mistake on just a small share of the healthy people. But a small share of a huge group can be a lot of people. It finds most of the people with the condition, but most of a tiny group is still only a few people.

So the positives are a mixture:

- **True positives**: people who have the condition and test positive.
- **False positives**: healthy people who test positive. These are the "false alarms".

The question "I tested positive, do I have it?" means: *out of everyone in the positive pile, what share are true positives?* That share is called the **positive predictive value**.

Sensitivity and specificity tell you how the test treats each group. To know what is in the positive pile, you also need the size of each group, and that is what prevalence gives you.

## Worked example
Your notes' example: 1% prevalence, 90% sensitivity, 95% specificity. Picture 10,000 people, so that everything comes out as whole people.

1. **Split the crowd using prevalence.** 1% of 10,000 = 100 have the condition. The other 9,900 do not.
2. **Find the true positives using sensitivity.** 90% of 100 = 90.
3. **Find the false positives using specificity.** 95% of healthy people test negative, so 5% test positive. 5% of 9,900 = 495.
4. **Add up the positive pile.** 90 + 495 = 585.
5. **Take the share that is real.** 90 ÷ 585 = 0.154, or about **15%**.

| | Test positive | Test negative | Total |
|---|---|---|---|
| Has it | 90 | 10 | 100 |
| Does not | 495 | 9,405 | 9,900 |
| Total | 585 | 9,415 | 10,000 |

**Check:** there are 495 false alarms for 90 real cases, or 5.5 to 1. One real case in every 6.5 positives is about 15%. That fits "most positives are false alarms".

The positive still matters: the person's chance went from 1% to about 15%. It means "needs a follow-up test", not "has the condition".

## When this does not hold
- **The condition is more common in the group tested.** With the same test and 30% prevalence, about 89% of positives are real. "Most positives are false alarms" is about low prevalence, not about all tests.
- **The specificity is much higher.** Fewer healthy people are flagged, so the pile has fewer false alarms.
- **The person is not typical of the screened group.** Someone with symptoms starts with a higher chance than 1%.

## Quiz
1. A test has 88% specificity. Which group of people is that 88% a share of?
2. A condition affects 2% of those screened. Sensitivity is 80%, specificity is 90%. Using 1,000 people, what share of positives are real?
3. A condition affects 0.5% of those screened. Sensitivity is 100%, specificity is 98%. A classmate says, "So a positive is 98% certain." Using 10,000 people, what is the real figure, and what did they mix up?
4. A college runs 500 essays through a copying detector. 10% are really copied. It flags 90% of the copied essays and wrongly flags 6% of the honest ones. What share of flagged essays are really copied?

## Answers
1. **People who do not have the condition.** 88% of them test negative. It is not a share of the people who test positive.
2. **About 14%.** 20 have it, and 80% of 20 = 16 true positives. 980 do not, and 10% of 980 = 98 false positives. 16 ÷ (16 + 98) = 16 ÷ 114 = 14%.
3. **About 20%.** 50 have it, and all 50 test positive. 9,950 do not, and 2% of 9,950 = 199 false positives. 50 ÷ 249 = 20%. The tempting answer is 98%, but that is the share of *healthy people* who test negative, not the share of *positives* that are real. Even a test that misses nobody gives mostly false alarms here.
4. **62.5%.** 50 are copied, and 90% of 50 = 45 are flagged. 450 are honest, and 6% of 450 = 27 are flagged. 45 ÷ 72 = 62.5%. The method is the same, but copying is more common here than the conditions above, so most flags are right. More than a third are still wrong.

Next: what a *negative* result means (negative predictive value), using the other column of the same table.
