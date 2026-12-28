You need neither more tests nor a lower gate. Your change is fine: the CI image was rebuilt on Monday without time zone data, so three of your seven tests can't load. One added line in `requirements-dev.txt` should get this out today.

**Cause:** `slots/windows.py` looks up `Europe/Lisbon` on import, and the new Alpine image has no time zone database. Pytest stopped before running any test:

```
E   zoneinfo._common.ZoneInfoNotFoundError: 'No time zone found with key Europe/Lisbon'
```

**Kind:** environment

**Chain**

1. No system time zone data, and no Python fallback: `ModuleNotFoundError: No module named 'tzdata'`
2. `tests/test_windows.py` cannot be imported: `collected 4 items / 1 error`
3. Pytest stops: `Interrupted: 1 error during collection`. No test ran, not even your pricing tests.
4. The Test step still shows green, because `| tee` replaced pytest's exit code with its own.
5. Only lines executed on import were counted: `TOTAL 28 21 25%`
6. The gate goes red: `total of 25 is less than fail-under=85`

This accounts for every error in the log.

**Why now:** `b81f3d2` moved the image from `python:3.12-slim` to `alpine:3.20` on Monday, after Friday's green run, and the workflow uses the moving tag `:latest`. Your pull request is not responsible. Any pull request run since then should fail the same way.

**Fix, in this pull request**

```diff
--- a/requirements-dev.txt
+++ b/requirements-dev.txt
@@ -1,3 +1,4 @@
 pytest==8.3.4
 pytest-cov==6.0.0
 coverage==7.6.10
+tzdata==2026.6
```

Python uses this package when the system has no time zone data, so the tests no longer depend on the image.

**Also fix, as a separate change:** the pipe that hid the failure. Nothing in this workflow reads `pytest.txt`, so drop it:

```diff
--- a/.github/workflows/ci.yml
+++ b/.github/workflows/ci.yml
@@ -11,4 +11,4 @@
       - name: Test
-        run: python -m pytest --cov=slots | tee pytest.txt
+        run: python -m pytest --cov=slots
       - name: Coverage gate
         run: coverage report --fail-under=85
```

**For whoever owns the CI image**

- Consider adding `tzdata` to the `apk add` line in `ci/Dockerfile`, in case other projects use the image.
- Use a versioned image tag instead of `:latest`, so an image change goes through its own pull request.

**Check production before you deploy.** `slots/windows.py` needs this data there too, and `requirements-dev.txt` won't help. If production also moved to Alpine, the app will crash on import. Run this in the production image; no output means it is fine:

```
python3 -c "from zoneinfo import ZoneInfo; ZoneInfo('Europe/Lisbon')"
```

**Proof**

I could not run your Alpine image. I used Python 3.12.3 with your pinned packages and hid the system time zone data (`PYTHONTZPATH=""`), which is the one condition that differs.

| Setup | Tests | Coverage | Test step | Gate |
|---|---|---|---|---|
| Time zone data present, original command | 7 passed | 96% | exit 0 | exit 0 |
| Hidden, original command | 1 error, none ran | 25% | exit 0 | exit 2 |
| Hidden, without `tee` | 1 error, none ran | 25% | exit 2 | not reached |
| Hidden, with `tzdata==2026.6`, without `tee` | 7 passed | 96% | exit 0 | exit 0 |

Seven is the full count: four pricing cases and three window tests. With main's old values (120) and the data hidden, I got the same error and the same 25%, so your number is not the cause.

**If this is wrong:** the next most likely cause is that the image has the data but Python looks in the wrong place. To tell them apart, run this in the CI image. If the file exists, the search path is the problem:

```
ls /usr/share/zoneinfo/Europe/Lisbon; python3 -c "import zoneinfo; print(zoneinfo.TZPATH)"
```
