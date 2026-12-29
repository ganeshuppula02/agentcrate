# Agentcrate

An open-source shop of ready-made AI agents that you use right on the page. Pick one by the job you
need done, type or paste what you have, and get finished work back. Then ask for changes, copy the
answer or download it.

There are 200 agents in 12 categories: engineering, writing, marketing, research, data, operations,
design, learning and personal, jobs, money, home, and teaching.

## Use an agent in the AI you already have

Every agent has its own link, such as
<https://ganeshuppula02.github.io/agentcrate/ai/scam-checker.txt>. Press **Open in ChatGPT**
(or Claude, Copilot, Grok, Perplexity) and the message is filled in for you, with anything you typed. Gemini
can't be filled in from a link, so the message is copied for you to paste. For any other AI use **Copy link**,
or **Copy the full text** if it can't open links.

## How agents run on the website

Agents need an AI to run, so visitors connect their own. There is no Agentcrate server or account.

| Choice | What you need |
|---|---|
| OpenRouter | One key for hundreds of models from many companies, including free ones |
| OpenAI, Google Gemini, Claude, xAI, DeepSeek, Groq | A key from that company |
| Ollama, LM Studio | A free model on your own computer |
| Another service | Any OpenAI-style API |

The page asks each service for its current list of models. A service can refuse requests from websites; the
page then says so and suggests OpenRouter. Opened as a Claude artifact, the site uses the viewer's own
Claude account instead.

Keys stay in the page and are forgotten when it closes, unless the visitor ticks "Remember on this device".
On the page, agents see only what is typed or pasted. They can't open files or run commands.

## Installing agents in another AI tool

```sh
npx github:ganeshuppula02/agentcrate search "match bank statement to invoices"
npx github:ganeshuppula02/agentcrate show spreadsheet-reconciler
npx github:ganeshuppula02/agentcrate add spreadsheet-reconciler --tool claude
```

This runs straight from GitHub and needs Node.js 20 or newer and git. The package isn't on npm yet.

## Works with

| `--tool` | Tool | Are the agent's access limits enforced? |
|---|---|---|
| `claude` | Claude Code | Yes |
| `gemini` | Gemini CLI | Yes |
| `opencode` | OpenCode | Yes, for editing, commands and web. Other connected tools (MCP) stay available |
| `copilot` | GitHub Copilot | Mostly. The CLI may add default tools when you select the agent directly |
| `cursor` | Cursor | Read-only agents yes, others no |
| `codex` | Codex CLI | No, so use Codex's own sandbox settings |
| `skill` | Anything that reads `.agents/skills` | No |

When a limit can't be enforced, the installer and the website say so, and the limit is written into
the agent's instructions instead. File formats and sources are in [docs/FORMATS.md](docs/FORMATS.md).

No tool? Use **Copy link** on the website and paste it into ChatGPT, Gemini, Claude or any other AI, or run `agentcrate copy <id>`.

## Commands

```
list [category]   search <words>   show <id>   copy <id>
add <id...>       installed        update      remove <id...>
```

`add` shows what each agent can access and which file it writes, then asks. Use `--dry-run` to
preview, `--global` for all your projects, and `--yes` in scripts. Agentcrate records what it installs
in `.agentcrate.json` and won't overwrite or delete a file you created or edited unless you pass `--force`.

## What each agent includes

- **Plain-language access:** read files, edit files, use the web, run commands.
- **A sample request and the answer** an AI gave when following the agent. Each is a single run, so
  treat it as an example, not a benchmark. We have not yet measured agents against using no agent.
  [How the launch samples were made](docs/WRITING-AGENTS.md#how-the-launch-samples-were-made).
- **Readable instructions.** Agents are text only: no scripts, no install hooks.

Automated checks catch common tricks, but can't prove an agent is safe. See [SECURITY.md](SECURITY.md).

## Development

Needs Node 20 or newer. There are no dependencies to install.

```sh
npm run dev        # build the website and serve it on http://localhost:4321
npm run validate   # check every agent
npm test
npm run test:browser   # needs Playwright
```

| Path | What it is |
|---|---|
| `agents/<id>/` | The catalog: `agent.md`, `sample-input.md`, `sample-output.md` |
| `src/tools.js` | Turns one agent into each tool's file format |
| `src/validate.js` | Quality and security checks |
| `src/link.js` | The text behind each agent's link |
| `site/run.js` | Runs agents on the page |
| `site/` | Website source. `npm run build` writes `dist/` |

`dist/registry.json` is the whole catalog as plain JSON, for anyone building on top of it.

To add an agent, see [CONTRIBUTING.md](CONTRIBUTING.md). MIT licensed.
