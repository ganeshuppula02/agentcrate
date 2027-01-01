const $ = (id) => document.getElementById(id);
const config = JSON.parse($('config').textContent);
const rank = (a) => (config.featured.indexOf(a.id) + 1 || Infinity);
const agents = JSON.parse($('data').textContent).sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)));
const byId = new Map(agents.map((a) => [a.id, a]));

const store = {
  get(k, fallback) { try { return JSON.parse(localStorage.getItem(`karigent:${k}`)) ?? fallback; } catch { return fallback; } },
  drop(k) { try { localStorage.removeItem(`karigent:${k}`); } catch { /* nothing stored */ } },
  set(k, v) { try { localStorage.setItem(`karigent:${k}`, JSON.stringify(v)); } catch { /* private mode: just don't remember */ } },
};
// Carry over what was saved under the project's old name.
try {
  for (const k of Object.keys(localStorage).filter((x) => x.startsWith('agentcrate:'))) {
    const now = k.replace('agentcrate:', 'karigent:');
    if (localStorage.getItem(now) === null) localStorage.setItem(now, localStorage.getItem(k));
    localStorage.removeItem(k);
  }
} catch { /* storage is blocked */ }
let category = '';
let tool = store.get('tool', '');
if (!Object.hasOwn(TOOLS, tool)) tool = Object.keys(TOOLS)[0];
const picked = new Set(store.get('picked', []).filter((id) => byId.has(id)));

const accessLine = (a) => a.access.map((x) => ACCESS[x].short).join(', ').replace(/^./, (c) => c.toUpperCase());
// Everything runs on the page, but agents that edit files or run commands do more when installed.
const worksInChat = (a) => !a.access.includes('edit') && !a.access.includes('shell');

