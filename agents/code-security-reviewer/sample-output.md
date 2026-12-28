**Verdict:** Fix first. Don't go live on Friday until 1 to 5 are done.

Assumed: anyone on the internet can reach the site, and you start it with `python yourfile.py`. I did review the login. It has the most serious hole in the file, despite the "checked by Tom" note.

| # | Risk | Where | Problem in one line |
|---|---|---|---|
| 1 | Critical | `login` | A stranger can sign in without a password |
| 2 | Critical | `cancel` | A stranger can delete any booking |
| 3 | High | `booking` | Any member can see everyone's phone and address |
| 4 | High | last line | Debug mode is on, open to the internet |
| 5 | High | `secret_key` | A guessable key lets someone pose as another member |
| 6 | Medium | `login` | Passwords are stored in a weak form |
| 7 | Medium | `login` | Unlimited password guesses |

### 1. Sign-in can be bypassed (Critical)
Line: `f"SELECT * FROM users WHERE email = '{email}' AND password = '{pw}'"`

What could happen: the email box is pasted straight into the database command. Someone can type text there that changes the command and signs them in as another member.

Fix (this also fixes 6):
```python
from werkzeug.security import check_password_hash

@app.post("/login")
def login():
    user = db().execute(
        "SELECT * FROM users WHERE email = ?", (request.form["email"],)
    ).fetchone()
    if not user or not check_password_hash(user["password"], request.form["password"]):
        return "Wrong email or password", 401
    session["user_id"] = user["id"]
    return redirect("/bookings")
```
Old passwords stop working until you do step 6.

Check it worked: on your own copy, type a single `'` as the email. You should see "Wrong email or password", not an error page.

### 2. Anyone can cancel any booking (Critical)
Line: `con.execute("DELETE FROM bookings WHERE id = ?", (booking_id,))`

What could happen: the comment says "admin only", but nothing checks that, or even that the person is signed in. Someone could work through the booking numbers and delete them all.

Fix:
```python
ADMIN_IDS = {1}  # change to the user id of whoever runs the hall

@app.post("/bookings/<int:booking_id>/cancel")
def cancel(booking_id):
    if session.get("user_id") not in ADMIN_IDS:
        abort(403)
    con = db()
    con.execute("DELETE FROM bookings WHERE id = ?", (booking_id,))
    con.commit()
    return redirect("/bookings")
```
Also add this near the top, so another website can't trigger a cancellation through a signed-in admin's browser:
```python
app.config.update(SESSION_COOKIE_SAMESITE="Lax", SESSION_COOKIE_SECURE=True)
```
The second setting needs the live site to use https.

Check it worked: sign in as an ordinary test member and try to cancel. You should get "Forbidden".

### 3. Members can see each other's details (High)
Line: `"SELECT * FROM bookings JOIN users ON users.id = bookings.user_id WHERE bookings.id = ?"`

What could happen: a member changes the number in the web address and reads someone else's name, phone number and home address.

Fix: add this in `booking`, just before `return render_template(...)`:
```python
    if row["user_id"] != session["user_id"] and session["user_id"] not in ADMIN_IDS:
        abort(404)
```
Check it worked: make two test members. One opening the other's booking should get "Not Found".

### 4. Debug mode is on (High)
Line: `app.run(host="0.0.0.0", debug=True)`

What could happen: error pages show your code to visitors. They also include a console that can run commands on your server, protected only by a PIN.

Fix:
```python
    app.run(host="127.0.0.1", debug=False)
```
Use this on your own computer. For the live site, follow your host's instructions for running a Flask app.

Check it worked: the startup message should say `Debug mode: off`.

### 5. The secret key is guessable (High)
Line: `app.secret_key = "hal…"` (shortened here)

What could happen: this key signs the cookie that says who is signed in. A member could guess it from their own cookie, then make one for anybody, including the admin.

Fix:
```python
import os
app.secret_key = os.environ["HALL_SECRET_KEY"]
```
Make a new key with `python -c "import secrets; print(secrets.token_hex(32))"` and save it as `HALL_SECRET_KEY` in your host's settings, not in the code.

Check it worked: without that setting, the site should refuse to start.

### 6. Weak password storage (Medium)
`hashlib.md5(...)` is so fast that a stolen database would give up most passwords. Where accounts are created, store `generate_password_hash(password)` instead (same import as fix 1). Existing members need to set a new password.

### 7. Unlimited password guesses (Medium)
Nothing slows down someone trying thousands of passwords. The Flask-Limiter package can cap `/login` at, say, 5 tries a minute. Your host may offer this too.

**Do today:** if the site is already online anywhere, take it down until 1 to 5 are fixed, and replace the secret key.

**Checked and fine:**
- `ORDER BY day {order}` looks like problem 1, but `order` can only be `ASC` or `DESC`.
- The `/bookings` list only shows the signed-in member's own bookings.
- `{{ row.name }}` in an `.html` template is made safe by Flask automatically.

**Could not see:** sign-up, password reset, making a booking, the login page, the templates themselves, or your hosting. Send sign-up next, because fix 6 depends on it.

This covers one file and I haven't run any of it. You'll hold about 200 people's home addresses, so ask someone experienced to test the finished site before launch.
