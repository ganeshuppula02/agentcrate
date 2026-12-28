#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { ACCESS, CATEGORIES } from '../src/catalog.js';
import { LOCK, apply, plan, readLock, remove } from '../src/install.js';
import { loadAll } from '../src/load.js';
import { searchAgents } from '../src/search.js';
import { TOOLS } from '../src/tools.js';

const HELP = `Agentcrate: ready-made AI agents for the tool you already use

  agentcrate list [category]        See every agent
  agentcrate search <what you need> Find one in plain words
  agentcrate show <id>              Read an agent before installing it
  agentcrate add <id...>            Install agents
  agentcrate installed              See what you have installed
  agentcrate update                 Update installed agents you haven't edited
  agentcrate remove <id...>         Uninstall agents
  agentcrate copy <id>              Print the instructions, to paste into any chat

Options
  --tool <name>   ${Object.keys(TOOLS).join(', ')}
  --global        Install for all your projects instead of this folder
  --dry-run       Show what would happen and change nothing
  --yes, -y       Don't ask for confirmation
  --force         Replace or remove files you created or edited
`;

class UserError extends Error {}
const fail = (m) => { throw new UserError(m); };

async function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try { return (await rl.question(question)).trim(); } catch { return ''; } finally { rl.close(); }
}
const interactive = () => process.stdin.isTTY && process.stdout.isTTY;

async function chooseTool(opts, root) {
  if (opts.tool) return Object.hasOwn(TOOLS, opts.tool) ? opts.tool : fail(`Unknown tool "${opts.tool}". Choose from: ${Object.keys(TOOLS).join(', ')}`);
  const found = Object.keys(TOOLS).filter((t) => fs.existsSync(path.join(root, TOOLS[t].marker)));
  if (found.length === 1) return found[0];
  const options = found.length ? found : Object.keys(TOOLS);
  if (!interactive()) fail(`Which tool? Add --tool with one of: ${options.join(', ')}`);
  options.forEach((t, i) => console.log(`  ${i + 1}. ${TOOLS[t].label}`));
  const n = await ask('Which tool do you use? Number: ');
  return options[Number(n) - 1] ?? fail('No tool chosen. Nothing was changed.');
}

const print = (list) => list.forEach((a) => console.log(`  ${a.id.padEnd(26)} ${a.summary}`));

