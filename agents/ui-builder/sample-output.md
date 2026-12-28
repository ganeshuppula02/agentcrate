Save this as `overdue-loans.html` and open it.

```html
<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Overdue loans | Fennel Street Tool Library</title>
<style>
:root {
  --ink: #1F2A2E;
  --paper: #FBF8F3;
  --orange: #E8743B;
  --muted: #55626A;
  --error: #A32018;
  --rule: #D5CEC2;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html { scroll-padding-bottom: 6rem; }
body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font: 1.125rem/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}
header, main { max-width: 75rem; margin: 0 auto; padding: 0 1rem; }
header { padding-top: 1.25rem; padding-bottom: 1rem; border-bottom: 4px solid var(--ink); }
header p { margin: 0; color: var(--muted); font-size: 1rem; }
h1 { margin: 0.25rem 0; font-size: 2.5rem; line-height: 1.1; letter-spacing: -0.02em; }
main { padding-bottom: 6rem; }
ul { list-style: none; margin: 0; padding: 0; }
.loan {
  display: grid;
  grid-template-columns: 5.5rem minmax(0, 1fr);
  gap: 0.75rem 1rem;
  padding: 1.25rem 0;
  border-bottom: 1px solid var(--rule);
}
.late { font-size: 1rem; }
.late strong { display: block; font-size: 3.5rem; line-height: 0.95; font-variant-numeric: tabular-nums; }
.who { overflow-wrap: anywhere; }
.who h2 { margin: 0; font-size: 1.375rem; line-height: 1.25; }
.who p { margin: 0.25rem 0 0; }
.due { color: var(--muted); font-size: 1rem; }
.actions { grid-column: 1 / -1; display: grid; gap: 0.75rem; align-content: start; }
.actions a, button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3.25rem;
  padding: 0.5rem 1.25rem;
  border: 2px solid var(--ink);
  border-radius: 4px;
  color: var(--ink);
  font: inherit;
  font-size: 1rem;
  font-weight: 400;
  text-decoration: none;
}
button { background: var(--orange); cursor: pointer; }
button[aria-disabled="true"] { background: var(--paper); border-style: dashed; cursor: progress; }
.nophone { margin: 0; align-self: center; color: var(--muted); font-size: 1rem; }
.problem { grid-column: 1 / -1; margin: 0; color: var(--error); font-weight: 600; }
a:focus-visible, button:focus-visible, h1:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
.message { padding: 2.5rem 0; max-width: 34rem; }
.message h2 { margin: 0 0 0.5rem; font-size: 1.5rem; }
.message p { margin: 0 0 1.25rem; }
.bone { background: var(--rule); height: 1.5rem; border-radius: 2px; }
.bone.tall { height: 3.5rem; }
.bone.short { width: 55%; margin-top: 0.6rem; }
#notice {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 1rem;
  background: var(--ink);
  color: var(--paper);
  text-align: center;
}
#notice.quiet, .sr {
  position: absolute;
  left: auto;
  right: auto;
  bottom: auto;
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (min-width: 40rem) {
  header, main { padding-left: 1.5rem; padding-right: 1.5rem; }
  .loan { grid-template-columns: 7rem minmax(0, 1fr); }
  .actions { grid-column: 2; grid-template-columns: 14rem 12rem; }
}
@media (min-width: 62rem) {
  .loan { grid-template-columns: 7rem minmax(0, 1fr) auto; }
  .actions { grid-column: 3; }
}
</style>
</head>
<body>
<header>
  <p>Fennel Street Tool Library</p>
  <h1 id="count" tabindex="-1">Overdue loans</h1>
  <p id="asof"></p>
</header>
<main id="main"></main>
<div id="notice" class="quiet" role="status"></div>
<script>
const TODAY = '2026-03-12';
const TIMEOUT_MS = 10000;
const DAY_MS = 86400000;
const params = new URLSearchParams(location.search);
const SCREEN = params.get('state');
const ACTION = params.get('action');

const SAMPLE = [
  {"id": 311, "tool": "Cordless drill, 18V", "member": "Imran Sadiq", "phone": "020 7946 0112", "due": "2026-03-05", "returned": null},
  {"id": 318, "tool": "Tile cutter", "member": "Jo Whitlock", "phone": "020 7946 0145", "due": "2026-03-12", "returned": null},
  {"id": 302, "tool": "Pressure washer", "member": "Carys Bevan", "phone": "020 7946 0178", "due": "2026-03-09", "returned": "2026-03-10"},
  {"id": 297, "tool": "Floor sander (with edging attachment and dust bag)", "member": "Maximiliane Featherstonehaugh-Oyelaran", "phone": null, "due": "2026-02-27", "returned": null},
  {"id": 322, "tool": "Extension ladder, 6m", "member": "Dev Patel", "phone": "020 7946 0190", "due": "2026-03-11", "returned": null}
];

const wait = (ms) => new Promise((done) => setTimeout(done, ms));
let loadTries = 0;
const returnTries = new Map();

const api = {
  async getLoans() {
    loadTries += 1;
    if (SCREEN === 'loading' && loadTries === 1) await wait(TIMEOUT_MS * 2);
    await wait(700);
    if (SCREEN === 'error' && loadTries === 1) throw new Error('offline');
    return SCREEN === 'empty' ? [] : SAMPLE;
  },
  async markReturned(id) {
    const tries = (returnTries.get(id) || 0) + 1;
    returnTries.set(id, tries);
    if (ACTION === 'slow' && tries === 1) await wait(TIMEOUT_MS * 2);
    await wait(900);
    if (ACTION === 'fail' && tries === 1) throw new Error('offline');
    return ACTION === 'conflict' ? 409 : 200;
  }
};

function withTimeout(promise) {
  let timer;
  const limit = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS);
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}

const main = document.getElementById('main');
const count = document.getElementById('count');
const notice = document.getElementById('notice');
const toDay = (iso) => Date.parse(iso + 'T00:00:00Z');
const showDate = (iso, options) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(toDay(iso));
let overdue = [];
let noticeTimer;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function say(text, visible) {
  clearTimeout(noticeTimer);
  notice.className = visible ? '' : 'quiet';
  notice.textContent = text;
  if (visible) {
    noticeTimer = setTimeout(() => {
      notice.className = 'quiet';
      notice.textContent = '';
    }, 8000);
  }
}

function setHeading(text) {
  count.textContent = text;
  document.title = text + ' | Fennel Street Tool Library';
}

function getOverdue(loans) {
  return loans
    .filter((loan) => !loan.returned)
    .map((loan) => ({ ...loan, days: Math.round((toDay(TODAY) - toDay(loan.due)) / DAY_MS) }))
    .filter((loan) => loan.days > 0)
    .sort((a, b) => b.days - a.days);
}

function showLoading() {
  setHeading('Loading loans');
  main.setAttribute('aria-busy', 'true');
  const rows = [1, 2, 3].map(() => {
    const row = el('div', 'loan');
    const text = el('div');
    text.append(el('div', 'bone'), el('div', 'bone short'));
    row.append(el('div', 'bone tall'), text);
    row.setAttribute('aria-hidden', 'true');
    return row;
  });
  main.replaceChildren(...rows);
}

function showMessage(title, body, button) {
  const box = el('div', 'message');
  box.append(el('h2', '', title), el('p', '', body));
  if (button) box.append(button);
  main.replaceChildren(box);
}

function showEmpty() {
  setHeading('0 overdue');
  showMessage('Nothing is overdue', 'Every tool on loan is still within its due date.');
}

function showLoadError() {
  setHeading('Loans did not load');
  const retry = el('button', '', 'Load loans again');
  retry.type = 'button';
  retry.addEventListener('click', () => {
    count.focus();
    load();
  });
  showMessage('Could not reach the loans list',
    'The wifi may have dropped. There may still be overdue tools, so try again before telling a member they are clear.',
    retry);
  say('Loans did not load. Use the Load loans again button.', false);
}

function buildRow(loan) {
  const row = el('li', 'loan');
  const late = el('div', 'late');
  late.append(el('strong', '', String(loan.days)), ' ' + (loan.days === 1 ? 'day late' : 'days late'));

  const who = el('div', 'who');
  who.append(
    el('h2', '', loan.member),
    el('p', '', loan.tool),
    el('p', 'due', 'Due ' + showDate(loan.due, { weekday: 'short', day: 'numeric', month: 'short' }))
  );

  const actions = el('div', 'actions');
  if (loan.phone) {
    const call = el('a', '', 'Call ' + loan.phone);
    call.href = 'tel:' + loan.phone.replace(/[^\d+]/g, '');
    call.append(el('span', 'sr', ', ' + loan.member));
    actions.append(call);
  } else {
    actions.append(el('p', 'nophone', 'No phone number on file'));
  }

  const button = el('button');
  button.type = 'button';
  const label = el('span', '', 'Mark returned');
  button.append(label, el('span', 'sr', ', ' + loan.tool));
  actions.append(button);

  const problem = el('p', 'problem');
  problem.hidden = true;
  row.append(late, who, actions, problem);

  let saving = false;
  button.addEventListener('click', async () => {
    if (saving) return;
    saving = true;
    button.setAttribute('aria-disabled', 'true');
    label.textContent = 'Saving';
    problem.hidden = true;
    say('Saving ' + loan.tool, false);
    try {
      const status = await withTimeout(api.markReturned(loan.id));
      if (status !== 200 && status !== 409) throw new Error('status ' + status);
      removeRow(loan, row, button);
      say(status === 409
        ? loan.tool + ' was already marked returned by another volunteer.'
        : loan.tool + ' marked returned.', true);
    } catch (error) {
      saving = false;
      button.removeAttribute('aria-disabled');
      label.textContent = 'Mark returned';
      problem.textContent = 'Not confirmed. The wifi may have dropped. Press Mark returned again.';
      problem.hidden = false;
      say(loan.tool + ': not confirmed as returned. Press Mark returned again.', false);
    }
  });
  return row;
}

function removeRow(loan, row, button) {
  const hadFocus = document.activeElement === button;
  const neighbour = row.nextElementSibling || row.previousElementSibling;
  overdue = overdue.filter((item) => item.id !== loan.id);
  row.remove();
  if (overdue.length === 0) showEmpty();
  else setHeading(overdue.length + ' overdue');
  if (hadFocus) (neighbour ? neighbour.querySelector('button') : count).focus();
}

async function load() {
  showLoading();
  try {
    overdue = getOverdue(await withTimeout(api.getLoans()));
    if (overdue.length === 0) {
      showEmpty();
    } else {
      setHeading(overdue.length + ' overdue');
      const list = el('ul');
      list.setAttribute('role', 'list');
      list.append(...overdue.map(buildRow));
      main.replaceChildren(list);
    }
    say(overdue.length + ' overdue', false);
  } catch (error) {
    showLoadError();
  } finally {
    main.removeAttribute('aria-busy');
  }
}

document.getElementById('asof').textContent =
  'Longest overdue first, as of ' + showDate(TODAY, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
load();
</script>
</body>
</html>
```

