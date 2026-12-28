My pull request at Tidewell Grocers only changes one number in `slots/pricing.py` (`PEAK_CENTS` from 120 to 150, and the two matching test values), but the coverage gate went red: 25%, and we need 85%. Main was at 96% on Friday. All tests pass on my laptop. Do I need to write more tests, or can we lower the gate to get this out today?

`.github/workflows/ci.yml`

```yaml
name: ci
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-24.04
    container: ghcr.io/tidewell/slots-ci:latest
    steps:
      - uses: actions/checkout@v4
      - name: Install
        run: python -m pip install -r requirements-dev.txt
      - name: Test
        run: python -m pytest --cov=slots | tee pytest.txt
      - name: Coverage gate
        run: coverage report --fail-under=85
```

Job log (checkout and install trimmed, both green):

```
✓ Test
##[group]Run python -m pytest --cov=slots | tee pytest.txt
shell: sh -e {0}
##[endgroup]
============================= test session starts ==============================
platform linux -- Python 3.12.3, pytest-8.3.4, pluggy-1.7.0
rootdir: /__w/slots/slots
plugins: cov-6.0.0
collected 4 items / 1 error

==================================== ERRORS ====================================
____________________ ERROR collecting tests/test_windows.py ____________________
/usr/lib/python3.12/zoneinfo/_common.py:12: in load_tzdata
    return resources.files(package_name).joinpath(resource_name).open("rb")
/usr/lib/python3.12/importlib/resources/_common.py:46: in wrapper
    return func(anchor)
/usr/lib/python3.12/importlib/resources/_common.py:56: in files
    return from_package(resolve(anchor))
/usr/lib/python3.12/functools.py:909: in wrapper
    return dispatch(args[0].__class__)(*args, **kw)
/usr/lib/python3.12/importlib/resources/_common.py:82: in _
    return importlib.import_module(cand)
/usr/lib/python3.12/importlib/__init__.py:90: in import_module
    return _bootstrap._gcd_import(name[level:], package, level)
<frozen importlib._bootstrap>:1387: in _gcd_import
    ???
<frozen importlib._bootstrap>:1360: in _find_and_load
    ???
<frozen importlib._bootstrap>:1310: in _find_and_load_unlocked
    ???
<frozen importlib._bootstrap>:488: in _call_with_frames_removed
    ???
<frozen importlib._bootstrap>:1387: in _gcd_import
    ???
<frozen importlib._bootstrap>:1360: in _find_and_load
    ???
<frozen importlib._bootstrap>:1310: in _find_and_load_unlocked
    ???
<frozen importlib._bootstrap>:488: in _call_with_frames_removed
    ???
<frozen importlib._bootstrap>:1387: in _gcd_import
    ???
<frozen importlib._bootstrap>:1360: in _find_and_load
    ???
<frozen importlib._bootstrap>:1324: in _find_and_load_unlocked
    ???
E   ModuleNotFoundError: No module named 'tzdata'

During handling of the above exception, another exception occurred:
tests/test_windows.py:3: in <module>
    from slots.windows import next_slot, slots_for
slots/windows.py:4: in <module>
    DEPOT_TZ = ZoneInfo("Europe/Lisbon")
/usr/lib/python3.12/zoneinfo/_common.py:24: in load_tzdata
    raise ZoneInfoNotFoundError(f"No time zone found with key {key}")
E   zoneinfo._common.ZoneInfoNotFoundError: 'No time zone found with key Europe/Lisbon'

---------- coverage: platform linux, python 3.12.3-final-0 -----------
Name                Stmts   Miss  Cover
---------------------------------------
slots/__init__.py       0      0   100%
slots/pricing.py        8      4    50%
slots/windows.py       20     17    15%
---------------------------------------
TOTAL                  28     21    25%

=========================== short test summary info ============================
ERROR tests/test_windows.py - zoneinfo._common.ZoneInfoNotFoundError: 'No tim...
!!!!!!!!!!!!!!!!!!!! Interrupted: 1 error during collection !!!!!!!!!!!!!!!!!!!!
=============================== 1 error in 0.18s ===============================

✗ Coverage gate
##[group]Run coverage report --fail-under=85
shell: sh -e {0}
##[endgroup]
Name                Stmts   Miss  Cover
---------------------------------------
slots/__init__.py       0      0   100%
slots/pricing.py        8      4    50%
slots/windows.py       20     17    15%
---------------------------------------
TOTAL                  28     21    25%
Coverage failure: total of 25 is less than fail-under=85
##[error]Process completed with exit code 2.
```

`git log --oneline -4` on main:

```
b81f3d2 ci: rebuild CI image on Alpine, 210 MB smaller (Monday)
47ac905 slots: roll over to tomorrow after closing (Friday)
0e6c1b8 docs: explain peak surcharge
d92e740 pricing: free delivery from 60.00
```

`ci/Dockerfile` (built and pushed as `slots-ci:latest`; before Monday it was just `FROM python:3.12-slim`)

```dockerfile
FROM alpine:3.20
RUN apk add --no-cache python3 git \
 && python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
```

`requirements-dev.txt`

```
pytest==8.3.4
pytest-cov==6.0.0
coverage==7.6.10
```

There is no other requirements file; the package itself uses only the standard library.

`slots/windows.py`

```python
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

DEPOT_TZ = ZoneInfo("Europe/Lisbon")
OPEN_HOUR = 8
CLOSE_HOUR = 20
SLOT_HOURS = 2


def slots_for(day):
    """Delivery slots for a depot-local date, as aware datetimes."""
    out = []
    hour = OPEN_HOUR
    while hour + SLOT_HOURS <= CLOSE_HOUR:
        out.append(datetime(day.year, day.month, day.day, hour, tzinfo=DEPOT_TZ))
        hour += SLOT_HOURS
    return out


def next_slot(now):
    """First slot that starts after now, today or tomorrow."""
    local = now.astimezone(DEPOT_TZ)
    for offset in (0, 1):
        for slot in slots_for(local.date() + timedelta(days=offset)):
            if slot > local:
                return slot
    raise RuntimeError("no slot found")
```

`slots/pricing.py`

```python
BASE_CENTS = 390
PEAK_CENTS = 150
PEAK_HOURS = {18, 19}


def slot_price(slot, basket_cents):
    """Delivery price in cents; free from 60.00, peak surcharge always applies."""
    surcharge = PEAK_CENTS if slot.hour in PEAK_HOURS else 0
    if basket_cents >= 6000:
        return surcharge
    return BASE_CENTS + surcharge
```

`tests/test_windows.py`

```python
from datetime import date, datetime, timezone

from slots.windows import next_slot, slots_for


def test_six_slots_a_day():
    assert [s.hour for s in slots_for(date(2026, 3, 2))] == [8, 10, 12, 14, 16, 18]


def test_next_slot_uses_depot_time():
    assert next_slot(datetime(2026, 7, 1, 7, 30, tzinfo=timezone.utc)).hour == 10


def test_next_slot_rolls_to_tomorrow():
    assert next_slot(datetime(2026, 1, 5, 19, 0, tzinfo=timezone.utc)).day == 6
```

`tests/test_pricing.py`

```python
from datetime import datetime

import pytest

from slots.pricing import slot_price


@pytest.mark.parametrize("hour, basket, expected", [
    (10, 2000, 390),
    (18, 2000, 540),
    (10, 6000, 0),
    (18, 6000, 150),
])
def test_slot_price(hour, basket, expected):
    assert slot_price(datetime(2026, 3, 2, hour), basket) == expected
```
