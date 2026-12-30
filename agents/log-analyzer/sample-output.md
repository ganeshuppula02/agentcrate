**Act now: someone may have broken into this server.** At 13:31 an address, 203.0.113.77, got the `deploy` password wrong four times, then logged in. Three minutes later that login created a new user, `support2`.

- **Don't delete logs, clear all of /tmp or reboot yet.** They're your evidence. Copy the logs to another computer first.
- Ask your team if that was them. If nobody can confirm it, treat it as a break-in: block that address, lock `deploy` and `support2`, and replace every password and key kept on the server.
- Customer data may be involved, so get experienced security help today.

**What happened:** The disk filled up. A stuck export kept a new 2.1 GB file on every retry until nothing could be written, Postgres stopped at 15:11, and checkout failed. How sure: high, because Postgres names the reason itself.

**Timeline (Berlin time)**
| Time | What happened | Line that shows it |
|---|---|---|
| 13:05 | Mira's order export starts, then its upload fails | "upload timed out, retry 1, keeping /tmp/export-1.csv (2.1 GB)" |
| 13:31 | Outside login after four wrong passwords | "Accepted password for deploy from 203.0.113.77" |
| 13:34 | New user created | "useradd -m support2" |
| 14:02 | First disk warning | "/ is 91% full" |
| 14:41 | Seventh export file kept: 7 x 2.1 GB = 14.7 GB | "retry 7, keeping /tmp/export-7.csv" |
| 15:02 | First failed write | "session: write failed: No space left on device" |
| 15:11 | Postgres stops | "PANIC: could not write to file ... No space left on device" |
| 15:12 | Checkout fails, 4 errors by 15:13 | "connect to 127.0.0.1:5432 refused" |

**Your theory:** Partly right. Postgres did stop, but because the disk was full, not because you've outgrown it. A bigger database plan wouldn't fix this.

**Fix**
1. After copying the logs, check the space with `df -h /` and `ls -lh /tmp/export-*.csv` (both only look).
2. Stop the export, or it will fill the disk again.
3. Move the seven export files to another disk, or delete only those. Deleting is permanent. Leave the database's own files alone, especially `pg_wal`.
4. Start Postgres, check its log, then place a test order.

**Stop it coming back:** have the export delete its file after a failed upload and stop after three tries. Send yourself an alert at 80% disk.

**Not shown in this log:**
- Whether the login and the full disk are connected. Nothing here links them.
- What `deploy` did after 13:34. Look through the rest of `auth.log` and `last -a`.
- Why the upload timed out. Check the storage service's status from 13:05.

**Also seen:** `lena` logged in with a key at 15:20 from a different address. Probably one of you, but confirm it.
