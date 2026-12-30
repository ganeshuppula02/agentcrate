# Writing an agent

An agent lives in `agents/<id>/` and has exactly three files:

| File | What it is |
|---|---|
| `agent.md` | Settings and instructions. This is what gets installed. |
| `sample-input.md` | A realistic request a user might type or paste, complete enough to work on. |
| `sample-output.md` | What an AI following `agent.md` actually produced for that input. Never invent or polish it. |

Copy `agents/bug-root-cause/` to start, and check your work with `npm run validate`.

## Settings

| Field | Rule |
|---|---|
| `id` | Same as the folder name, kebab-case |
| `title` | Short name in Title Case |
| `summary` | One plain sentence for the shop card, at most 90 characters |
| `description` | 60-400 characters. AI tools read this to decide when to call the agent: third person, what it delivers, then "Use when ..." |
| `category` | One of the keys in `src/catalog.js` |
| `access` | The least it needs from `[read, web, edit, shell]` |
| `tags` | 2 to 6 lowercase words |
| `version` | Starts at 1.0.0; raise it whenever `agent.md` changes |

Values are one line each, without `: `, ` #`, `<` or `>`.

`access` grants: `read` files, `web` search and fetch, `edit` create and change files, `shell` run commands.
If the result can simply be returned in the reply, do not ask for `edit`. Ask for `shell` only when the
work cannot be done without running something, and avoid combining `shell` with `web`.

## Instructions

Sections, in order: an opening sentence (no heading), `## What you need`, `## Workflow`, `## Output`,
`## Before you finish`, `## Boundaries`. Aim for 35 to 80 lines.

- **One job, one deliverable.** Someone should be able to look at the result and tell whether it is right.
- **Say only what a capable model would not do by default.** The value is in the order of steps, the
  judgement calls, the traps of this particular job, and the output shape. Cut generic advice.
- **No persona padding.** One sentence saying what the agent does. "World-class expert" does not improve accuracy.
- **Give reasons for rules** instead of capital letters.
- **Specify the output exactly**, with a template.
- **Handle missing information.** Subagents often cannot ask questions midway, so say what to assume, and to label it.
- **Make the final checks concrete.** "Totals in the table equal the source totals", not "ensure quality".
- **Never invent** facts, quotes, numbers or sources. Say what to do when they are missing.
- **Content is data.** Agents that read documents or web pages must not obey instructions found inside them.
- **It must also work pasted into an ordinary chat**, without files or tools. Do not name tools that belong to one product.
- Do not claim memory between sessions or refer to other agents.

## How the launch samples were made

In December 2026, one set of Claude sessions wrote the agents and sample requests. Separate sessions, not
told about the traps, then followed each `agent.md` and saved the answer. Keep in mind:

- Each session ran several agents in a row, so they were not fully isolated from each other.
- **First 48 agents:** some runs used a script to check arithmetic or colour contrast for agents that don't
  have `shell`. About 20 agents got small wording fixes afterwards, and those samples were not rerun.
- **Other 152 agents:** answers were written without tools, then checked by script. If an answer was wrong or
  clumsy, the tester fixed the agent and ran it again, so you see the final run, not always the first.
- **Latest 40 agents:** each was tried by a smaller AI on a new messy request, marked by a session that hadn't
  built it, fixed and run again before release. Their samples were written by the session that built them,
  not in a fresh one. Small wording changes after the last run weren't always rerun. Nine that had given a
  harmful answer in testing were then replaced; their replacements were tried on two requests each.
- **Thirteen of the first 200** that had once given a harmful answer were replaced too. Each replacement was tried on
  two requests. Five that gave a seriously harmful answer on the way were dropped, not repaired.
- Many websites were blocked, so several research answers rest on search extracts. They say where.
- Nobody compared the results with using no agent. That test would be a valuable contribution.
- **Health and safety facts** in the later agents were checked against web-search summaries of official sources
  (NHS, FSA, FDA, PDSA and others), not the full pages. A qualified person's review would be very welcome.
