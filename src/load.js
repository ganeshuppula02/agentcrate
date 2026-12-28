import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAgent } from './parse.js';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const AGENTS_DIR = path.join(ROOT, 'agents');

export function agentDirs(base = AGENTS_DIR) {
  return fs.readdirSync(base).sort();
}

/** Read every file in an agent folder, refusing anything that is not a plain file. */
export function readAgentFiles(id, base = AGENTS_DIR) {
  const dir = path.join(base, id);
  if (!fs.lstatSync(dir).isDirectory()) throw new Error(`${id} is not a folder`);
  const files = {};
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isFile()) throw new Error(`${id}/${e.name} is not a plain file`);
    files[e.name] = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(fs.readFileSync(path.join(dir, e.name)));
  }
  return files;
}

export function loadAll(base = AGENTS_DIR) {
  return agentDirs(base).map((id) => {
    const f = readAgentFiles(id, base);
    return { ...parseAgent(f['agent.md']), raw: f['agent.md'], sampleInput: f['sample-input.md'] ?? '', sampleOutput: f['sample-output.md'] ?? '' };
  });
}
