import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ROOT } from './load.js';

const port = Number(process.env.PORT ?? 4321);
const files = { '/': ['index.html', 'text/html'], '/registry.json': ['registry.json', 'application/json'], '/vendor/anthropic-sdk.js': ['vendor/anthropic-sdk.js', 'text/javascript'] };
http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  const hit = files[url] ?? (/^\/ai\/[a-z0-9-]+\.txt$/.test(url) && fs.existsSync(path.join(ROOT, 'dist', url)) ? [url, 'text/plain'] : null);
  if (!hit) return res.writeHead(404).end('Not found');
  res.writeHead(200, { 'content-type': `${hit[1]}; charset=utf-8` }).end(fs.readFileSync(path.join(ROOT, 'dist', hit[0])));
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
