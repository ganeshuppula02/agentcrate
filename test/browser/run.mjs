// Browser check of "Use it now" against stand-in AI services. Needs Playwright:
//   npm run build && node test/browser/run.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { ROOT } from '../../src/load.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const dist = path.join(ROOT, 'dist');
const seen = [];
const server = http.createServer((req, res) => {
  if (req.url === '/v1/chat/completions') {
    let body = '';
    req.on('data', (d) => { body += d; }).on('end', async () => {
      const q = JSON.parse(body);
      seen.push({ q, auth: req.headers.authorization });
      if (q.model === 'broken') return res.writeHead(500).end('<b>boom</b>');
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      for (const w of ['# Done\n\n', '**ok** ', '<img src=x onerror="window.hacked=1">', q.model === 'slow' ? '…' : ' end é']) {
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: w } }] })}\n\n`);
        await new Promise((r) => { setTimeout(r, 30); });
      }
      if (q.model !== 'slow') res.end('data: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\ndata: [DONE]');
    });
    return;
  }
  if (req.url === '/v1/models') return res.writeHead(200, { 'content-type': 'application/json' }).end('{"data":[{"id":"models/good"},{"id":"text-embedding-1"},{"id":"<b>x"}]}');
  const file = path.join(dist, req.url === '/' ? 'index.html' : req.url.split('?')[0]);
  if (!file.startsWith(dist) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': file.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }).end(fs.readFileSync(file));
}).listen(0);
await new Promise((r) => { server.once('listening', r); });
const site = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
const errors = [];
const open = async (init) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  if (init) await page.addInitScript(init);
  await page.goto(`${site}#email-drafter`);
  return page;
};
const connectLocal = async (page, model) => {
  await page.click('#connect');
  await page.selectOption('#ai-provider', 'other');
  await page.fill('#ai-url', `${site}v1`);
  await page.fill('#ai-model', model);
  await page.click('#ai-form .go');
};
const answered = (page) => page.waitForSelector('#save');

