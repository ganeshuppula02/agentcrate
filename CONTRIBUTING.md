# Contributing

## Add an agent

1. Check that no existing agent does the job. Improving one beats adding a near-duplicate.
2. Follow [docs/WRITING-AGENTS.md](docs/WRITING-AGENTS.md).
3. Write a `sample-input.md` with a trap in it: a wrong total, a contradiction, a missing fact. An agent
   that only handles clean input hasn't shown much.
4. In a fresh session, give an AI your `agent.md` and the input. Save its answer as `sample-output.md`,
   without improving it. If the answer is poor, fix the agent and run it again.
5. Run `npm run validate` and `npm test`, then open a pull request that names the tool and model you used.

By contributing you agree to release your work under the MIT license. Only submit text you wrote or
may relicense.

## What reviewers check

- One clear job with a deliverable you can check.
- The least access that works. `shell` together with `web` needs a strong reason.
- Every instruction earns its place, and nothing is hidden or aimed at anyone but the user.
- The sample output follows from the agent and the input, and has no real personal data.
- `version` went up if `agent.md` changed.

## Add a tool

Add an entry to `src/tools.js` and a row to `docs/FORMATS.md` with a link to the official format. If the
tool can't enforce access limits, `limits()` must say so.
