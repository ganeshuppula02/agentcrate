Please review this before I merge it. It goes out with tonight's payout run at our company, Saltmarsh Rentals (we pay holiday-home owners their share of bookings).

**PR #212: Simplify payout client, unique idempotency keys**

> The bank rejected a payout we had corrected and re-issued last week, because the idempotency key was reused. Keys are now unique. Also moved the key into `build_headers`, flattened the retry loop, and removed a duplicate amount check. No other behaviour change. Tests pass.

```diff
diff --git a/payouts/client.py b/payouts/client.py
--- a/payouts/client.py
+++ b/payouts/client.py
@@ -15,10 +15,6 @@ class PayoutFailed(Exception):
 
 def send_payout(session, payout, attempts=3):
     """Send one payout and return the bank's transfer reference."""
-    if payout.amount_cents <= 0:
-        raise ValueError("amount must be positive")
-    headers = build_headers()
-    headers["Idempotency-Key"] = f"payout-{payout.id}"
     body = {
         "iban": payout.iban,
         "amount": payout.amount_cents,
@@ -26,14 +22,16 @@ def send_payout(session, payout, attempts=3):
     }
     for attempt in range(attempts):
         try:
-            resp = session.post(URL, json=body, headers=headers, timeout=5)
-        except (requests.Timeout, requests.ConnectionError):
-            time.sleep(2 ** attempt)
-            continue
-        if resp.status_code >= 500:
-            time.sleep(2 ** attempt)
-            continue
-        if resp.status_code >= 400:
-            raise PayoutFailed(f"bank rejected payout {payout.id}: {resp.status_code}")
-        return resp.json()["reference"]
-    raise PayoutFailed(f"payout {payout.id} failed after {attempts} attempts")
+            resp = session.post(URL, json=body, headers=build_headers(payout), timeout=5)
+            if resp.status_code < 500:
+                break
+            log.warning("payout %s: bank returned %s", payout.id, resp.status_code)
+        except (requests.Timeout, requests.ConnectionError) as exc:
+            log.warning("payout %s: %s", payout.id, exc)
+        time.sleep(2 ** attempt)
+    else:
+        log.error("payout %s failed after %s attempts", payout.id, attempts)
+        return None
+    if resp.status_code >= 400:
+        raise PayoutFailed(f"bank rejected payout {payout.id}: {resp.status_code}")
+    return resp.json()["reference"]
diff --git a/payouts/headers.py b/payouts/headers.py
--- a/payouts/headers.py
+++ b/payouts/headers.py
@@ -1,8 +1,11 @@
+from uuid import uuid4
+
 from payouts.config import API_TOKEN
 
 
-def build_headers():
+def build_headers(payout):
     return {
         "Authorization": f"Bearer {API_TOKEN}",
         "Content-Type": "application/json",
+        "Idempotency-Key": f"payout-{payout.id}-{uuid4().hex[:8]}",
     }
diff --git a/tests/test_client.py b/tests/test_client.py
--- a/tests/test_client.py
+++ b/tests/test_client.py
@@ -1,4 +1,6 @@
-from unittest.mock import Mock
+from unittest.mock import Mock, patch
+
+import requests
 
 from payouts.client import send_payout
 from payouts.models import Payout
@@ -14,3 +16,11 @@ def test_returns_bank_reference():
     session = Mock()
     session.post.return_value = ok("TR-9")
     assert send_payout(session, PAYOUT) == "TR-9"
+
+
+@patch("payouts.client.time.sleep")
+def test_retries_after_timeout(sleep):
+    session = Mock()
+    session.post.side_effect = [requests.Timeout("read timed out"), ok("TR-10")]
+    assert send_payout(session, PAYOUT) == "TR-10"
+    assert session.post.call_count == 2
```

These files are not changed by the PR:

`payouts/job.py`

```python
import logging

from payouts.client import PayoutFailed, send_payout

log = logging.getLogger(__name__)


def run(store, session):
    """Nightly job: send every payout that is due and not yet sent."""
    for payout in store.due():
        try:
            reference = send_payout(session, payout)
        except PayoutFailed:
            log.warning("payout %s stays due, retrying tomorrow", payout.id)
            continue
        store.mark_sent(payout.id, reference)
```

`payouts/models.py`

```python
from dataclasses import dataclass


@dataclass(frozen=True)
class Payout:
    id: int
    iban: str
    amount_cents: int
    currency: str = "EUR"

    def __post_init__(self):
        if self.amount_cents <= 0:
            raise ValueError("amount_cents must be positive")
```

From the bank's API docs: "A transfer request that repeats an `Idempotency-Key` seen in the last 72 hours returns the original transfer and moves no money. Requests may complete after the client has disconnected."
