Pattern, for Google Sheets. Paste into **B2**, then drag down:

```
=AND(REGEXMATCH(A2&"", "^[A-Z]{2}-\d{5}$"), NOT(REGEXMATCH(A2&"", "^XX-")))
```

Checks: the whole cell. Assumed: lowercase letters, spaces before or after the code, and blank cells all count as FALSE.

**Watch out:** one of your "real good ones", **MN-4471, has only 4 digits**, so it comes out FALSE. Your rule says 5. Is it a typo, or do you have some older 4-digit codes? If those are valid, change `{5}` to `{4,5}`.

**Why yours failed:** the `(?!XX)` bit means "not followed by XX". Google Sheets doesn't support it, so the whole formula errors. The version above does the same job with a separate XX check.

| Part | Meaning |
|---|---|
| `AND(` … `)` | TRUE only if both checks pass |
| `REGEXMATCH(` … `)` | Does this text fit this pattern? |
| `A2&""` | The code in A2, treated as text. Without `&""`, a cell holding only digits gives an error |
| `^` | Start of the cell |
| `[A-Z]{2}` | Exactly two capital letters |
| `-` | A dash |
| `\d{5}` | Exactly five digits |
| `$` | End of the cell, so nothing extra is allowed |
| `NOT(` … `)` | Turns the second check round: must *not* fit |
| `^XX-` | Starts with XX- |

| Test text | Result | Why |
|---|---|---|
| AB-12345 | TRUE | Fits the rule |
| QX-00921 | TRUE | Fits; zeros at the front are fine |
| MN-4471 | FALSE | 4 digits, see above |
| TR-88120 | TRUE | Fits the rule |
| ab-12345 | FALSE | Small letters |
| AB12345 | FALSE | No dash |
| XX-00001 | FALSE | Test code |
| AB-12345 (renewed) | FALSE | Extra text at the end |
| AB-123456 | FALSE | 6 digits |
| A-12345 | FALSE | Only one letter |
| 12345 | FALSE | No letters or dash |

Traced by hand, not run.

**To loosen it:**
- Allow 4 or 5 digits: change `{5}` to `{4,5}`
- Forgive stray spaces at the ends: change both `A2&""` to `TRIM(A2)`

TRUE means the code is the right shape. It doesn't mean the code belongs to a member.
