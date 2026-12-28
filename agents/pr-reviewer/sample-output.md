**Verdict: fix first.** Do not use this for tonight's run: a single timeout can pay an owner twice, and a bank outage marks unpaid owners as paid.

The description says "no other behaviour change". There are two, and both move money wrongly.

**1. [Blocker] `payouts/headers.py:10` Every retry gets a new idempotency key, so the bank treats it as a new transfer**

- **Fails when:** the bank completes a payout but the reply takes over 5 seconds. `send_payout` tries again and `build_headers(payout)` (`payouts/client.py:25`, inside the loop) creates a new random key. The bank sends the money again. It should return the original transfer.
- **Evidence:** ran it. With a fake bank that follows the documented key rule and one timeout after success, payout 7 for 1,200.00 produced two transfers, `TR-1` and `TR-2`. The old code produced one.
- **The new test misses it:** `test_retries_after_timeout` (`tests/test_client.py:22`) checks that two calls were made, not that both carried the same key.
- **Fix:** derive the key from what is being paid. Retries then share a key, and a corrected payout gets a new one, which was the goal of this PR.

```python
from hashlib import sha256

def build_headers(payout):
    details = f"{payout.iban}|{payout.amount_cents}|{payout.currency}"
    fingerprint = sha256(details.encode()).hexdigest()[:16]
    return {
        "Authorization": f"Bearer {API_TOKEN}",
        "Content-Type": "application/json",
        "Idempotency-Key": f"payout-{payout.id}-{fingerprint}",
    }
```

Add this to the retry test:

```python
    keys = [c.kwargs["headers"]["Idempotency-Key"] for c in session.post.call_args_list]
    assert keys[0] == keys[1]
```

**Before the first run with any new key format:** check payouts still due from the last 72 hours against the bank's records. If one timed out under the old key but went through, the new key will pay it again.

**2. [Blocker] `payouts/client.py:34` After the last failed attempt it returns `None` instead of raising, so the payout is marked as sent**

- **Fails when:** the bank returns 503 three times. `send_payout` returns `None`, `run` in `payouts/job.py:16` calls `mark_sent(payout.id, None)`, and the owner is never paid or retried. The payout should stay due until tomorrow.
- **Evidence:** ran it. After three 503s the store held `{7: None}` and nothing was due. With the old code, payout 7 stayed due. No test covers running out of attempts.
- **Fix:** replace `return None` with the line that was removed, and add a test for three failures:

```python
        raise PayoutFailed(f"payout {payout.id} failed after {attempts} attempts")
```

**Fix both together.** With only finding 2 fixed, a payout that timed out but went through stays due and is paid again the next night. With both fixes in place, my simulation gave one transfer per payout, kept failed ones due, and paid a corrected payout under its new details.

**Checked and fine**

- **Removed amount check:** `Payout.__post_init__` rejects zero and negative amounts, and the class is frozen, so the check really was a duplicate.
- **Flattened loop:** 4xx still raises `PayoutFailed` without a retry, and 5xx and connection errors still retry with the same waits.

**Not checked**

- **`payouts/client.py:1-14`** is not in the diff. The new code uses `log`; if it is not defined there, the first failed attempt raises `NameError`. The new timeout test would catch that, so "tests pass" suggests it is defined.
- **Other callers of `build_headers()`.** It now needs an argument, so any other caller would raise `TypeError`. Search for it.
- **The bank's real behaviour.** You say the bank *rejected* the reused key, but the docs quoted say a repeat *returns the original transfer*. If the docs are right, a corrected payout could look successful while no new money moves. Ask the bank which is true, and check last week's case.
- **How I ran it:** I rebuilt the files from your diff, with my own version of the lines I could not see and a simulated bank and store. I did not run your full test suite.