async function main() {
  const { values: opts, positionals: [command, ...args] } = parseArgs({
    allowPositionals: true,
    options: {
      tool: { type: 'string', short: 't' }, global: { type: 'boolean', short: 'g' }, yes: { type: 'boolean', short: 'y' },
      force: { type: 'boolean' }, 'dry-run': { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
    },
  });
  if (!command || opts.help || command === 'help') return console.log(HELP);

  const agents = loadAll();
  const byId = new Map(agents.map((a) => [a.id, a]));
  const find = (id) => byId.get(id) ?? fail(`No agent called "${id}".${(() => { const s = searchAgents(agents, id, CATEGORIES)[0]; return s ? ` Did you mean ${s.id}?` : ' Try: agentcrate search <what you need>'; })()}`);
  const wanted = () => (args.length ? [...new Set(args)] : fail(`Which agent? Example: agentcrate ${command} bug-root-cause`));
  const root = opts.global ? os.homedir() : process.cwd();

  const install = async (plans) => {
    const mine = plans.filter((p) => p.status === 'yours');
    if (mine.length && !opts.force) fail(`These files already exist and weren't written by Agentcrate, or you've edited them:\n${mine.map((p) => `  ${p.file}`).join('\n')}\nNothing was changed. Use --force to replace them.`);
    const todo = plans.filter((p) => p.status !== 'same');
    for (const p of todo) {
      console.log(`\n${p.agent.title} ${p.agent.version} for ${TOOLS[p.tool].label}`);
      console.log(`  Can: ${p.agent.access.map((x) => ACCESS[x].short).join(', ')}`);
      const limits = TOOLS[p.tool].limits(p.agent);
      if (limits) console.log(`  Note: ${limits}`);
      console.log(`  ${{ new: 'Creates', update: 'Updates', yours: 'REPLACES' }[p.status]}: ${p.file}`);
    }
    // Record files that already match too, so they can be updated and removed later.
    if (!todo.length) { if (!opts['dry-run']) apply(root, plans); return console.log('Everything is already up to date.'); }
    if (opts['dry-run']) return console.log('\nDry run: nothing was changed.');
    if (!opts.yes) {
      if (!interactive()) fail('\nAdd --yes to confirm. Nothing was changed.');
      if (!/^y(es)?$/i.test(await ask('\nGo ahead? (y/N) '))) return console.log('Nothing was changed.');
    }
    apply(root, plans);
    console.log(`\nDone. To use ${todo[0].agent.title}: ${TOOLS[todo[0].tool].use(todo[0].agent.id)}`);
  };

  switch (command) {
    case 'list': {
      if (args[0] && !Object.hasOwn(CATEGORIES, args[0])) fail(`Unknown category "${args[0]}". Choose from: ${Object.keys(CATEGORIES).join(', ')}`);
      for (const [k, label] of Object.entries(CATEGORIES)) if (!args[0] || args[0] === k) { console.log(`\n${label} (${k})`); print(agents.filter((a) => a.category === k)); }
      return;
    }
    case 'search': {
      const hits = searchAgents(agents, wanted().join(' '), CATEGORIES).slice(0, 10);
      return hits.length ? print(hits) : console.log('Nothing matches. Try fewer words, or: agentcrate list');
    }
    case 'show': {
      const a = find(wanted()[0]);
      return console.log(`${a.title} ${a.version}\n${a.summary}\nCan: ${a.access.map((x) => ACCESS[x].short).join(', ')}\n\n${a.body}`);
    }
    case 'copy': return console.log(find(wanted()[0]).body);
    case 'add': {
      const list = wanted().map(find);
      const tool = await chooseTool(opts, root);
      return install(list.map((agent) => plan({ root, tool, agent, isGlobal: opts.global })));
    }
    case 'installed': {
      const entries = Object.entries(readLock(root));
      if (!entries.length) return console.log(`No agents installed ${opts.global ? 'globally' : 'in this folder'}.`);
      return entries.forEach(([k, v]) => { const [tool, id] = k.split('/'); console.log(`  ${id.padEnd(26)} ${String(v.version).padEnd(8)} ${TOOLS[tool]?.label ?? tool}`); });
    }
    case 'update': {
      const plans = [];
      for (const k of Object.keys(readLock(root))) {
        const [tool, id] = k.split('/');
        if (!Object.hasOwn(TOOLS, tool) || !byId.has(id)) { console.log(`Skipping ${k}: no longer in the catalog.`); continue; }
        const p = plan({ root, tool, agent: byId.get(id), isGlobal: opts.global });
        if (p.status === 'yours' && !opts.force) console.log(`Skipping ${id}: you've edited it.`);
        else if (p.status === 'new') console.log(`Skipping ${id}: its file is gone. Run add to restore it.`);
        else plans.push(p);
      }
      return install(plans);
    }
    case 'remove': {
      const ids = wanted();
      const lock = readLock(root);
      for (const id of ids) {
        const tools = Object.keys(TOOLS).filter((t) => (opts.tool ? t === opts.tool : Object.hasOwn(lock, `${t}/${id}`)));
        if (!tools.length || !/^[a-z0-9-]+$/.test(id)) { console.log(`${id} isn't installed here (no entry in ${LOCK}).`); process.exitCode = 1; continue; }
        for (const tool of tools) {
          if (opts['dry-run']) { console.log(`Would remove ${id} from ${TOOLS[tool].label}.`); continue; }
          const r = remove({ root, tool, id, isGlobal: opts.global, force: opts.force });
          if (r === 'yours') process.exitCode = 1;
          console.log({ removed: `Removed ${id} from ${TOOLS[tool].label}.`, missing: `${id} had no file in ${TOOLS[tool].label}.`, yours: `Kept ${id} in ${TOOLS[tool].label}: you've edited it. Use --force to delete it.` }[r]);
        }
      }
      return;
    }
    default: fail(`Unknown command "${command}".\n\n${HELP}`);
  }
}

main().catch((e) => {
  const known = e instanceof UserError || e.code?.startsWith?.('ERR_PARSE_ARGS') || /symlink|damaged/.test(e.message);
  console.error(known ? e.message : e);
  process.exitCode = 1;
});
