**Do not run this:** it would delete everything in `~/projects`, including your uni work, not just old logs.

`find` works from left to right. `-delete` comes first, so it deletes each file before it ever checks the name or age. Files deleted this way don't go to the Trash.

**It wouldn't free enough space either.** Your log folders add up to 2.4 GB, and you need about 20 GB. Your Downloads folder is 31 GB, so start there and leave `~/projects` alone tonight.

**1. Look first (changes nothing):**

```
du -sh ~/Downloads/* | sort -h | tail -n 20
```

You should see the 20 biggest things in Downloads, largest at the bottom. Look for installers, videos and zip files you can download again.

**2. Then clear them in the Files app**

1. Open Downloads and move what you don't need to the Trash. You can still restore it at this point.
2. Look through the Trash, then empty it. **This cannot be undone**, and you get no space back until you do it.
3. Check your free space:

```
df -h ~
```

The `Avail` column should have gone up by about 20 GB.

**If you still want the old logs gone**

Copy `~/projects` (6.1 GB) to a USB stick or cloud storage first, since you have no backup. Then list the logs:

```
find ~/projects -type f -name "*.log" -mtime +30
```

Every line should end in `.log`, with nothing you need for your uni work. If so, this moves the same files to the Trash:

```
find ~/projects -type f -name "*.log" -mtime +30 -exec gio trash {} +
```

| Part | What it does |
|---|---|
| `find ~/projects` | Looks through that folder and everything inside it |
| `-type f` | Files only, not folders |
| `-name "*.log"` | Only names ending in `.log` |
| `-mtime +30` | Last changed at least 31 full days ago |
| `-exec gio trash {} +` | Moves what it found to the Trash |

If it goes wrong: open the Trash in Files, select the files and choose Restore. That only works until you empty it.

Assumed: standard Ubuntu desktop, and your usual account. I haven't run any of this.