try {
  // Local model: asks to connect first and keeps the text; then runs, follows up, survives hostile output.
  let p = await open();
  await p.fill('#box', 'dinner for two');
  await p.click('#run');
  await p.waitForSelector('#ai-form');
  await p.click('#connect-ai [data-close]');
  assert.equal(await p.inputValue('#box'), 'dinner for two');
  await connectLocal(p, 'good');
  await p.click('#run');
  await answered(p);
  assert.match(await p.textContent('.answer'), /end é/);
  assert.equal(await p.locator('.answer img').count(), 0);
  assert.equal(await p.evaluate(() => window.hacked), undefined);
  assert.match(seen[0].q.messages[0].content, /You are on a web page/);
  await p.fill('#box', 'cheaper please');
  await p.press('#box', 'Control+Enter');
  await p.waitForFunction(() => document.querySelectorAll('.answer').length === 2 && document.querySelector('#save'));
  assert.deepEqual(seen[1].q.messages.map((m) => m.role), ['system', 'user', 'assistant', 'user']);
  assert.equal(await p.evaluate(() => localStorage.getItem('karigent:ai')), null, 'not remembered unless asked');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#save')]);
  assert.equal(dl.suggestedFilename(), 'email-drafter.md');
  assert.equal(await p.evaluate(() => { const d = document.querySelector('#detail'); return d.scrollWidth - d.clientWidth; }), 0);

  // Errors and Stop put the request back.
  await p.click('#again');
  await connectLocal(p, 'broken');
  await p.fill('#box', 'keep me');
  await p.click('#run');
  await p.waitForSelector('#problem:not([hidden])');
  assert.match(await p.textContent('#problem'), /error 500/);
  assert.equal(await p.inputValue('#box'), 'keep me');
  await connectLocal(p, 'slow');
  await p.click('#run');
  await p.waitForSelector('#live strong');
  await p.click('#stop');
  await p.waitForSelector('#stop', { state: 'hidden' });
  assert.match(await p.textContent('#problem'), /Stopped/);
  assert.equal(await p.inputValue('#box'), 'keep me');
  await p.setInputFiles('#file', { name: 'a.csv', mimeType: 'text/csv', buffer: Buffer.from('x,y\n1,2') });
  await p.waitForFunction(() => /a\.csv/.test(document.querySelector('#box').value));
  await p.setInputFiles('#file', { name: 'a.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7') });
  await p.waitForFunction(() => /text file/.test(document.querySelector('#problem').textContent));

  // Every service loads its own model list, and says so when it refuses the page.
  await p.click('#connect');
  assert.equal(await p.locator('#ai-provider option').count(), 10);
  await p.selectOption('#ai-provider', 'other');
  await p.fill('#ai-url', `${site}v1`);
  await p.press('#ai-url', 'Tab');
  await p.waitForFunction(() => /2 models/.test(document.querySelector('#ai-count').textContent));
  assert.deepEqual(await p.$$eval('#ai-models option', (o) => o.map((x) => x.value)), ['<b>x', 'good']);
  await p.route('https://api.x.ai/**', (r) => r.abort());
  await p.selectOption('#ai-provider', 'xai');
  await p.fill('#ai-key', 'k');
  await p.press('#ai-key', 'Tab');
  await p.waitForFunction(() => /OpenRouter/.test(document.querySelector('#ai-problem').textContent));
  // OpenRouter with no model chosen uses the free router.
  const asked = [];
  await p.route('https://openrouter.ai/**', (r) => { asked.push(r.request().postDataJSON()); return r.request().method() === 'POST' ? r.fulfill({ headers: { 'access-control-allow-origin': '*' }, body: 'data: {"choices":[{"delta":{"content":"hi"}}]}\n\n' }) : r.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { data: [] } }); });
  await p.selectOption('#ai-provider', 'openrouter');
  await p.fill('#ai-key', 'k');
  await p.click('#ai-form .go');
  await p.click('#run');
  await answered(p);
  assert.equal(asked.at(-1).model, 'openrouter/free');

  // Copy link, from the agent and from its card. The address it names must exist.
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const clip = () => p.evaluate(() => navigator.clipboard.readText());
  await p.click('#detail .else [data-choose]');
  await p.click('[data-copy=link]');
  await p.waitForSelector('text=Copied');
  assert.match(await clip(), /Be my Email Drafter\..*\/ai\/email-drafter\.txt$/);
  assert.match(fs.readFileSync(path.join(dist, 'ai/email-drafter.txt'), 'utf8'), /INSTRUCTIONS[\s\S]*## Workflow/);

  // Open in an AI app: the message waits in the box, with a place for the visitor's request.
  await p.context().route(/chatgpt|gemini|claude\.ai|huggingface|aistudio|kimi|duck\.ai|grok|cursor/, (r) => r.fulfill({ body: 'app' }));
  const follow = async (sel) => { const [tab] = await Promise.all([p.context().waitForEvent('page'), p.click(sel)]); await tab.waitForLoadState(); const url = tab.url(); await tab.close(); return url; };
  let url = new URL(await follow('#choose [data-open=ChatGPT]'));
  await p.click('#choose [data-close]');
  assert.equal(url.host, 'chatgpt.com');
  assert.equal(url.searchParams.has('q'), false); // "?q=" would send it
  assert.match(url.searchParams.get('prompt'), /^Be my Email Drafter\.[\s\S]*My request: $/);
  // Typed text goes along, from the button by the box too.
  await p.fill('#box', 'dinners & lunches for 2');
  await p.click('#ask [data-choose]');
  url = new URL(await follow('#choose [data-open=Claude]'));
  assert.match(url.searchParams.get('q'), /My request: dinners & lunches for 2$/);
  await p.click('#choose [data-close]');
  // A long request doesn't fit in an address, so it goes on the clipboard.
  await p.fill('#box', 'x'.repeat(9000));
  await p.click('#ask [data-choose]');
  url = new URL(await follow('#choose [data-open=Claude]'));
  assert.match(url.searchParams.get('q'), /paste my request/);
  assert.equal(await clip(), 'x'.repeat(9000));
  await p.click('#choose [data-close]');
  await p.click('#detail [data-close]');
  // From a card: every app is offered. HuggingChat waits on "?prompt=" but sends on "?q=".
  await p.click('[data-choose=scam-checker]');
  assert.equal(await p.locator('#choose [data-open], #choose [data-paste]').count(), 16);
  await p.click('#choose [data-close]');
  await p.click('[data-choose=quiz-maker]');
  url = new URL(await follow('#choose [data-open=HuggingChat]'));
  assert.equal(url.searchParams.has('q'), false);
  assert.match(url.searchParams.get('prompt'), /## Workflow[\s\S]*Two rules for every answer[\s\S]*My request: $/);
  url = new URL(await follow('#choose [data-open=Kimi]'));
  assert.equal(url.searchParams.get('send_immediately'), 'false');
  assert.match(url.searchParams.get('prefill_prompt'), /## Workflow[\s\S]*My request: $/);
  url = new URL(await follow('#choose [data-open=Grok]'));
  assert.match(url.searchParams.get('q'), /quiz-maker\.txt[\s\S]*First ask me for my request/);
  // The rest get no message in the address. The page copies it, says so, then offers to open the app.
  await p.click('#choose [data-paste=Gemini]');
  await p.waitForSelector('text=Message copied');
  assert.match(await clip(), /## Workflow[\s\S]*Two rules for every answer[\s\S]*My request: $/);
  assert.match(await follow('#choose [data-open=Gemini]'), /^https:\/\/gemini\.google\.com\/app$/);
  await p.click('#choose [data-choose]');
  // A blocked copy shows the text to copy by hand.
  await p.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('blocked')); });
  await p.click('#choose [data-paste=Poe]');
  assert.match(await p.inputValue('#by-hand'), /## Workflow/);
  await p.click('#choose [data-close]');
  assert.equal(await p.evaluate(() => document.querySelector('#detail').open), false);

  // Claude key, through the bundled SDK.
  p = await open();
  const calls = [];
  await p.route('https://api.anthropic.com/**', async (route) => {
    const r = route.request();
    if (r.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    calls.push({ body: r.postDataJSON(), headers: r.headers() });
    const headers = { 'access-control-allow-origin': '*' };
    if (calls.length === 3) return route.fulfill({ status: 401, headers, json: { type: 'error', error: { type: 'authentication_error', message: 'bad key' } } });
    const paused = calls.length === 1;
    const ev = [
      { type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', model: 'x', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } },
      { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
      { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: paused ? 'First. ' : 'Second.' } },
      { type: 'content_block_stop', index: 0 },
      { type: 'message_delta', delta: { stop_reason: paused ? 'pause_turn' : 'end_turn', stop_sequence: null }, usage: { output_tokens: 2 } },
      { type: 'message_stop' },
    ];
    return route.fulfill({ status: 200, headers: { ...headers, 'content-type': 'text/event-stream' }, body: ev.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('') });
  });
  await p.evaluate(() => { location.hash = 'purchase-comparer'; });
  await p.waitForFunction(() => /Purchase/.test(document.querySelector('#d-title').textContent));
  await p.click('#connect');
  await p.selectOption('#ai-provider', 'claude');
  await p.fill('#ai-key', 'test-key');
  await p.click('#ai-form .go');
  await p.click('#try');
  await p.click('#run');
  await answered(p);
  assert.match(await p.textContent('.answer'), /First\. Second\./);
  assert.equal(calls[0].body.model, 'claude-opus-5-6');
  assert.equal(calls[0].body.tools[0].name, 'web_search');
  assert.equal(calls[0].headers.authorization, 'Bearer test-key');
  await p.fill('#box', 'again');
  await p.click('#run');
  await p.waitForSelector('#problem:not([hidden])');
  assert.match(await p.textContent('#problem'), /API key/);

  // Inside Claude: no setup, uses the viewer's account.
  p = await open(() => {
    window.claude = { use: async (n) => (n === 'sample' ? Object.assign(async (input, o) => { window.asked = input; o.onText({ text: 'hel' }); return { text: 'hello', truncated: false }; }, { limits: async () => ({ webSearch: true }) }) : null) };
  });
  await p.waitForFunction(() => /your own Claude account/.test(document.querySelector('#via').textContent));
  await p.fill('#box', 'hi');
  await p.click('#run');
  await answered(p);
  assert.match(await p.evaluate(() => window.asked[0].content), /# Request\n\nhi$/);
  assert.deepEqual(errors, []);
  console.log('Browser checks passed');
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
