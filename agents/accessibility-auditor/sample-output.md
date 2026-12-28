**Summary:** The page is not ready for Monday. Nobody using a keyboard or switch device can choose a time, and a mistyped date of birth makes the button appear to do nothing. I found 10 issues: 2 block, 7 hinder, 1 annoys. The duplicate `id` is not one of them.

**Also fix before launch (not WCAG):** `book()` checks only the date format. It shows "Booked. See you soon." with no name, no time and no code, and the code supplied never sends the booking anywhere.

**Scope:** the HTML, CSS and JavaScript you pasted, target WCAG 2.2 AA. Not seen: the rendered page, the rest of the site, the email with the code, and any server response.

| # | Impact | WCAG | Where | Problem and who it affects |
|---|---|---|---|---|
| 1 | Blocks | 2.1.1 Keyboard (A); 4.1.2 Name, Role, Value (A) | 3 × `.slot` | Clickable `div`s cannot be focused or operated by keyboard. Screen readers get no role and no selected state. |
| 2 | Blocks | 3.3.1 Error Identification (A); 1.4.1 Use of Color (A) | `#dob`, `book()` | A wrong date only turns the border red. No text says what is wrong, so blind and colour-blind patients, and many others, get no explanation. |
| 3 | Hinders | 3.3.2 Labels or Instructions (A); 1.3.5 Identify Input Purpose (AA) | `#dob` | The only label is a placeholder, which disappears on typing. That is hard on patients with memory difficulties. There is no `autocomplete`. |
| 4 | Hinders | 2.4.7 Focus Visible (AA) | `input:focus, button:focus` | The outline is removed and nothing replaces it, so keyboard users cannot see where they are. |
| 5 | Hinders | 3.3.8 Accessible Authentication (Minimum) (AA) | `#code` | Paste is blocked, so patients must memorise or copy out six digits. |
| 6 | Hinders | 4.1.3 Status Messages (AA) | `#msg` | "Booked. See you soon." is not announced to screen reader users. |
| 7 | Hinders | 2.5.3 Label in Name (A) | `.primary` | The button shows "Book appointment" but is named "Submit". Voice control users who say what they see may get no response. |
| 8 | Hinders | 1.4.3 Contrast (Minimum) (AA) | `.hint` | The date format hint is 4.39:1 on the grey panel. Low-vision patients may miss the format they need. |
| 9 | Hinders | 1.4.11 Non-text Contrast (AA) | 3 × `input` | Field borders are 1.34:1 to 1.47:1, so low-vision patients may not find the fields. |
| 10 | Annoys | 3.1.1 Language of Page (A) | `<html>` | With no `lang`, a screen reader may read the page with the wrong pronunciation. |

## Fixes

**1, 2, 3, 5, 6, 7, 10: HTML.** Native radio buttons bring keyboard support and state. Remove `pick()`.

```html
<!DOCTYPE html>
<html lang="en">

<form id="booking" novalidate>
  <section class="panel">
    <h2>Your details</h2>
    <label for="name">Full name</label>
    <input id="name" autocomplete="name" required aria-describedby="name-error">
    <p id="name-error" class="error"></p>

    <label for="dob">Date of birth</label>
    <p id="dob-hint" class="hint">Use the format DD/MM/YYYY.</p>
    <input id="dob" autocomplete="bday" required aria-describedby="dob-hint dob-error">
    <p id="dob-error" class="error"></p>
  </section>

  <fieldset class="slots" aria-describedby="slot-error">
    <legend><h2>Pick a time</h2></legend>
    <label class="slot"><input type="radio" name="slot" value="09:20"> 09:20</label>
    <label class="slot"><input type="radio" name="slot" value="11:40"> 11:40</label>
    <label class="slot"><input type="radio" name="slot" value="15:10"> 15:10</label>
    <p id="slot-error" class="error"></p>
  </fieldset>
  <p class="tag">Same-day slots are released at 08:00.</p>

  <h2>Confirm it's you</h2>
  <label for="code">6-digit code we emailed you</label>
  <input id="code" inputmode="numeric" autocomplete="one-time-code" required aria-describedby="code-error">
  <p id="code-error" class="error"></p>

  <button class="primary" type="submit">Book appointment</button>
  <div id="msg" role="status"></div>
</form>
```

**4, 8, 9, and the error text for 2: CSS.** Delete the `outline: none` rule and replace the old `.slot`, `.slot.on` and `input` rules.

```css
input   { background: #FFFFFF; border: 1px solid #6B7280; padding: 12px; display: block; }
input:focus-visible, button:focus-visible, .slot:focus-within { outline: 3px solid #1D2433; outline-offset: 2px; }
.hint   { color: #4B5563; font-size: 14px; }
.error  { color: #B42318; margin: 4px 0; }
.error:empty { display: none; }
.slots  { border: 0; margin: 0; padding: 0; }
.slot   { display: inline-block; margin: 4px; padding: 12px 20px; border: 1px solid #1D2433; cursor: pointer; }
.slot input { display: inline-block; accent-color: #0E7490; }
.slot:has(input:checked) { box-shadow: inset 0 0 0 3px #0E7490; }
```

