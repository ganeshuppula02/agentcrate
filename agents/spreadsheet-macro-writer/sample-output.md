**Before you run it:** emails can't be called back, so test on a copy first (File > Make a copy) with your own address in every Email cell. I split "press go" into three buttons: look, move, send. People who left go to a tab called "Left members" instead of being deleted, so you can always get them back.

**What it does:** moves everyone marked as left to a second tab, and emails active members with nothing under "Paid on", once each.

**Check these rows first**
- **Hugo:** "Left?" is unclear, so he's skipped. Change it to Left or Active.
- **Eva:** no email address, so she won't get a reminder.
- **Greta:** "yes" instead of a date. She counts as paid.
- **Ida:** her fee is 300, not 600. Is that right? The email will say 300.

**The macro**
```javascript
// ---- Settings: change these if your sheet changes ----
const SHEET = 'Members';
const ARCHIVE = 'Left members';
const SUBJECT = 'Choir fee reminder';
const COLS = ['Name', 'Email', 'Status', 'Fee', 'Paid on', 'Reminded'];

function readPlan_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(SHEET);
  if (!sheet) throw new Error('No sheet called "' + SHEET + '"');
  const rows = sheet.getDataRange().getValues();
  COLS.forEach((c, i) => {
    if (rows[0][i] !== c) throw new Error('Column ' + (i + 1) + ' should be "' + c + '"');
  });
  const plan = { book, sheet, header: rows[0], left: [], remind: [], check: [] };
  rows.slice(1).forEach((r, i) => {
    const item = { row: i + 2, data: r, name: r[0], email: String(r[1]).trim() };
    const status = String(r[2]).trim().toLowerCase();
    if (!r.join('').trim()) return;                      // empty row
    if (status === 'left') plan.left.push(item);
    else if (status !== 'active') plan.check.push(item.name + ': status "' + r[2] + '"');
    else if (r[4] !== '' || r[5] !== '') return;         // paid, or already reminded
    else if (!item.email.includes('@')) plan.check.push(item.name + ': no email');
    else plan.remind.push(item);
  });
  return plan;
}

function names_(list) { return list.map(x => x.name).join(', ') || 'nobody'; }

// Changes nothing.
function preview() {
  const p = readPlan_();
  SpreadsheetApp.getUi().alert(
    'Move to archive (' + p.left.length + '): ' + names_(p.left) +
    '\n\nRemind (' + p.remind.length + '): ' + names_(p.remind) +
    '\n\nCheck by hand: ' + (p.check.join('; ') || 'nothing'));
}

function yes_(question) {
  const ui = SpreadsheetApp.getUi();
  return ui.alert(question, ui.ButtonSet.YES_NO) === ui.Button.YES;
}

function moveLeftMembers() {
  const p = readPlan_();
  if (!p.left.length || !yes_('Move ' + p.left.length + ' people to "' + ARCHIVE + '"?')) return;
  let archive = p.book.getSheetByName(ARCHIVE);
  if (!archive) {
    archive = p.book.insertSheet(ARCHIVE);
    archive.appendRow(p.header);
  }
  p.left.forEach(x => archive.appendRow(x.data));        // copy first
  SpreadsheetApp.flush();
  // Bottom up, so a deletion never shifts a row we still have to delete.
  p.left.slice().reverse().forEach(x => p.sheet.deleteRow(x.row));
}

function sendReminders() {
  const p = readPlan_();
  if (!p.remind.length || !yes_('Send ' + p.remind.length + ' emails? They cannot be called back.')) return;
  if (MailApp.getRemainingDailyQuota() < p.remind.length) throw new Error('Too many emails for today');
  p.remind.forEach(x => {
    MailApp.sendEmail(x.email, SUBJECT,
      'Hi ' + x.name + ',\n\nOur list shows your choir fee of ' + x.data[3] +
      ' kr as unpaid. If you have already paid, please tell me.\n\nThanks,\nElin');
    p.sheet.getRange(x.row, 6).setValue(new Date());     // mark straight away
    SpreadsheetApp.flush();
  });
}
```

**Put it in**
1. Open the copy. Choose Extensions > Apps Script.
2. Delete what's in the editor, paste the code and save.
3. Choose `preview` in the menu at the top and press Run.
4. Google asks for permission to change this sheet and send email as you. Allow it only because this is code you pasted in yourself.
5. The message box opens in the sheet's tab, so switch back.

**Test it**

Run `preview` first. On your rows it should show:
- Move to archive (3): Bo Ek, Cilla Norén, David Holm
- Remind (2): Farid Amini, Ida Falk
- Check by hand: Eva Sund: no email; Hugo Berg: status "Left?"

Then run `moveLeftMembers` and say yes. Six people stay in Members and three are in "Left members". Run `sendReminders`: two emails go out and today's date appears under "Reminded". Run `preview` again and it should show nobody to move or remind.

If the copy works, repeat this in the real sheet.

**How it works**
- `readPlan_` reads the sheet and sorts people into groups. It ignores spaces and capitals.
- `preview` shows the groups and changes nothing.
- `moveLeftMembers` copies people across first, then removes them from the bottom up.
- `sendReminders` sends one email per person and marks each straight away, so nobody gets two.
- To remind someone again later, clear their "Reminded" cell.

**If it goes wrong**
- *No sheet called "Members"*: the tab name is different. Change it in the settings at the top.
- *Column 5 should be "Paid on"*: a heading was renamed or moved. Put it back, or change the list at the top.

**Why yours failed**
- **Cilla:** deleting Bo's row moved her up into the row the script had just finished, so she was skipped.
- **David:** "left " with a small l and a space isn't the same as "Left".

I haven't run this in your sheet, so please don't skip the copy.
