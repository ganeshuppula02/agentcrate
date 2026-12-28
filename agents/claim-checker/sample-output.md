**Text:** "Your business runs on code nobody pays for". **Checked:** 28 December 2026. **Claims:** 15 checked, 6 items not checkable

**Overall:** 12 supported, 1 imprecise, 2 false. The Heartbleed figure is real but measures something else, and Andres Freund's employer is wrong. **Fix before publishing:** 8 and 14. Claim 1 needs one extra word.

I could not open the source pages in full, so this rests on search extracts of them. Click through on the two false claims before you publish.

| # | Claim (quoted) | Verdict | What the evidence says | Source |
|---|---|---|---|---|
| 1 | "Since 2017, every one of the world's 500 fastest supercomputers on the TOP500 list has run Linux." | Imprecise | True from the November 2017 list. The June 2017 list still had two systems running AIX. The November 2026 list shows 500 of 500. | [1][2] |
| 2 | "A 2024 Harvard Business School working paper put the demand-side value of widely used open source software at $8.8 trillion" | Supported | Working Paper 24-038, January 2024, gives this figure. | [3] |
| 3 | "companies would have to spend 3.5 times as much on software if it did not exist" | Supported | "firms would need to spend 3.5 times more on software than they currently do" | [3] |
| 4 | "In March 2016 a single developer, Azer Koçulu, [...] pulled [...] left-pad from npm" | Supported | He unpublished it with 272 other packages on 22 March 2016. | [4][5] |
| 5 | "an 11-line package" | Supported | 11 lines, not counting blank ones. | [5] |
| 6 | "broke builds around the world" | Supported | npm said it affected "many thousands of projects". | [4] |
| 7 | "In April 2014 the Heartbleed bug in OpenSSL" | Supported | Disclosed that month. | [6] |
| 8 | "left 66% of all websites open to attack" | False | 66% was the combined share of active sites using Apache and nginx, the servers that commonly use OpenSSL. Netcraft found the vulnerable feature on 17.5% of SSL sites. | [6][7] |
| 9 | "In December 2021 it was Log4Shell, a flaw in the Java logging library Log4j" | Supported | Publicly disclosed on 9 December 2021. | [8] |
| 10 | "scored a perfect 10 out of 10 for severity" | Supported | Rated 10.0 in the US National Vulnerability Database. | [8] |
| 11 | "came in 2024. A backdoor had been planted in xz Utils" | Supported | Disclosed on 29 March 2024, in versions 5.6.0 and 5.6.1. | [9] |
| 12 | "a compression tool found in most Linux systems" | Supported | Red Hat: "present in nearly every Linux distribution". The tampered versions were not yet widely used, which fits your "near miss". | [9][10] |
| 13 | "It was caught by Andres Freund" | Supported | He reported it himself. | [9] |
| 14 | "a security researcher at Google" | False | He was a PostgreSQL developer at Microsoft. | [11] |
| 15 | "SSH logins were taking about half a second longer than they should" | Supported | His timings were 0.299 and 0.807 seconds, a difference of 0.508. | [9] |

**Corrections**

**#1** Was: "Since 2017, every one of the world's 500 fastest supercomputers"
Now: "Since November 2017, every one of the world's 500 fastest supercomputers"

**#8** Was: "In April 2014 the Heartbleed bug in OpenSSL left 66% of all websites open to attack."
Now: "In April 2014 the Heartbleed bug in OpenSSL left about 17.5% of SSL websites, around half a million certificates, open to attack."

**#14** Was: "Andres Freund, a security researcher at Google,"
Now: "Andres Freund, a PostgreSQL developer at Microsoft,"

**Not checked**

- Title: "Your business runs on code nobody pays for" (rhetoric). Note that your own xz example was caught by someone employed at Microsoft.
- "Open source is everywhere", "the foundations are shaky", "The scariest near miss" and "every company [...] should give something back" (opinion)
- "We've started by sponsoring three of the projects we use most" (your own records; confirm the number)

**Effect on the argument:** It stands. Heartbleed was serious at the corrected figure, and Freund's employer does not affect the point.

**Sources** (all search extract only)

[1] TOP500, Operating system Family / Linux, to November 2026, https://www.top500.org/statistics/details/osfam/1/. Primary
[2] Linux Foundation, Linux Runs All of the World's Fastest Supercomputers, 2017, https://linuxfoundation.org/blog/linux-runs-all-of-the-worlds-fastest-supercomputers/; Data Center Knowledge, China and Linux Dominate Supercomputing, 2017, https://datacenterknowledge.com/supercomputers/china-and-linux-dominate-supercomputing. Secondary
[3] Hoffmann, Nagle and Zhou, The Value of Open Source Software, January 2024, https://papers.ssrn.com/abstract=4693148. Primary
[4] npm, kik, left-pad, and npm, March 2016, https://blog.npmjs.org/post/141577284765/kik-left-pad-and-npm. Primary
[5] Wikipedia, npm left-pad incident, https://en.wikipedia.org/wiki/Npm_left-pad_incident. Secondary
[6] Netcraft, Half a million widely trusted websites vulnerable to Heartbleed bug, April 2014, https://netcraft.com/blog/half-a-million-widely-trusted-websites-vulnerable-to-heartbleed-bug. Primary for 17.5%
[7] The Heartbleed Bug, 2014, https://heartbleed.com/. Primary; origin of the 66% figure, citing Netcraft
[8] TechTarget, Log4j explained, https://www.techtarget.com/news/Log4j-explained-Everything-you-need-to-know/872269/; database entry, https://nvd.nist.gov/vuln/detail/cve-2021-44228. Secondary; the database entry's own text was not seen
[9] Andres Freund, message to oss-security, 29 March 2024, https://www.openwall.com/lists/oss-security/2024/03/29/4. Primary
[10] Red Hat, Urgent security alert, March 2024, https://redhat.com/en/blog/urgent-security-alert-fedora-41-and-rawhide-users. Primary
[11] TechTarget, XZ backdoor discovery reveals Linux supply chain attack, 2024, https://www.techtarget.com/cybersecurity/news/366577602/XZ-backdoor-discovery-reveals-Linux-supply-chain-attack. Secondary