**Direction:** A tally board for a busy desk: large lateness numerals, plain heavy system type and ruled rows that read at arm's length, with orange kept for the one action that changes a record.

**States**

| State | How to open it |
|---|---|
| Full list, successful return | open the file with no parameters |
| Loading, then timeout | `?state=loading` (placeholder rows for 10 seconds, then the error) |
| Nothing overdue | `?state=empty`, or mark all three tools returned |
| Could not load, with retry | `?state=error` (the retry succeeds) |
| Return fails | `?action=fail` (first press on each row fails, the second works) |
| Return hangs on bad wifi | `?action=slow` (gives up after 10 seconds, the second press works) |
| Already returned by someone else (409) | `?action=conflict` |

"Saving" shows on the button during every return. There is no "nothing matches" state because there is no search or filter.

**Changed from the brief**

- **The count is 3, not 5.** Five is the number of records. The tile cutter is due today, so it is not overdue until tomorrow, and the pressure washer came back on 10 March. The three left are the floor sander (13 days), drill (7) and ladder (1).
- **Button text is ink, not white.** White on `#E8743B` is 3.00:1, and 16px regular text needs 4.5:1, so the brand guide's claim does not hold at this size. Ink on the same orange is 4.89:1.
- **Buttons have an ink outline.** Orange against the paper is only 2.83:1, below the 3:1 used for control edges. The outline is 13.87:1.
- **The floor sander has no call link.** Its phone number is `null`, so the row says "No phone number on file".

Other text pairs, from the WCAG luminance formula: ink on paper and paper on ink 13.87:1, muted `#55626A` on paper 5.93:1, error `#A32018` on paper 7.14:1.

**Assumptions**

- A 409 removes the row and says another volunteer got there first, since the tool is back either way.
- After a timeout the return may have been saved. The row says "Not confirmed", and pressing again is safe because a 409 is handled.
- The member's name is the largest text in each row, after the days late, because that is who the volunteer is calling.
- There is no undo, because the API you described has no call for it. A mistaken tap needs correcting elsewhere.
- `TODAY` is fixed at 2026-03-12. Before launch, set it from the library's local date.
- To go live, replace the two functions in `api` with `fetch` calls. `getLoans` should throw on any non-2xx response; `markReturned` should return the status code.

**Not tested:** I have not opened this in a browser, on the tablet, with a keyboard or with a screen reader. The 360px and 1280px layouts were checked by reading the CSS only. No real API calls were made.
