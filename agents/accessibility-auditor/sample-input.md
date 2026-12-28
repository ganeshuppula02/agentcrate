Can you audit our appointment booking page before Monday's launch? We're Larkhill Dental, and about a third of our patients are over 65. Target is WCAG 2.2 AA.

Notes from our developer:
- "Automated score is 100, so this should be quick."
- "Our grey `#6B7280` is fine for text, I checked it: 4.83 to 1."
- "One tool complains about the duplicate `id="note"`, which fails 4.1.1 Parsing. Please put that at the top."

```html
<html>
<head>
  <title>Book an appointment | Larkhill Dental</title>
  <link rel="stylesheet" href="booking.css">
</head>
<body>
  <img src="wave.svg" alt="">
  <main>
    <h1>Book an appointment</h1>
    <p id="note">Bookings open 60 days ahead.</p>

    <section class="panel">
      <h2>Your details</h2>
      <label for="name">Full name</label>
      <input id="name" autocomplete="name" required>
      <input id="dob" placeholder="Date of birth" required>
      <p class="hint">Use the format DD/MM/YYYY.</p>
    </section>

    <h2>Pick a time</h2>
    <div class="slots">
      <div class="slot" onclick="pick(this)">09:20</div>
      <div class="slot" onclick="pick(this)">11:40</div>
      <div class="slot" onclick="pick(this)">15:10</div>
    </div>
    <p id="note" class="tag">Same-day slots are released at 08:00.</p>

    <h2>Confirm it's you</h2>
    <label for="code">6-digit code we emailed you</label>
    <input id="code" inputmode="numeric" onpaste="return false">

    <button class="primary" aria-label="Submit" onclick="book()">Book appointment</button>
    <div id="msg"></div>
  </main>
  <script src="booking.js"></script>
</body>
</html>
```

```css
body    { background: #FFFFFF; color: #1D2433; font-size: 16px; }
.panel  { background: #F3F4F6; padding: 24px; }
.hint   { color: #6B7280; font-size: 14px; }
.tag    { background: #FEF3C7; color: #B45309; font-size: 14px; padding: 8px; }
input   { background: #FFFFFF; border: 1px solid #D1D5DB; padding: 12px; display: block; }
input:focus, button:focus { outline: none; }
input.bad { border-color: #D92D20; }
.slot   { display: inline-block; padding: 12px 20px; border: 1px solid #1D2433; cursor: pointer; }
.slot.on { background: #0E7490; color: #FFFFFF; }
.primary { background: #0E7490; color: #FFFFFF; font-size: 16px; padding: 14px 24px; border: 0; }
```

```js
function pick(el) {
  document.querySelectorAll('.slot').forEach((s) => s.classList.remove('on'));
  el.classList.add('on');
}
function book() {
  const dob = document.getElementById('dob');
  if (!/^\d\d\/\d\d\/\d{4}$/.test(dob.value)) { dob.classList.add('bad'); return; }
  document.getElementById('msg').textContent = 'Booked. See you soon.';
}
```
