// Builds dist/index.html (one self-contained page) and dist/registry.json.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadAll } from './load.js';
import { linkPage } from './link.js';

const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
// The page reuses the CLI's own modules, so previews always match what gets installed.
const inlineModule = (f) => read(f).replace(/^import .*\n/gm, '').replace(/^export (?=const|class|async function|function)/gm, '');
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');

const agents = loadAll();
const config = JSON.parse(read('site.config.json'));
for (const id of config.featured) if (!agents.some((a) => a.id === id)) throw new Error(`site.config.json features unknown agent ${id}`);
const dist = path.join(ROOT, 'dist');
fs.mkdirSync(dist, { recursive: true });

// One plain-text page per agent, so any AI that can open a link can become that agent.
const linkDir = path.join(dist, 'ai');
fs.rmSync(linkDir, { recursive: true, force: true });
fs.mkdirSync(linkDir);
for (const a of agents) fs.writeFileSync(path.join(linkDir, `${a.id}.txt`), linkPage(a));

const page = read('site/index.html')
  .replaceAll('__COUNT__', () => String(agents.length))
  .replace('/*__STYLE__*/', () => read('site/style.css'))
  .replace('/*__MODULES__*/', () => ['src/catalog.js', 'src/tools.js', 'src/search.js', 'src/markdown.js', 'src/link.js', 'site/run.js'].map(inlineModule).join('\n'))
  .replace('/*__APP__*/', () => read('site/app.js'))
  .replace('__DATA__', () => json(agents.map(({ raw, ...a }) => a)))
  .replace('__CONFIG__', () => json(config));
fs.writeFileSync(path.join(dist, 'index.html'), page);
fs.cpSync(path.join(ROOT, 'site/vendor'), path.join(dist, 'vendor'), { recursive: true });
fs.writeFileSync(path.join(dist, 'registry.json'), JSON.stringify({ version: 1, agents: agents.map(({ raw, sampleInput, sampleOutput, ...a }) => a) }, null, 2) + '\n');
console.log(`Built ${agents.length} agents into dist/ (${Math.round(page.length / 1024)} KB)`);
