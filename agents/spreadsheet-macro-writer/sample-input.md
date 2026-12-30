Hi, treasurer of a small choir in Uppsala here. Google Sheet, tab is called Members. I want a script that deletes everyone who has left and sends an email reminder to everybody who hasn't paid the fee. I'd like to just press go. I tried this one from a forum but some people always stay, Cilla and David for example:

```
function removeLeft() {
  var s = SpreadsheetApp.getActiveSheet();
  var last = s.getLastRow();
  for (var i = 2; i <= last; i++) {
    if (s.getRange(i, 3).getValue() == "Left") s.deleteRow(i);
  }
}
```

It looks like this (names changed), headings in row 1:

| Name | Email | Status | Fee | Paid on | Reminded |
|---|---|---|---|---|---|
| Anna Lindqvist | anna@example.com | Active | 600 | 2026-11-02 | |
| Bo Ek | bo@example.com | Left | 600 | | |
| Cilla Norén | cilla@example.com | Left | 600 | | |
| David Holm | david@example.com | "left " | 600 | | |
| Eva Sund | | Active | 600 | | |
| Farid Amini | farid@example.com | Active | 600 | | |
| Greta Öst | greta@example.com | Active | 600 | yes | |
| Hugo Berg | hugo@example.com | Left? | 600 | | |
| Ida Falk | ida@example.com | Active | 300 | | |

(David's really does have a space after it, no quotes in the sheet.) Email from me, Elin. I'm not a programmer!