const ICONS = {
  engineering: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4.5l-3 15"/>',
  writing: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5"/>',
  marketing: '<path d="M4 10v4h3l9 4.5v-13L7 10zM19 9.5a3.5 3.5 0 0 1 0 5M8 14l1 5.5h2.5l-1-4"/>',
  research: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  data: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  operations: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>',
  design: '<path d="M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5"/>',
  personal: '<path d="M12 7c-2-2-5-2.5-9-2.5V18c4 0 7 .5 9 2.5 2-2 5-2.5 9-2.5V4.5c-4 0-7 .5-9 2.5zM12 7v13"/>',
  career: '<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M8.5 7.5V5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v2.5M3 12.5h18"/>',
  money: '<path d="M4 7h15a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 19 20H5.5A2.5 2.5 0 0 1 3 17.5V6.5A2.5 2.5 0 0 1 5.5 4H17v3"/><circle cx="16.5" cy="13.5" r="1.2"/>',
  home: '<path d="M3.5 11.5L12 4l8.5 7.5M6 9.5V20h12V9.5M10 20v-5.5h4V20"/>',
  teaching: '<path d="M2 9.5L12 5l10 4.5L12 14zM6.5 11.8V16c1.5 1.5 3.3 2 5.5 2s4-.5 5.5-2v-4.2M22 9.5V15"/>',
};
const icon = (key) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[key]}</svg>`;

// Chips fill the board in alternating columns, so each one has a clear run to the core.
const SPOTS = [[1, 1], [2, 2], [3, 1], [4, 2], [5, 1], [6, 2], [1, 5], [2, 4], [3, 5], [4, 4], [5, 5], [6, 4]];
$('board').innerHTML = `<svg aria-hidden="true"></svg><button class="core" data-cat="" aria-label="Show all ${agents.length} agents"><strong>${agents.length}</strong><span>AI agents</span></button>`
  + Object.entries(CATEGORIES).map(([k, label], i) => `<button class="chip" data-cat="${k}" aria-pressed="false" style="grid-area:${SPOTS[i][0]}/${SPOTS[i][1]}/span 2/auto"><i>${icon(k)}</i><span><b>${esc(label)}</b><small>${agents.filter((a) => a.category === k).length} agents</small></span></button>`).join('');

/** Measure the chips and wire each to the core with straight runs and 45° bends. */
function drawWires() {
  const board = $('board').getBoundingClientRect();
  const at = (el) => { const r = el.getBoundingClientRect(); return { l: r.left - board.left, r: r.right - board.left, y: r.top - board.top + r.height / 2, b: r.bottom - board.top }; };
  const core = at(document.querySelector('.core'));
  const mid = (core.l + core.r) / 2;
  const chips = [...document.querySelectorAll('.chip')];
  const narrow = at(chips[0]).y > core.b;
  const count = { l: 0, r: 0 };
  $('board').firstElementChild.innerHTML = chips.map((el, i) => {
    const c = at(el);
    const left = (c.l + c.r) / 2 < mid;
    const n = count[left ? 'l' : 'r']++; // 0 to 5 on each side
    const s = left ? -1 : 1;
    const from = left ? c.r : c.l;
    let d;
    if (narrow) {
      const x = mid + s * (2 + (5 - n) * 2.4);
      d = `M${from} ${c.y}H${x + s * 5}L${x} ${c.y - 5}V${core.b}`;
    } else {
      const y = core.y + (n - 2.5) * 21;
      const edge = left ? core.l : core.r;
      const bend = edge + s * 24;
      d = `M${from} ${c.y}H${bend + s * Math.abs(c.y - y)}L${bend} ${y}H${edge}`;
    }
    const delay = `style="animation-delay:${-((i * 7) % 12) * 0.42}s"`;
    return `<g data-wire="${el.dataset.cat}"${category === el.dataset.cat ? ' class="lit"' : ''}><path class="wire" d="${d}"/><path class="pulse halo" pathLength="100" d="${d}" ${delay}/><path class="pulse" pathLength="100" d="${d}" ${delay}/></g>`;
  }).join('');
}
const wires = new ResizeObserver(drawWires);
wires.observe($('board'));
document.fonts?.ready.then(drawWires);

// ---- Use it now ----
const chats = new Map(); // agent id -> { draft, turns, live, error, abort }
const chatOf = (id) => chats.get(id) ?? chats.set(id, { draft: '', turns: [], live: null, error: '', abort: null }).get(id);
let ai = store.get('ai', null); // { type, key, model, url }; kept on this device only if the visitor asks
let host; // undefined while checking, then true or false
hostReady.then((s) => { host = Boolean(s); if (current && tab === 'use') paintChat(current); });

const example = (a) => {
  const line = a.sampleInput.split('\n').find((l) => l.trim()).trim();
  return `For example: ${line.length > 180 ? `${line.slice(0, 180).replace(/\s+\S*$/, '')}…` : line}`;
};
function usePane(a) {
  return `<div id="thread"></div>
    <form id="ask"><label for="box" id="box-label"></label><textarea id="box" rows="7" placeholder="${esc(example(a))}"></textarea>
    <div class="row"><button class="go" id="run"></button><button type="button" id="stop">Stop</button><button type="button" data-choose="${a.id}">Open in your AI</button>
    <label class="filebtn" for="file">Add a text file<input id="file" type="file" accept=".txt,.md,.csv,.tsv,.json,.html,.css,.js,.ts,.py,.sql,.log,.xml,.yml,.yaml,.eml,.srt,.vtt,text/*"></label>
    <button type="button" id="try">Fill in the sample</button><button type="button" id="again">Start over</button></div></form>
    <p id="problem" class="note warn" role="alert"></p>
    <p class="note" id="via"></p>${worksInChat(a) ? '' : '<p class="note">Here it can’t open your files or run commands, so it gives you the result to apply yourself. Install it in a coding tool for the full version.</p>'}`;
}
const answerHtml = (t) => `<div class="answer">${markdown(t.text)}${t.sources?.length ? `<p class="note">Sources</p><ul>${t.sources.filter((s) => /^https?:\/\//.test(s.url)).map((s) => `<li><a href="${esc(s.url)}" rel="nofollow noopener" target="_blank">${esc(s.title || s.url)}</a></li>`).join('')}</ul>` : ''}${t.truncated ? '<p class="note warn">The answer was cut off. Ask it to continue.</p>' : ''}</div>`;
const aiName = () => (ai.type === 'claude' ? (MODELS.find(([id]) => id === ai.model)?.[1].split(' (')[0] ?? ai.model) : `${ai.model} on ${(PROVIDERS[ai.provider] ?? PROVIDERS.other).custom ?? !ai.provider ? ai.url : PROVIDERS[ai.provider].label.split(/:| \(/)[0]}`);

/** Redraw the conversation without touching what the visitor is typing. */
function paintChat(a) {
  if (!$('thread')) return;
  const c = chatOf(a.id);
  const busy = c.live !== null;
  const last = c.turns.findLastIndex((t) => t.role === 'assistant');
  $('thread').innerHTML = c.turns.map((t, i) => (t.role === 'user'
    ? `<details class="asked"${t.text.length < 400 ? ' open' : ''}><summary>You asked</summary><pre>${esc(t.text)}</pre></details>`
    : `${answerHtml(t)}${i === last && !busy ? '<div class="row gap"><button data-copy="answer">Copy answer</button><button id="save">Download</button></div>' : ''}`)).join('')
    + (busy ? `<div class="answer" aria-busy="true"><div id="live">${c.live ? markdown(c.live) : '<p class="muted">Working on it…</p>'}</div></div>` : '');
  if (last >= 0) copyText.answer = c.turns[last].text;
  $('box-label').textContent = c.turns.length ? 'Ask for changes, or answer its questions' : 'What do you need? Type it, or paste your material';
  if ($('box').value !== c.draft) $('box').value = c.draft;
  $('box').rows = c.turns.length ? 3 : 7;
  $('run').textContent = busy ? 'Working…' : c.turns.length ? 'Send' : 'Run agent';
  $('run').disabled = busy;
  $('stop').hidden = !busy;
  $('try').hidden = busy || c.turns.length > 0;
  $('again').hidden = busy || !c.turns.length;
  $('problem').hidden = !c.error;
  $('problem').textContent = c.error;
  $('via').innerHTML = host === undefined ? 'Connecting…' : host ? `Runs with your own Claude account and counts toward its usage.${a.access.includes('web') ? ' It may search the web, so leave out private details.' : ''}`
    : ai ? `Runs with ${esc(aiName())}, straight from your browser. <button type="button" id="connect" class="link">Change AI</button>` : 'To run here, connect GPT, Gemini, Claude, Grok or hundreds of others, some free. <button type="button" id="connect" class="link">Connect an AI</button>';
}

async function run(a) {
  const c = chatOf(a.id);
  const text = c.draft.trim();
  if (c.live !== null) return;
  if (!text) { c.error = 'Type or paste something first, or fill in the sample.'; paintChat(a); return; }
  c.live = '';
  c.error = '';
  const abort = new AbortController();
  c.abort = abort;
  c.turns.push({ role: 'user', text });
  c.draft = '';
  paintChat(a);
  if (!(await hostReady) && !ai) {
    c.turns.pop(); c.draft = text; c.live = null; paintChat(a); openConnect(); return;
  }
  let frame = 0;
  try {
    const out = await runAgent(ai, {
      system: systemFor(a), turns: c.turns, web: a.access.includes('web'), signal: abort.signal,
      onText(t) {
        c.live = t;
        // Redraw at most once a frame, and only if this agent is still on screen.
        frame ||= requestAnimationFrame(() => { frame = 0; if (c.live !== null && current === a && $('live')) $('live').innerHTML = markdown(c.live); });
      },
    });
    if (abort.signal.aborted) throw new DOMException('Stopped', 'AbortError');
    c.turns.push({ role: 'assistant', ...out });
  } catch (e) {
    // Put the request back so nothing typed is lost.
    c.turns.pop();
    c.draft = c.draft ? `${text}\n\n${c.draft}` : text;
    c.error = abort.signal.aborted ? 'Stopped. Your text is still here.' : e instanceof RunError ? e.message : 'Something went wrong. Your text is still here, so you can try again.';
    if (!abort.signal.aborted && !(e instanceof RunError)) console.error(e);
  }
  c.live = null;
  if (current === a) paintChat(a);
}

function openConnect() {
  const provider = ai?.type === 'claude' ? 'claude' : ai ? ai.provider ?? 'other' : 'openrouter';
  $('connect-ai').innerHTML = `<form id="ai-form"><h2 id="a-title">Connect an AI</h2>
    <label for="ai-provider">Which AI</label><select id="ai-provider">${Object.entries(PROVIDERS).map(([k, p]) => `<option value="${k}"${k === provider ? ' selected' : ''}>${esc(p.label)}</option>`).join('')}</select>
    <div id="ai-fields"></div>
    <label class="check"><input id="ai-keep" type="checkbox"${store.get('ai', null) ? ' checked' : ''}> Remember on this device</label>
    <p class="note">Your key goes only to the service you choose, never to Karigent. Don’t save it on a shared computer.</p>
    <p id="ai-problem" class="note warn" role="alert" hidden></p>
    <div class="row gap"><button class="go">Connect</button><button type="button" data-close>Cancel</button><button type="button" id="forget"${ai ? '' : ' hidden'}>Disconnect</button></div></form>`;
  aiFields(ai);
  if (!$('connect-ai').open) $('connect-ai').showModal();
}
function aiFields(saved) {
  const id = $('ai-provider').value;
  const p = PROVIDERS[id];
  $('ai-fields').innerHTML = `${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}
    ${p.local ? `<label for="ai-url">Address</label><input id="ai-url" value="${esc(saved?.url ?? p.url)}" placeholder="https://…/v1">` : ''}
    <label for="ai-key">${p.local ? 'Key, if it needs one' : 'API key'}</label><input id="ai-key" type="password" autocomplete="off" value="${esc(saved?.key ?? '')}">
    ${p.keys ? `<p class="note"><a href="${p.keys}" target="_blank" rel="noopener">Get a key</a>. The service may bill you for what you use.</p>` : ''}
    <label for="ai-model">Model</label>${id === 'claude'
    ? `<select id="ai-model">${MODELS.map(([m, l]) => `<option value="${m}"${m === saved?.model ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`
    : `<input id="ai-model" list="ai-models" autocomplete="off" value="${esc(saved?.model ?? '')}" placeholder="${p.fallback ? 'Free models, chosen for you' : 'Pick or type a model'}"><datalist id="ai-models"></datalist><p class="note" id="ai-count" role="status"></p>`}`;
  showProblem('');
  loadModels();
}
const showProblem = (t) => { $('ai-problem').hidden = !t; $('ai-problem').textContent = t; };
function readConnection() {
  const provider = $('ai-provider').value;
  const p = PROVIDERS[provider];
  const key = $('ai-key').value.trim();
  const model = $('ai-model').value.trim() || p.fallback || '';
  return provider === 'claude' ? { type: 'claude', key, model } : { type: 'compatible', provider, url: p.local ? $('ai-url').value.trim() : p.url, model, key };
}
const goodUrl = (u) => /^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)([:/]|$)/.test(u);
let loading = 0;
/** Fill the model list as soon as there's enough to ask with. It also shows early whether the key works. */
async function loadModels() {
  const cfg = readConnection();
  const p = PROVIDERS[cfg.provider];
  if (cfg.type === 'claude' || !goodUrl(cfg.url) || (!cfg.key && !p.local && !p.openList)) return;
  const turn = ++loading;
  const stale = () => turn !== loading || $('ai-provider')?.value !== cfg.provider;
  $('ai-count').textContent = 'Loading models…';
  try {
    const ids = await listModels(cfg);
    if (stale()) return;
    $('ai-models').innerHTML = ids.map((m) => `<option value="${esc(m)}">`).join('');
    $('ai-count').textContent = ids.length ? `${ids.length} models available. Type to search.` : 'Type the model’s name.';
    showProblem('');
  } catch (e) {
    if (stale()) return;
    $('ai-count').textContent = '';
    showProblem(e instanceof RunError ? e.message : 'Couldn’t load the models. Type the model’s name.');
  }
}
function saveConnection() {
  const next = readConnection();
  const needsKey = !PROVIDERS[next.provider ?? 'claude'].local;
  const problem = next.type === 'compatible' && !goodUrl(next.url) ? 'Use an https address, or localhost for your own computer.'
    : needsKey && !next.key ? 'Paste your API key.' : !next.model ? 'Pick or type a model.' : '';
  showProblem(problem);
  if (problem) return;
  ai = next;
  if ($('ai-keep').checked) store.set('ai', ai); else store.drop('ai');
  $('connect-ai').close();
  if (current) paintChat(current);
}

// ---- Use it in another AI ----
// Never use an address that sends the message by itself: people add their request first.
// ChatGPT's and HuggingChat's "?q=" send, so "?prompt=" is used.
const FILLS = {
  ChatGPT: 'https://chatgpt.com/?prompt=', Claude: 'https://claude.ai/new?q=',
  'Gemini (AI Studio)': 'https://aistudio.google.com/prompts/new_chat?prompt=', HuggingChat: 'https://huggingface.co/chat/?prompt=',
  Kimi: 'https://www.kimi.com/_prefill_chat?send_immediately=false&prefill_prompt=', 'Duck.ai': 'https://duck.ai/?q=', Grok: 'https://grok.com/?q=', Cursor: 'https://cursor.com/link/prompt?text=',
};
// These can open the agent's link. The others need the instructions themselves.
// Grok also refuses long addresses, and shows the message with a Send button: it can't be edited there.
const READS_LINKS = ['ChatGPT', 'Claude', 'Grok'];
// These either send at once or ignore the address, so the message is copied for the visitor to paste.
const PASTES = {
  Gemini: 'https://gemini.google.com/app', Copilot: 'https://copilot.microsoft.com/', Perplexity: 'https://www.perplexity.ai/',
  DeepSeek: 'https://chat.deepseek.com/', 'Meta AI': 'https://www.meta.ai/', Mistral: 'https://chat.mistral.ai/chat', Qwen: 'https://chat.qwen.ai/', Poe: 'https://poe.com/',
};
const LONG = 6000; // Longer addresses get cut off or refused.
// Full instructions need more room. Many servers stop at 8,192, and Google's sign-in page stops soon after 6,000.
const LONGEST = { HuggingChat: 7900, 'Gemini (AI Studio)': 6000, Kimi: 13000, 'Duck.ai': 7700, Cursor: 7900 };
/** Where to go, and what to put on the clipboard, to use an agent in an app with what the visitor has typed. */
function handOff(app, a, draft = '') {
  const request = app === 'Grok' && !draft ? '\n\nFirst ask me for my request, then wait for my answer.' : `\n\nMy request: ${draft}`;
  const full = chatPrompt(a) + request;
  if (!FILLS[app]) return { href: PASTES[app], clip: full };
  const link = linkPrompt(config.site, a);
  if (!READS_LINKS.includes(app)) {
    const href = FILLS[app] + (app === 'Cursor' ? encodeURIComponent(full) : encodeURIComponent(full).replaceAll('%20', '+')); // "+" is a shorter space.
    // Too long for an address: open the app empty, and paste.
    return href.length <= LONGEST[app] ? { href, clip: full } : { href: FILLS[app].split('?')[0], clip: full, paste: true };
  }
  const href = FILLS[app] + encodeURIComponent(link + request);
  if (href.length <= LONG) return { href, clip: link + request };
  return { href: FILLS[app] + encodeURIComponent(`${link}\n\nI will paste my request in my next message.`), clip: draft };
}
const draftFor = (a) => (current === a ? chatOf(a.id).draft.trim() : '');
const openLink = (n, a, label = n, go = '') => `<a class="btn${go}" data-open="${n}" data-agent="${a.id}" href="${esc(handOff(n, a, draftFor(a)).href)}" target="_blank" rel="noopener">${label}</a>`;
const pasteButton = (n, a) => `<button class="btn" data-paste="${n}" data-agent="${a.id}">${n}</button>`;
function elsewhere(a) {
  const fills = Object.keys(FILLS).filter((n) => !handOff(n, a, draftFor(a)).paste);
  const pastes = [...Object.keys(FILLS).filter((n) => !fills.includes(n)), ...Object.keys(PASTES)];
  return `<p class="note"><strong>Fills in the message for you.</strong> Add your request at the end, then press send. If the box is empty, just paste: it’s copied too.</p><div class="row">${fills.map((n) => openLink(n, a)).join('')}</div>
    <p class="note">Grok: press Send, then it asks for your request. Cursor: you need its app.</p>
    <p class="note"><strong>You paste the message.</strong> These apps don’t let a website fill in their box. Pick one and we copy the message for you.</p><div class="row">${pastes.map((n) => pasteButton(n, a)).join('')}</div>
    <p class="note">Another AI? <button class="link" data-copy="chat">Copy the message</button> or <button class="link" data-copy="link">Copy link</button></p>`;
}
/** Copy first and say so, then let the visitor open the app: a silent copy leaves them facing an empty box. */
async function showPaste(app, a) {
  const { clip } = handOff(app, a, draftFor(a));
  let copied = true;
  try { await navigator.clipboard.writeText(clip); } catch { copied = false; }
  const how = matchMedia('(pointer: coarse)').matches ? 'Press and hold in the message box, then tap <strong>Paste</strong>.'
    : `Click in the message box and press <strong>${/Mac/.test(navigator.platform) ? '⌘ V' : 'Ctrl + V'}</strong>.`;
  $('choose').innerHTML = `<div class="chead"><h2 id="c-title">${copied ? 'Message copied' : 'Copy this message'}</h2><button data-close>Close</button></div>
    ${copied ? '' : `<p class="note warn">Your browser blocked the copy. Select all of this text and copy it.</p><textarea id="by-hand" readonly rows="6" aria-label="Message to copy">${esc(clip)}</textarea>`}
    <ol class="steps"><li>Open ${app}.</li><li>${how}</li><li>Add your request at the end, then press send.</li></ol>
    <div class="row">${openLink(app, a, `Open ${app}`, ' go')}<button class="link" data-choose="${a.id}">Pick another AI</button></div>`;
  if (!copied) $('by-hand').select();
  $('choose').querySelector('[data-open]').focus();
}
function openChooser(a) {
  copyText = { ...copyText, chat: chatPrompt(a), link: linkPrompt(config.site, a) };
  $('choose').innerHTML = `<div class="chead"><h2 id="c-title">Open ${esc(a.title)} in</h2><button data-close>Close</button></div>${elsewhere(a)}`;
  if (!$('choose').open) $('choose').showModal();
}

async function addFile(a, file) {
  const c = chatOf(a.id);
  if (!file) return;
  let text = '';
  if (file.size <= 400_000) text = await file.text();
  // NUL bytes mean it isn't text (PDF, Word, Excel, images).
  c.error = file.size > 400_000 ? 'That file is over 400 KB. Paste the part that matters.' : text.includes('\0') || text.startsWith('%PDF') ? 'That isn’t a text file. Open it, copy the text and paste it here.' : '';
  if (!c.error) c.draft = `${c.draft.trimEnd()}\n\n--- ${file.name} ---\n${text}`.trimStart();
  if (current === a) paintChat(a);
}
async function download(a) {
  const data = copyText.answer;
  const filename = `${a.id}.md`;
  const inClaude = await window.claude?.use?.('downloads');
  if (inClaude) { try { await inClaude.save({ filename, data }); } catch { /* the viewer said no */ } return; }
  const url = URL.createObjectURL(new Blob([data], { type: 'text/markdown' }));
  Object.assign(document.createElement('a'), { href: url, download: filename }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const addButton = (a) => `<button class="add" data-pick="${a.id}" aria-pressed="${picked.has(a.id)}" aria-label="${picked.has(a.id) ? 'Remove' : 'Add'} ${esc(a.title)}">${picked.has(a.id) ? 'Added' : 'Add'}</button>`;
function render() {
  const shown = searchAgents(agents, $('q').value, CATEGORIES).filter((a) => (!category || a.category === category) && (!$('chat').checked || worksInChat(a)));
  $('heading').textContent = category ? CATEGORIES[category] : 'All agents';
  $('count').textContent = `${shown.length} ${shown.length === 1 ? 'agent' : 'agents'}`;
  for (const b of document.querySelectorAll('.chip')) b.setAttribute('aria-pressed', b.dataset.cat === category);
  for (const w of document.querySelectorAll('[data-wire]')) w.classList.toggle('lit', w.dataset.wire === category);
  $('grid').innerHTML = shown.map((a) => `<li class="card"><h3><a href="#${a.id}">${esc(a.title)}</a></h3><p>${esc(a.summary)}</p><footer><span>${icon(a.category)}${esc(CATEGORIES[a.category])}</span><button class="open" data-choose="${a.id}" aria-label="Open ${esc(a.title)} in your AI">Open in your AI</button></footer></li>`).join('')
    || '<li class="empty"><h3>Nothing matches yet</h3><p>Try fewer words, or clear the filters.</p><button id="clear">Show all agents</button></li>';
}
function renderBasket() {
  const n = picked.size;
  $('basket').hidden = !n;
  $('basket').innerHTML = `<strong>${n} ${n === 1 ? 'agent' : 'agents'} in your kit</strong><button class="go" id="open-team">Get them</button>`;
}

const toolSelect = (id) => `<label class="row" for="${id}"><strong>Install in</strong><select id="${id}" data-tool>${Object.entries(TOOLS).map(([k, t]) => `<option value="${k}"${k === tool ? ' selected' : ''}>${esc(t.label)}</option>`).join('')}</select></label>`;
const command = (ids) => `${config.command} add ${ids.join(' ')} --tool ${tool}`;
const cmdRow = (ids) => `<div class="cmd"><code>${esc(command(ids))}</code><button data-copy="cmd">Copy command</button></div>${config.published ? '' : '<p class="note">Preview: this command starts working once Karigent is published. The copy buttons work today.</p>'}`;
const chatPrompt = (a) => `Follow these instructions for the rest of this chat.\n\n${a.body.trim()}\n\n${sharedRules()}\n\nMy request comes next. If I haven't given you the material you need, ask me for it.`;

let current = null;
let tab = 'use';
let copyText = {};
function renderDetail() {
  const a = current;
  const t = TOOLS[tool];
  const limits = t.limits(a);
  copyText = { ...copyText, cmd: command([a.id]), chat: chatPrompt(a), link: linkPrompt(config.site, a), file: t.render(a) };
  const panes = {
    use: () => usePane(a),
    sample: () => `<h3>The request</h3>${markdown(a.sampleInput)}<hr><h3>What the agent returned</h3>${markdown(a.sampleOutput || 'No sample yet.')}`,
    instructions: () => markdown(a.body),
    install: () => `<p>Use this agent inside another AI tool, where it can work with your own files.</p>
      <ul class="access" aria-label="What it can access once installed">${a.access.map((x) => `<li>${ACCESS[x].label}</li>`).join('')}</ul>
      <div class="get"><div class="row">${toolSelect('tool-d')}</div>${cmdRow([a.id])}
      <p class="note">Then: ${esc(t.use(a.id))}</p>${limits ? `<p class="note warn">${esc(limits)}</p>` : ''}
      <div class="row gap">${addButton(a)}<span class="muted">Collect several and install them together</span></div></div>
      <details><summary>See the file it installs</summary><p>Save as <code>${esc(t.path(a.id))}</code> in your project. <button data-copy="file">Copy file</button></p><pre class="file"><code>${esc(copyText.file)}</code></pre></details>`,
  };
  $('detail').innerHTML = `<div class="dhead"><h2 id="d-title">${esc(a.title)}</h2><button data-close>Close</button></div><div class="dbody">
    <p class="lead">${esc(a.summary)}</p>
    <div class="else row"><button class="go" data-choose="${a.id}">Open in your AI</button><span class="muted">ChatGPT, Claude, Gemini, Copilot, Grok, DeepSeek and more</span></div>
    <div class="tabs" role="tablist">${[['use', 'Use it now'], ['sample', 'Sample'], ['instructions', 'Instructions'], ['install', 'Install']].map(([k, l]) => `<button role="tab" id="tab-${k}" data-tab="${k}" aria-selected="${k === tab}" aria-controls="pane">${l}</button>`).join('')}</div>
    <div id="pane" role="tabpanel" aria-labelledby="tab-${tab}" class="md">${panes[tab]()}</div></div>`;
  if (tab === 'use') paintChat(a);
}
function renderTeam() {
  const list = [...picked].map((id) => byId.get(id));
  copyText = { cmd: command([...picked]) };
  const limits = list.map((a) => [a, TOOLS[tool].limits(a)]).filter(([, l]) => l);
  $('team').innerHTML = `<div class="dhead"><h2 id="t-title">Your kit</h2><button data-close>Close</button></div><div class="dbody">
    ${list.length ? `<ul class="picked">${list.map((a) => `<li><span><strong>${esc(a.title)}</strong><br><span class="muted">${accessLine(a)}</span></span>${addButton(a)}</li>`).join('')}</ul>
    <div class="get"><div class="row">${toolSelect('tool-t')}</div>${cmdRow([...picked])}${limits.map(([a, l]) => `<p class="note warn"><strong>${esc(a.title)}.</strong> ${esc(l)}</p>`).join('')}</div>` : '<p class="lead">Your kit is empty.</p>'}</div>`;
}
const refreshDialogs = () => { if ($('detail').open) renderDetail(); if ($('team').open) renderTeam(); };

function route() {
  let id = '';
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { /* malformed hash */ }
  current = byId.get(id) ?? null;
  if (!current) { if ($('detail').open) $('detail').close(); return; }
  tab = 'use';
  renderDetail();
  if (!$('detail').open) $('detail').showModal();
  $('detail').scrollTop = 0;
}

async function copy(button, text = copyText[button.dataset.copy]) {
  const label = button.textContent;
  try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; } catch { button.textContent = 'Copy failed'; }
  setTimeout(() => { button.textContent = label; }, 1600);
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (e.target.tagName === 'DIALOG') return e.target.close();
  const jump = e.target.closest('[data-jump]');
  // The address after # names an agent, so page links scroll without changing it.
  if (jump) { e.preventDefault(); $(jump.dataset.jump).scrollIntoView({ block: 'start' }); return; }
  const link = e.target.closest('.card h3 a');
  // Re-opening the agent already in the address bar fires no hashchange.
  if (link && link.hash === location.hash) route();
  const out = e.target.closest('[data-open]');
  if (out) {
    const a = byId.get(out.dataset.agent);
    const { href, clip } = handOff(out.dataset.open, a, draftFor(a));
    out.href = href;
    // The copy is there in case the app ignores the filled-in message.
    navigator.clipboard?.writeText(clip).catch(() => {});
    return;
  }
  if (!b) return;
  const d = b.dataset;
  if ('cat' in d) { category = category === d.cat ? '' : d.cat; render(); $('heading').scrollIntoView({ block: 'start' }); }
  else if (d.pick) {
    picked.has(d.pick) ? picked.delete(d.pick) : picked.add(d.pick);
    store.set('picked', [...picked]);
    render(); renderBasket(); refreshDialogs();
    document.querySelector(`dialog[open] [data-pick="${d.pick}"], dialog[open] [data-close]`)?.focus() ?? document.querySelector(`#grid [data-pick="${d.pick}"]`)?.focus();
  } else if (d.tab) { tab = d.tab; renderDetail(); $(`tab-${tab}`).focus(); }
  else if (d.copy) copy(b);
  else if (d.paste) showPaste(d.paste, byId.get(d.agent));
  else if (d.choose) openChooser(byId.get(d.choose));
  else if ('close' in d) b.closest('dialog').close();
  else if (b.id === 'stop') chatOf(current.id).abort?.abort();
  else if (b.id === 'try') { chatOf(current.id).draft = current.sampleInput.trim(); chatOf(current.id).error = ''; paintChat(current); }
  else if (b.id === 'again') { chats.delete(current.id); paintChat(current); $('box').focus(); }
  else if (b.id === 'save') download(current);
  else if (b.id === 'connect') openConnect();
  else if (b.id === 'forget') { ai = null; store.drop('ai'); $('connect-ai').close(); if (current) paintChat(current); }
  else if (b.id === 'open-team') { renderTeam(); $('team').showModal(); }
  else if (b.id === 'clear') { $('q').value = ''; $('chat').checked = false; category = ''; render(); $('q').focus(); }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.target.id === 'ask') run(current);
  if (e.target.id === 'ai-form') saveConnection();
});
document.addEventListener('input', (e) => { if (e.target.id === 'box') chatOf(current.id).draft = e.target.value; });
document.addEventListener('keydown', (e) => { if (e.target.id === 'box' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(current); } });
document.addEventListener('change', (e) => {
  if (e.target.id === 'file') { addFile(current, e.target.files[0]); e.target.value = ''; return; }
  if (e.target.id === 'ai-provider') { aiFields(null); return; }
  if (e.target.id === 'ai-key' || e.target.id === 'ai-url') { loadModels(); return; }
  if (!('tool' in e.target.dataset)) return;
  tool = e.target.value;
  store.set('tool', tool);
  const id = e.target.id;
  refreshDialogs();
  $(id)?.focus();
});
$('detail').addEventListener('close', () => {
  current = null;
  try { history.replaceState(null, '', location.pathname + location.search); } catch { /* some embedded frames refuse; harmless */ }
});
$('q').addEventListener('input', render);
$('chat').addEventListener('change', render);
addEventListener('hashchange', route);
if (/^https:\/\//.test(config.repo)) $('repo').innerHTML = `<a href="${esc(config.repo)}">Source code and how to add an agent</a>`, $('repo-top').innerHTML = `<a href="${esc(config.repo)}">Source code</a>`;

// Inside Claude, a republished page reloads: carry typed text and answers over. Never the key.
window.claude?.hot?.snapshot?.(() => ({ chats: [...chats].map(([id, c]) => [id, { draft: c.live === null ? c.draft : c.turns.at(-1).text, turns: c.live === null ? c.turns : c.turns.slice(0, -1) }]) }));
const start = (saved) => {
  for (const [id, c] of saved?.chats ?? []) if (byId.has(id)) Object.assign(chatOf(id), c);
  render(); renderBasket(); route();
};
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
