# Tool formats

What `src/tools.js` writes, checked in December 2026. **Source** means we read the official docs or
source code. **Search** means we saw only search excerpts of the official docs, so recheck those first.
Generated files are tested for valid syntax, but have not all been loaded in the real tools.

| Tool | Project file | Global file (under home) | Checked |
|---|---|---|---|
| [Claude Code](https://code.claude.com/docs/en/sub-agents) | `.claude/agents/<id>.md` | same | Source |
| [Codex CLI](https://github.com/openai/codex) | `.codex/agents/<id>.toml` | same | Source |
| [Cursor](https://cursor.com/docs/subagents) | `.cursor/agents/<id>.md` | same | Search |
| [GitHub Copilot](https://docs.github.com/en/copilot/reference/custom-agents-configuration) | `.github/agents/<id>.agent.md` | `.copilot/agents/<id>.agent.md` | Source |
| [Gemini CLI](https://github.com/google-gemini/gemini-cli/blob/main/docs/core/subagents.md) | `.gemini/agents/<id>.md` | same | Source |
| [OpenCode](https://opencode.ai/docs/agents) | `.opencode/agents/<id>.md` | `.config/opencode/agents/<id>.md` | Source |
| [Agent Skills](https://agentskills.io/specification) | `.agents/skills/<id>/SKILL.md` | same | Source |

## Traps

- **Codex** ignores `sandbox_mode` in an agent file. The agent gets the main session's sandbox.
- **Gemini** rejects the whole file if it has one unknown key or tool name. `tools` must be a list.
- **OpenCode** changed its permission format in version 2. We write the version 1 format, which version 2
  translates. Version 1 appears to ignore the new format, which would leave an agent unrestricted.
- **Copilot** ignores unknown tool names. `strict-tools-list` applies when another agent delegates to
  this one, not when you select it directly.
- **Claude Code**, Copilot and Gemini give an agent every tool if `tools` is missing, so we always write it.
