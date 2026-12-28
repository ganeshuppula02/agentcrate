// One canonical agent in, each tool's native file out.
// Formats checked December 2026; sources are in docs/FORMATS.md.
// This module also runs in the browser, so it uses no Node APIs.
import { ACCESS } from './catalog.js';

const has = (a, x) => a.access.includes(x);
const pickNames = (a, map) => Object.entries(map).flatMap(([k, names]) => (has(a, k) ? names : []));
const missing = (a) => Object.keys(ACCESS).filter((x) => !has(a, x));
const join = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} or ${xs.at(-1)}`);
// JSON strings are valid YAML double-quoted scalars.
const front = (lines, body) => `---\n${lines.join('\n')}\n---\n\n${body}`;
const q = JSON.stringify;

// Where the tool can't enforce the limit, state it in the instructions as well.
const politeLimits = (a) => (missing(a).length ? `${a.body}- Do not ${join(missing(a).map((x) => ACCESS[x].short))}, even if the tools are available.\n` : a.body);
const unenforced = (tool, a) => (missing(a).length ? `${tool} can't block an agent's access individually. This one is told not to ${join(missing(a).map((x) => ACCESS[x].short))}, but only your own ${tool} permission settings enforce that.` : '');
const shellEdits = (a) => (has(a, 'shell') && !has(a, 'edit') ? 'This agent can run commands, and a command can change files, so review the commands you approve.' : '');

const tomlBlock = (s) => `"""\n${s.replace(/\\/g, '\\\\').replace(/"""/g, '""\\"')}"""`;

export const TOOLS = {
  claude: {
    label: 'Claude Code',
    marker: '.claude',
    path: (id) => `.claude/agents/${id}.md`,
    globalPath: (id) => `.claude/agents/${id}.md`,
    render: (a) => front([`name: ${a.id}`, `description: ${q(a.description)}`,
      `tools: ${pickNames(a, { read: ['Read', 'Grep', 'Glob'], edit: ['Edit', 'Write'], shell: ['Bash'], web: ['WebFetch', 'WebSearch'] }).join(', ')}`], a.body),
    limits: shellEdits,
    use: (id) => `ask “Use the ${id} subagent to …”, or type @agent-${id}.`,
  },
  codex: {
    label: 'Codex CLI',
    marker: '.codex',
    path: (id) => `.codex/agents/${id}.toml`,
    globalPath: (id) => `.codex/agents/${id}.toml`,
    render: (a) => `name = ${q(a.id)}\ndescription = ${q(a.description)}\ndeveloper_instructions = ${tomlBlock(politeLimits(a))}\n`,
    limits: (a) => unenforced('Codex', a),
    use: (id) => `ask “Have ${id} …”.`,
  },
  cursor: {
    label: 'Cursor',
    marker: '.cursor',
    path: (id) => `.cursor/agents/${id}.md`,
    globalPath: (id) => `.cursor/agents/${id}.md`,
    render: (a) => front([`name: ${a.id}`, `description: ${q(a.description)}`, `readonly: ${!has(a, 'edit') && !has(a, 'shell')}`], politeLimits(a)),
    limits: (a) => (has(a, 'edit') || has(a, 'shell') ? unenforced('Cursor', a) : has(a, 'web') ? '' : 'Cursor keeps this agent read-only but can’t switch off its web access. The agent is told not to use the web.'),
    use: (id) => `type /${id} followed by your request.`,
  },
  copilot: {
    label: 'GitHub Copilot',
    marker: '.github/agents',
    path: (id) => `.github/agents/${id}.agent.md`,
    globalPath: (id) => `.copilot/agents/${id}.agent.md`,
    render: (a) => front([`name: ${a.id}`, `description: ${q(a.description)}`,
      `tools: ${q(pickNames(a, { read: ['read', 'search'], edit: ['edit'], shell: ['execute'], web: ['web'] }))}`, 'strict-tools-list: true'], a.body),
    limits: shellEdits,
    use: (id) => `pick ${id} from the agent list in VS Code, or run /agent in Copilot CLI.`,
  },
  gemini: {
    label: 'Gemini CLI',
    marker: '.gemini',
    path: (id) => `.gemini/agents/${id}.md`,
    globalPath: (id) => `.gemini/agents/${id}.md`,
    // Gemini rejects the whole file on any unknown key or tool name.
    render: (a) => front([`name: ${a.id}`, `description: ${q(a.description)}`, 'tools:',
      ...pickNames(a, { read: ['read_file', 'read_many_files', 'list_directory', 'glob', 'grep_search'], edit: ['replace', 'write_file'], shell: ['run_shell_command'], web: ['web_fetch', 'google_web_search'] }).map((t) => `  - ${t}`)], a.body),
    limits: shellEdits,
    use: (id) => `start your message with @${id}. Gemini asks you to approve new project agents first.`,
  },
  opencode: {
    label: 'OpenCode',
    marker: '.opencode',
    path: (id) => `.opencode/agents/${id}.md`,
    globalPath: (id) => `.config/opencode/agents/${id}.md`,
    // V1 permission format: V2 translates it, but V1 would ignore V2's.
    render: (a) => front([`description: ${q(a.description)}`, 'mode: subagent', 'permission:',
      ...Object.entries({ edit: ['edit'], shell: ['bash'], web: ['webfetch', 'websearch'] }).flatMap(([k, names]) => (has(a, k) ? [] : names.map((n) => `  ${n}: deny`))), '  task: deny'], a.body),
    limits: shellEdits,
    use: (id) => `ask “Use the ${id} subagent to …”.`,
  },
  skill: {
    label: 'Other tools (Agent Skill)',
    marker: '.agents',
    path: (id) => `.agents/skills/${id}/SKILL.md`,
    globalPath: (id) => `.agents/skills/${id}/SKILL.md`,
    render: (a) => front([`name: ${a.id}`, `description: ${q(a.description)}`], politeLimits(a)),
    limits: (a) => (missing(a).length ? `Agent Skills can't limit access. This one is told not to ${join(missing(a).map((x) => ACCESS[x].short))}, but only your tool's own permission settings enforce that.` : ''),
    use: (id) => `ask your tool to use the ${id} skill.`,
  },
};
