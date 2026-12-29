import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { TOOLS } from './tools.js';

export const LOCK = '.karigent.json';
const OLD_LOCK = '.agentcrate.json'; // the project's name until December 2026
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const key = (tool, id) => `${tool}/${id}`;

export function readLock(root) {
  const file = [LOCK, OLD_LOCK].map((f) => path.join(root, f)).find((f) => fs.existsSync(f)) ?? path.join(root, LOCK);
  if (!fs.existsSync(file)) return {};
  try {
    const { installed } = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (installed && typeof installed === 'object') return installed;
  } catch { /* handled below */ }
  throw new Error(`${file} is damaged. Fix or delete it, then try again.`);
}
function writeLock(root, installed) {
  const file = path.join(root, LOCK);
  fs.rmSync(path.join(root, OLD_LOCK), { force: true });
  if (!Object.keys(installed).length) return fs.rmSync(file, { force: true });
  const sorted = Object.fromEntries(Object.entries(installed).sort(([a], [b]) => (a < b ? -1 : 1)));
  fs.writeFileSync(file, JSON.stringify({ version: 1, installed: sorted }, null, 2) + '\n');
}

export const targetPath = (root, tool, id, isGlobal) => path.join(root, isGlobal ? TOOLS[tool].globalPath(id) : TOOLS[tool].path(id));

/** Refuse to write or delete through a symlink, which could point anywhere. */
function assertNoSymlink(root, file) {
  let p = root;
  for (const part of path.relative(root, file).split(path.sep)) {
    p = path.join(p, part);
    if (fs.lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error(`${p} is a symlink; not touching it`);
  }
}

/** What would happen to one agent: new | same | update | yours (not ours, or edited since). */
export function plan({ root, tool, agent, isGlobal }) {
  const file = targetPath(root, tool, agent.id, isGlobal);
  assertNoSymlink(root, file);
  const content = TOOLS[tool].render(agent);
  let status = 'new';
  if (fs.existsSync(file)) {
    const now = fs.readFileSync(file, 'utf8');
    const lock = readLock(root)[key(tool, agent.id)];
    status = now === content ? 'same' : lock?.sha256 === sha(now) ? 'update' : 'yours';
  }
  return { file, content, status, agent, tool };
}

export function apply(root, plans) {
  const lock = readLock(root);
  for (const p of plans) {
    fs.mkdirSync(path.dirname(p.file), { recursive: true });
    fs.writeFileSync(p.file, p.content);
    lock[key(p.tool, p.agent.id)] = { version: p.agent.version, sha256: sha(p.content) };
  }
  writeLock(root, lock);
}

/** Returns removed | missing | yours. Only deletes files this tool wrote and nobody edited. */
export function remove({ root, tool, id, isGlobal, force }) {
  const lock = readLock(root);
  const entry = lock[key(tool, id)];
  const file = targetPath(root, tool, id, isGlobal);
  assertNoSymlink(root, file);
  let result = 'missing';
  if (fs.existsSync(file)) {
    if (!force && entry?.sha256 !== sha(fs.readFileSync(file, 'utf8'))) return 'yours';
    fs.rmSync(file);
    if (tool === 'skill' && !fs.readdirSync(path.dirname(file)).length) fs.rmdirSync(path.dirname(file));
    result = 'removed';
  }
  if (entry) { delete lock[key(tool, id)]; writeLock(root, lock); }
  return result;
}
