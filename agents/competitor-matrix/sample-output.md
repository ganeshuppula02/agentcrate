**Compared for:** a small booking app choosing a transactional email service. 50,000 emails a month, one domain now and three by summer, billed monthly in US dollars, before tax. **Checked:** 28 December 2026

**How far to trust this:** I could not open the vendors' pages in full, so every cell rests on a search extract of the page cited. Cells marked * come only from a third-party page. Confirm the price and log period on the vendor's page before you sign up.

**Bottom line:** Choose Resend Pro at $20 a month. It meets both must-haves, covers three domains and has an editor for non-developers. Its log is exactly 30 days, so choose Postmark (about $55, 45 days) if you want any margin. If EU storage becomes a requirement, neither qualifies.

| Criterion | SendGrid | Postmark | Resend | Amazon SES |
|---|---|---|---|---|
| Plan that fits | None confirmed at list price; Essentials needs a log add-on [1] | Basic, 50,000 tier [4] | Pro [7] | Essentials (default for new accounts) [10] |
| Cost at 50,000 a month | $19.95 + unpublished add-on [1] | $55.00 [2][4] | $20.00 [7] | $8.00 [10] |
| **Must have:** bounce and complaint webhooks | Yes, 2 endpoints [1] | Yes [5] | Yes, 5 endpoints [7] | Yes, through Amazon SNS, which you set up [11] |
| **Must have:** 30-day searchable log | Add-on only; 3 days included [1] | Yes, 45 days [6] | Yes, 30 days exactly [8] | Yes, 30 days exactly, by recipient [12] (a) |
| Three sending domains | Not stated | Yes, 5 [13] | Yes, 10 [7] | Unknown |
| Templates a non-developer can edit | Yes, drag and drop [3] | Limited: HTML; visual editing through outside tools [14] | Yes, visual editor [9] | Unknown |
| Data stored in the EU | Higher plan only: Pro or Premier [15] | No [16] | No, stored in the US even if you send from Ireland [17] | Unknown |

(a) The log is part of Virtual Deliverability Manager, which the pricing page ticks for all plans, Essentials included [10].

**Cost working**

- SendGrid Essentials: $19.95 + 0 overage + add-on (price unpublished) = at least $19.95. Pro is $89.95 and still includes only 7 days of log.
- Postmark Basic: $55.00 + 0 overage = $55.00
- Resend Pro: $20.00 + 0 overage = $20.00
- SES Essentials: 50 x $0.16 = $8.00. On pay-as-you-go: 50 x $0.10 + 50 x $0.07 for the log = $8.50. Attachments cost extra.

**Same for all:** each reports bounces and complaints automatically.

**Out of date in your notes**

- SendGrid "100 a day, forever": gone. The free plan was retired from 27 May 2025 and replaced by a 60-day trial [18].
- SendGrid logs "yes": only 3 days on Essentials [1].
- Postmark "~$50": now $55 [2][4].
- SES "~$5": that is pay-as-you-go without the searchable log. New accounts have started on Essentials since 21 July 2026 [10].
- SES free tier "?": up to 3,000 message charges a month for the first 12 months [19].
- Still right: Postmark's 100 a month* [4] and 45 days, and Resend's 3,000 a month and $20.

**Your staging plan will not work.** SendGrid's trial allows 100 emails a day for 60 days and can be used once; free accounts then had sending paused [18][20]. It would also mean testing a different service from the one you run. Use the production vendor instead:

- Resend: a separate free account may do, at 3,000 a month and 100 a day [8]. Check that its terms allow a second account.
- Postmark: sandbox servers never deliver, but count towards your volume [21].
- SES: the mailbox simulator fakes bounces and complaints; messages are billed as normal [19].

**Unknown: ask before paying**

- Resend: "Can Pro keep logs longer than 30 days, and at what price?" Otherwise save webhook events in your own database.
- SendGrid: "What does 30-day email activity cost on Essentials?" Third-party estimates disagree.
- SES: "In an EU region, where are message logs stored?"

**Sources** (all checked 28 December 2026; page dates given where seen)

[1] SendGrid Email API pricing, https://www.twilio.com/en-us/products/email-api/pricing, vendor
[2] Postmark comparison page showing the 50,000 tier, https://postmarkapp.com/compare/mailgun-alternative, vendor, 2025
[3] SendGrid dynamic templates, https://sendgrid.com/en-us/solutions/email-api/dynamic-email-templates, vendor
[4] Postmark pricing by email volume, https://goodpostal.com/pricing/postmark, third party, November 2026
[5] Postmark webhooks API, https://postmarkapp.com/developer/api/webhooks-api, vendor
[6] Postmark, message storage, https://postmarkapp.com/support/article/how-long-are-inbound-and-outbound-messages-stored-in-activity, vendor
[7] Resend pricing, https://resend.com/pricing, vendor
[8] Resend quotas and limits, https://resend.com/docs/knowledge-base/account-quotas-and-limits, vendor
[9] Resend template editor, https://resend.com/docs/dashboard/templates/template-editor, vendor
[10] Amazon SES pricing, https://aws.amazon.com/ses/pricing/, and plans announcement, https://aws.amazon.com/about-aws/whats-new/2026/07/amazon-ses-pricing-plans/, vendor, July 2026
[11] SES event notifications, https://docs.aws.amazon.com/ses/latest/dg/monitor-sending-activity-using-notifications.html, vendor
[12] SES deliverability dashboard, https://docs.aws.amazon.com/ses/latest/dg/vdm-dashboard.html, and 30-day search, https://aws.amazon.com/about-aws/whats-new/2023/11/amazon-ses-60-days-metric-deliverability-manager/, vendor, November 2023
[13] Postmark plan features, https://postmarkapp.com/blog/new-we-made-pro-and-platform-tier-features-accessible-to-lower-volume-email-plans, vendor
[14] Postmark template guide, https://postmarkapp.com/support/article/how-to-migrate-an-email-template-from-activecampaign-to-postmark, and Stripo integration, https://postmarkapp.com/integrations/stripo, vendor
[15] SendGrid EU data residency FAQ, https://www.twilio.com/docs/sendgrid/data-residency/faq, vendor
[16] Postmark EU privacy, https://postmarkapp.com/eu-privacy, vendor, several years old
[17] Resend GDPR, https://resend.com/security/gdpr, vendor
[18] SendGrid free plan changes, https://www.twilio.com/en-us/changelog/sendgrid-free-plan and https://www.twilio.com/en-us/changelog/changes-coming-to-sendgrid-s-free-plans, vendor, May 2025
[19] Amazon SES FAQs, https://aws.amazon.com/ses/faqs/, vendor
[20] SendGrid trial plan, https://support.sendgrid.com/hc/en-us/articles/35270136965403, vendor
[21] Postmark sandbox mode, https://postmarkapp.com/developer/user-guide/sandbox-mode, vendor
