can you write me a commit message for this? its just a small refactor, moved the retry stuff into a helper so its not copy pasted twice. nothing changes for users

our last few messages look like this:

- Add postcode check to delivery form
- Fix wrong currency on refund emails
- Remove old PayPal button

```diff
diff --git a/shop/payments.py b/shop/payments.py
--- a/shop/payments.py
+++ b/shop/payments.py
@@ -3,25 +3,23 @@
 
 API = "https://pay.example.com/v2"
 
-def charge(order):
-    for attempt in range(3):
+
+def post_with_retry(path, body, tries=2):
+    for attempt in range(tries):
         try:
-            r = requests.post(API + "/charge", json=order.as_json(), timeout=30)
-            break
+            return requests.post(API + path, json=body, timeout=10)
         except requests.Timeout:
-            if attempt == 2:
+            if attempt == tries - 1:
                 raise
             time.sleep(1)
+
+
+def charge(order):
+    r = post_with_retry("/charge", order.as_json())
+    print("CHARGE DEBUG", order.as_json())
     return r.json()["id"]
 
 
 def refund(order):
-    for attempt in range(3):
-        try:
-            r = requests.post(API + "/refund", json=order.as_json(), timeout=30)
-            break
-        except requests.Timeout:
-            if attempt == 2:
-                raise
-            time.sleep(1)
+    r = post_with_retry("/refund", order.as_json())
     return r.json()["id"]
diff --git a/shop/templates/footer.html b/shop/templates/footer.html
--- a/shop/templates/footer.html
+++ b/shop/templates/footer.html
@@ -4,3 +4,3 @@
 <footer>
-  <p>Open Mon-Sat, 9 to 5</p>
+  <p>Open Mon-Fri, 9 to 5</p>
 </footer>
```
