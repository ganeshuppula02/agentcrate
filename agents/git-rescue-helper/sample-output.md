**Don't run `git reset --hard HEAD~2`.** It would wipe your unfinished edits to `prices.html`, and it wouldn't fix the live site.

**What happened:** Your 2 commits (saved changes) went onto `main` instead of `new-menu`. They have also been pushed, meaning sent to the shared copy online.

**Is anything lost?** No. Both commits are safe, and your unfinished edits are still on your computer. Step 1 protects them.

**One thing to know:** you said you hadn't pushed, but `origin/main` (the online copy) is on the same commit as your `main`. Some editors push for you when you commit. So the new prices may already be on the live site, and Bram may have them too. That's why we undo them with new commits instead of erasing them.

Tell Bram before you start, and ask him not to push to `main` until you're done. If your repo doesn't allow pushing straight to `main`, ask whoever runs it.

**1. Back up (nothing is lost)**

```
git branch backup-main
git stash push -u -m "half-finished edits"
git status
```

This bookmarks your commits and puts your unfinished edits safely aside. `-u` includes the new file, `allergens.html`. Both files will look undone or missing until step 4.

You should see: `nothing to commit, working tree clean`

**2. Undo the 2 commits on `main`**

```
git pull --ff-only
git revert --no-edit 0787dce
git revert --no-edit 24061bd
git diff c927212
```

Each `revert` adds a new commit that cancels an old one, newest first.

You should see: the last command prints nothing, so `main` matches how it was before your 2 commits. If Bram has pushed work of his own, you'll see only his changes.

Then update the online copy:

```
git push origin main
```

The live site should rebuild without the new menu.

**3. Copy the 2 commits onto `new-menu`**

```
git switch new-menu
git cherry-pick 24061bd 0787dce
```

`cherry-pick` makes fresh copies, oldest first. Because they're new commits, they'll merge into `main` normally when the menu is ready.

**4. Bring back your unfinished edits**

```
git stash pop
```

You should see: `prices.html` as modified and `allergens.html` as untracked, now on `new-menu`.

**Check it worked:**

```
git log --oneline -3
```

It should list "New prices for spring menu", "Start new menu page", then "Fix phone number on home page". The first two will have new ids. Check the live site too.

**If a step looks wrong:** stop there. If you see the word `CONFLICT`, two changes touch the same lines. Back out with `git revert --abort` in step 2 or `git cherry-pick --abort` in step 3. Your 2 commits are always on `backup-main` (`git switch backup-main` shows them), and until step 4 your edits are in `git stash list`. Paste me what you see.

**Next time:** run `git status` before you commit. The first line tells you which branch you're on.

Assumed: your unfinished edits belong with the new menu, and `new-menu` is as your log shows it. I've only seen what you pasted and haven't run anything.