**2, 6: JavaScript.** This says what is wrong and moves focus to the first problem.

```js
const form = document.getElementById('booking');

function check(field, errorId, ok, message) {
  document.getElementById(errorId).textContent = ok ? '' : message;
  field.setAttribute('aria-invalid', String(!ok));
  field.classList.toggle('bad', !ok);
  return ok ? null : field;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const { name, dob, code } = form.elements;
  const slot = form.querySelector('[name="slot"]');
  const picked = form.querySelector('[name="slot"]:checked');
  const iso = dob.value.match(/^(\d{4})-(\d\d)-(\d\d)$/);
  if (iso) dob.value = `${iso[3]}/${iso[2]}/${iso[1]}`;

  const firstBad = [
    check(name, 'name-error', name.value.trim() !== '', 'Enter your full name.'),
    check(dob, 'dob-error', /^\d\d\/\d\d\/\d{4}$/.test(dob.value), 'Enter your date of birth as DD/MM/YYYY, for example 04/11/1956.'),
    check(slot, 'slot-error', Boolean(picked), 'Choose a time.'),
    check(code, 'code-error', /^\d{6}$/.test(code.value.trim()), 'Enter the 6-digit code from your email.')
  ].find(Boolean);
  if (firstBad) { firstBad.focus(); return; }

  // Send the booking here. Run the next line only after the server confirms it.
  document.getElementById('msg').textContent = 'Booked. See you soon.';
});
```

The `iso` lines are there because browsers may autofill a birthday as `YYYY-MM-DD`. Impossible dates such as 99/99/1950 still need a check. I have not run these fixes.

## Contrast

Ratios use the WCAG relative luminance formula on the CSS colours, with the nearest painted background.

| Text or part | Colours used | Ratio | Needs | Result |
|---|---|---|---|---|
| Body text on page | `#1D2433` on `#FFFFFF` | 15.53 | 4.5 | Pass |
| Text in panel | `#1D2433` on `#F3F4F6` | 14.11 | 4.5 | Pass |
| Format hint, 14px | `#6B7280` on `#F3F4F6` | 4.39 | 4.5 | **Fail** |
| Same-day note, 14px | `#B45309` on `#FEF3C7` | 4.51 | 4.5 | Pass, narrowly |
| Main button; selected slot | `#FFFFFF` on `#0E7490` | 5.36 | 4.5 | Pass |
| Field border against panel | `#D1D5DB` on `#F3F4F6` | 1.34 | 3 | **Fail** |
| Field border against page or field | `#D1D5DB` on `#FFFFFF` | 1.47 | 3 | **Fail** |
| Error border against panel | `#D92D20` on `#F3F4F6` | 4.39 | 3 | Pass |
| Fix: hint | `#4B5563` on `#F3F4F6` | 6.87 | 4.5 | Pass |
| Fix: field border | `#6B7280` on `#F3F4F6` | 4.39 | 3 | Pass |
| Fix: error text | `#B42318` on `#F3F4F6` | 5.97 | 4.5 | Pass |
| Fix: selected slot outline | `#0E7490` on `#FFFFFF` | 5.36 | 3 | Pass |

Placeholder colour is not set in the CSS, so I did not check it. The fix removes the placeholder.

## Good practice, not failures

- Add `<meta name="viewport" content="width=device-width, initial-scale=1">`. Without it, phones usually show a shrunken desktop layout.
- Give the two `id="note"` paragraphs different ids, or none.
- Use text larger than 14px for hints and notes, given your patients' ages.

## Checked, no issue

- **Duplicate `id="note"`.** I did not put this at the top because WCAG 2.2 removed 4.1.1 Parsing, and no label, ARIA reference or link points to `note`.
- **"4.83 to 1" for `#6B7280`.** Correct on white, but the hint sits on the grey panel, where it is 4.39.
- **"Automated score is 100."** Such scores cover only part of WCAG. They do not press Tab or submit a wrong date.
- **`alt=""` on `wave.svg`.** Correct if the wave is decoration, as the name suggests.
- **Target size.** Slots have 12px padding above and below the text, so they exceed 24px.

## Test by hand

| Do this | With | Pass looks like |
|---|---|---|
| Press Tab from the date field, arrow keys between times, then Tab again | Keyboard, after the fixes | Focus lands on the first time, arrows change the choice, Tab reaches the code field, and an outline is always visible |
| Enter `4/11/56` and submit | NVDA with Firefox, and VoiceOver on iPhone | Focus moves to the date field and the error is read out |
| Complete a booking | The same screen readers | "Booked. See you soon." is announced without moving focus |
| Say "Click Book appointment" | Voice Control or Voice Access | The button activates |
| Copy the code from the email and paste it | Phone and desktop | All six digits appear |
| Zoom to 400% in a window 1280px wide | Desktop browser | One column, no sideways scrolling, nothing cut off |
| Submit with the wrong code, an expired code and a time just taken | Keyboard and screen reader | Each has a text message, and the details already typed are kept |

These checks cover one page's code. Conformance needs human testing of the finished page and the whole booking process.
