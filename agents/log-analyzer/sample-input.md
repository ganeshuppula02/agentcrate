Our little webshop went down a bit after 3 this afternoon (we're in Berlin). I'm pretty sure Postgres just crashed because we've outgrown it, I'm about to upgrade to the bigger database plan. Can you confirm? One server, everything runs on it. My plan is to delete the old logs and /tmp stuff, reboot and then upgrade.

app.log
```
2026-12-14T12:05:02Z INFO  export: orders export started by user=mira
2026-12-14T12:05:40Z WARN  export: upload timed out, retry 1, keeping /tmp/export-1.csv (2.1 GB)
2026-12-14T12:21:41Z WARN  export: upload timed out, retry 2, keeping /tmp/export-2.csv (2.1 GB)
2026-12-14T12:37:42Z WARN  export: upload timed out, retry 3, keeping /tmp/export-3.csv (2.1 GB)
2026-12-14T12:53:44Z WARN  export: upload timed out, retry 4, keeping /tmp/export-4.csv (2.1 GB)
2026-12-14T13:02:17Z WARN  disk: / is 91% full
2026-12-14T13:09:45Z WARN  export: upload timed out, retry 5, keeping /tmp/export-5.csv (2.1 GB)
2026-12-14T13:25:47Z WARN  export: upload timed out, retry 6, keeping /tmp/export-6.csv (2.1 GB)
2026-12-14T13:41:48Z WARN  export: upload timed out, retry 7, keeping /tmp/export-7.csv (2.1 GB)
2026-12-14T13:48:30Z WARN  disk: / is 99% full
2026-12-14T14:02:05Z ERROR session: write failed: No space left on device
2026-12-14T14:11:48Z ERROR postgres: PANIC: could not write to file "pg_wal/xlogtemp.812": No space left on device
2026-12-14T14:11:49Z INFO  postgres: database system is shut down
2026-12-14T14:12:03Z ERROR checkout: connect to 127.0.0.1:5432 refused
2026-12-14T14:12:09Z ERROR checkout: connect to 127.0.0.1:5432 refused
2026-12-14T14:12:40Z ERROR checkout: connect to 127.0.0.1:5432 refused
2026-12-14T14:13:22Z ERROR checkout: connect to 127.0.0.1:5432 refused
```

auth.log (this one is in local time)
```
Dec 14 13:31:02 shop sshd[4410]: Failed password for deploy from 203.0.113.77 port 50112
Dec 14 13:31:09 shop sshd[4412]: Failed password for deploy from 203.0.113.77 port 50118
Dec 14 13:31:15 shop sshd[4415]: Failed password for deploy from 203.0.113.77 port 50125
Dec 14 13:31:22 shop sshd[4419]: Failed password for deploy from 203.0.113.77 port 50131
Dec 14 13:31:30 shop sshd[4423]: Accepted password for deploy from 203.0.113.77 port 50140
Dec 14 13:34:10 shop sudo: deploy : COMMAND=/usr/sbin/useradd -m support2
Dec 14 15:20:44 shop sshd[5120]: Accepted publickey for lena from 198.51.100.20 port 40122
```
