We run a small booking app and need to pick a service for transactional email (booking confirmations, reminders, password resets). Please compare SendGrid, Postmark, Resend and Amazon SES.

- Volume: about 50,000 emails a month, fairly steady. One sending domain now, probably three by summer.
- Our servers are already on AWS, but nobody on the team is an email expert.
- Must have: webhooks for bounces and complaints, and a searchable log of what was sent to a given customer for at least 30 days.
- Nice to have: templates that a non-developer can edit, storage of data in the EU.
- We pay monthly, in US dollars.

These are my notes from the last time I looked, a couple of years ago:

| | SendGrid | Postmark | Resend | SES |
|---|---|---|---|---|
| Free tier | 100 emails a day, forever | 100 a month | 3,000 a month | ? |
| Cost at 50k | ~$20 | ~$50 | $20 | ~$5 |
| Logs | yes | 45 days | yes | yes |

My plan is to put our staging environment on SendGrid's free tier permanently whichever one we choose for production, so tell me if there's any problem with that too.
