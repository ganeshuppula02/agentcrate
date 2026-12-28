can you write the release notes for our app? it's called Tidemark, it's a rota app for small cafes. version 4.2, going out tues 12 january 2027. readers are cafe managers, not techy at all. no breaking changes this time so keep it upbeat!

here's what's in it:

- TM-881 shift swap: staff can ask to swap, manager approves
- TM-881 fix swap button overlapping on small phones (only broke in our test build)
- TM-902 remove old "Print rota" page, replaced by Export to PDF (Rota > Share > PDF)
- bump min version to iOS 16, Android 10
- TM-910 fixed clocks change bug, night shifts were showing 1hr short when the clocks went back
- refactor auth service, move to new queue
- TM-915 security: anyone could open another cafe's rota by changing the number at the end of the share link. fixed. old share links stop working on Friday 31 January 2027, people need to make new ones
- TM-920 tip sharing calculator, behind flag, not ready, Dario still working on it
- rota page loads faster
- TM-899 colours for each job role (Plus plan only)
- typo in the holiday request email, reported by Jean at Copper Kettle
