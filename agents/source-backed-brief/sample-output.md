**Question:** Does NIST or PCI DSS require you to change all staff passwords every 90 days? If not, what should the policy be?

**Assumed:** You are not a federal contractor, and your site redirects to or embeds the provider's page.

**Answer:** No. NIST's current guideline says the opposite: do not require periodic changes, but force one when there is evidence of compromise. PCI DSS has a 90-day option, but only for in-scope systems where a password is the *only* login factor. Drop the 90-day plan; add a second factor to accounting and use long, screened passwords. Confidence: high on NIST, medium on how PCI applies to you.

**Premise check:** The NIST claim is wrong, and the previous edition also advised against periodic changes [2]. The PCI claim is too broad.

**Findings**

1. NIST SP 800-63B-4: verifiers "SHALL NOT require subscribers to change passwords periodically. However, verifiers SHALL force a change if there is evidence that the authenticator has been compromised." [1] Confidence: high
2. NIST does not bind you. Private-sector organizations "may consider the use of these standards where appropriate." [3] Confidence: high
3. PCI DSS 8.3.9 covers passwords used as the only factor. It asks for 90-day changes *or* real-time account analysis [4], and does not apply where multi-factor login is used [5]. Confidence: medium (extracts only)
4. PCI's questionnaire for outsourced checkouts (SAQ A) applies login rules to servers whose pages redirect to or embed the payment page [4]. My inference: your shop admin may be in scope, but its authenticator code takes it outside 8.3.9. Email and accounting are probably out of scope. Confidence: medium
5. Forced changes buy little. In one study, 41% of new passwords could be worked out from the old one within seconds [6]. Another called the benefit "relatively minor at best" [7]. Confidence: medium
6. NIST does not count typed authenticator codes as phishing-resistant, because a fake page can relay them [1]. Confidence: high

**Policy to recommend** (my inference)

- No scheduled changes; change at once after any suspected compromise, as you did last year.
- Turn on a second factor for accounting, your biggest gap.
- At least 15 characters, no symbol rules, common and breached passwords blocked.
- Provide a password manager, and move email to passkeys when you can.

**Against this answer:** PCI still accepts rotation for password-only logins. A second factor removes that trigger, and rotation would not have stopped last year's phish.

**Would change the answer**

- A payment, bank or cyber-insurance contract demands rotation: follow it for the systems named.
- An in-scope system cannot add a second factor: use 90 days there.
- Card numbers do reach your systems: ask a PCI assessor first.

**Not found:** PCI text on your exact setup. Ask your provider which questionnaire you complete, and the consultant which clause they rely on.

**Sources**

[1] NIST, SP 800-63B-4, Authentication and Authenticator Management, 2025, https://pages.nist.gov/800-63-4/sp800-63b.html. Primary. Password and phishing-resistance sections read in NIST's own copy at https://github.com/usnistgov/800-63-4
[2] NIST, SP 800-63B (revision 3, superseded), section 5.1.1.2, https://pages.nist.gov/800-63-3/sp800-63b.html. Primary. Section read in NIST's copy at https://github.com/usnistgov/800-63-3
[3] NIST, SP 800-63-4, Digital Identity Guidelines, 2025, https://pages.nist.gov/800-63-4/sp800-63.html. Primary. Scope section read in the same copy as [1]
[4] PCI Security Standards Council, SAQ A for PCI DSS v4.0.1, revision 1, January 2025, https://docs-prv.pcisecuritystandards.org/SAQ%20(Assessment)/SAQ/PCI-DSS-v4_0_1-SAQ-A-r1.pdf. Primary. Only a search extract seen; the 8.3.9 wording also came from extracts of other official copies
[5] PCI Security Standards Council, FAQ 1590, undated in the extract, https://www.pcisecuritystandards.org/faqs/1590/. Primary. Only a search extract seen
[6] Zhang, Monrose and Reiter, The Security of Modern Password Expiration, ACM CCS 2010, https://fabianmonrose.github.io/papers/zhang10.pdf. Primary. Only a search extract seen
[7] Chiasson and van Oorschot, Quantifying the Security Advantage of Password Expiration Policies, 2015, https://dx.doi.org/10.1007/s10623-015-0071-9. Primary. Only a search extract of the abstract seen
