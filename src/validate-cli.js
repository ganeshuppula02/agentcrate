// node src/validate-cli.js [id ...]
import { agentDirs, readAgentFiles } from './load.js';
import { validateAgent } from './validate.js';

const ids = process.argv.slice(2).length ? process.argv.slice(2) : agentDirs();
let errors = 0;
let warnings = 0;
for (const id of ids) {
  let found;
  try { found = validateAgent(id, readAgentFiles(id)); } catch (e) { found = [{ level: 'error', rule: 'read', message: e.message }]; }
  for (const f of found) {
    f.level === 'error' ? errors++ : warnings++;
    console.log(`${f.level === 'error' ? 'ERROR' : 'warn '} ${id} [${f.rule}] ${f.message}`);
  }
}
console.log(`${ids.length} agents checked: ${errors} errors, ${warnings} warnings`);
process.exitCode = errors ? 1 : 0;
