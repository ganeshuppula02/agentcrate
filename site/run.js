// Runs an agent on the page. Three ways to reach an AI, one shape:
//   run({ system, turns, web, signal, onText }) -> { text, sources, truncated }
// `turns` is [{ role, text, raw? }]. `raw` is the provider's own reply, sent back unchanged.

export const MODELS = [
  ['claude-opus-5-6', 'Claude Opus 5.6 (best quality)'],
  ['claude-sonnet-5-6', 'Claude Sonnet 5.6 (cheaper)'],
  ['claude-haiku-5-5', 'Claude Haiku 5.5 (cheapest)'],
];

export class RunError extends Error {}

// 1. Inside Claude: the viewer's own account, nothing to set up.
export const hostReady = (async () => { try { return (await window.claude?.use?.('sample')) ?? null; } catch { return null; } })();

async function runHost(sample, { system, turns, web, signal, onText }) {
  const input = turns.map((t, i) => ({ role: t.role, content: i ? t.text : `${system}\n\n# Request\n\n${t.text}` }));
  const canSearch = web && (await sample.limits().catch(() => ({}))).webSearch;
  try {
    const r = await sample(input, { signal, onText: ({ text }) => onText(text), ...(canSearch ? { webSearch: true } : {}) });
    return { text: r.text, sources: r.sources ?? [], truncated: r.truncated };
  } catch (e) {
    if (signal.aborted) throw e;
    throw new RunError({
      not_granted: 'Claude needs your permission to answer here. Press Run again and allow it.',
      rate_limited: 'You’ve reached your Claude usage limit for now. Try again later.',
    }[e?.code] ?? 'Claude couldn’t finish that. Try again, or shorten what you pasted.');
  }
}

// 2. The visitor's Claude API key, sent straight from their browser to Anthropic.
async function runClaude(cfg, { system, turns, web, signal, onText }) {
  const { default: Anthropic } = await import(new URL('vendor/anthropic-sdk.js', document.baseURI).href);
  const client = new Anthropic({ apiKey: cfg.key, dangerouslyAllowBrowser: true });
  const messages = turns.map((t) => ({ role: t.role, content: t.raw ?? t.text }));
  const base = messages.length;
  const sources = new Map();
  let text = '';
  try {
    // A long web search can pause the turn; sending it back continues it.
    for (let step = 0; step < 6; step++) {
      const stream = client.beta.messages.stream({
        model: cfg.model,
        max_tokens: 64000,
        system,
        messages,
        cache_control: { type: 'ephemeral' },
        ...(web ? { tools: [{ type: 'web_search_20260318', name: 'web_search', max_uses: 8 }] } : {}),
        ...(cfg.model.includes('haiku') ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }),
      }, { signal });
      stream.on('text', (delta) => { text += delta; onText(text); });
      const reply = await stream.finalMessage();
      for (const b of reply.content) for (const c of b.citations ?? []) if (c.url) sources.set(c.url, c.title || c.url);
      messages.push({ role: 'assistant', content: reply.content });
      if (reply.stop_reason === 'pause_turn') continue;
      if (reply.stop_reason === 'refusal') throw new RunError('Claude declined this request.');
      const raw = messages.length === base + 1 ? reply.content : undefined;
      return { text, raw, sources: [...sources].map(([url, title]) => ({ url, title })), truncated: reply.stop_reason === 'max_tokens' };
    }
    return { text, sources: [], truncated: true };
  } catch (e) {
    if (signal.aborted || e instanceof RunError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new RunError('Claude didn’t accept that API key. Check it under Change AI.');
    if (e instanceof Anthropic.RateLimitError) throw new RunError('Your Claude account is at its rate limit. Wait a minute and try again.');
    if (e instanceof Anthropic.APIConnectionError) throw new RunError('Couldn’t reach Claude. Check your connection.');
    if (e instanceof Anthropic.APIError) throw new RunError(`Claude returned an error: ${e.message}`);
    throw e;
  }
}

// 3. Anything that speaks the common /chat/completions format: Ollama, LM Studio, OpenRouter and others.
async function runCompatible(cfg, { system, turns, signal, onText }) {
  let res;
  try {
    res = await fetch(`${cfg.url.replace(/\/+$/, '')}/chat/completions`, {
      method: 'POST',
      signal,
      headers: { 'content-type': 'application/json', ...(cfg.key ? { authorization: `Bearer ${cfg.key}` } : {}) },
      body: JSON.stringify({ model: cfg.model, stream: true, messages: [{ role: 'system', content: system }, ...turns.map((t) => ({ role: t.role, content: t.text }))] }),
    });
  } catch (e) {
    if (signal.aborted) throw e;
    throw new RunError(`Couldn’t reach ${cfg.url}. Check that it’s running and allows requests from this site.`);
  }
  if (!res.ok) throw new RunError(`The AI service returned error ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = '';
  let buffer = '';
  let reason = '';
  for (;;) {
    const { value, done } = await reader.read();
    buffer += value ?? '';
    const lines = buffer.split('\n');
    buffer = done ? '' : lines.pop();
    for (const line of lines) {
      const data = /^data:\s*(.+)$/.exec(line.trim())?.[1];
      if (!data || data === '[DONE]') continue;
      let part;
      try { part = JSON.parse(data); } catch { continue; }
      if (part.error) throw new RunError(`The AI service returned an error: ${part.error.message ?? 'unknown'}`);
      const choice = part.choices?.[0];
      if (choice?.delta?.content) { text += choice.delta.content; onText(text); }
      reason = choice?.finish_reason ?? reason;
    }
    if (done) break;
  }
  if (!text) throw new RunError('The AI service sent an empty answer. Try a different model.');
  return { text, sources: [], truncated: reason === 'length' };
}

export const systemFor = (a) => `${a.body}
# Where you are running

You are on a web page. You cannot open files, change files or run commands. Work from the text in the conversation and return the finished result in your reply, including any files as code blocks. ${a.access.includes('web') ? 'If you have a web search tool, use it for current facts; if you do not, say which facts are unverified.' : ''} Never say you ran, opened or checked something you did not. If something is missing, state your assumption and give the best result you can. Today is ${new Date().toDateString()}.`;

export async function runAgent(cfg, request) {
  const sample = await hostReady;
  const out = sample ? await runHost(sample, request) : cfg.type === 'claude' ? await runClaude(cfg, request) : await runCompatible(cfg, request);
  if (!out.text?.trim()) throw new RunError('The AI sent an empty answer. Try again.');
  return out;
}
