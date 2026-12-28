help, I've messed up our cafe website repo. I made 2 commits on main that should have gone on the new-menu branch. main is what the live site gets built from and my colleague Bram works off it too. I haven't pushed anything so I think I just need `git reset --hard HEAD~2`, is that right?? That's what a video said

I'm also halfway through a couple of edits I haven't committed and don't want to lose

```
$ git status
On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   prices.html

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	allergens.html

no changes added to commit (use "git add" and/or "git commit -a")

$ git log --oneline --decorate -4
0787dce (HEAD -> main, origin/main) New prices for spring menu
24061bd Start new menu page
c927212 (new-menu) Fix phone number on home page
6da1177 Add opening hours
```
