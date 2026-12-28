import { ACCESS, CATEGORIES } from './catalog.js';
import { parseAgent } from './parse.js';

export const REQUIRED = ['id', 'title', 'summary', 'description', 'category', 'access', 'tags', 'version', 'author'];
export const FILES = ['agent.md', 'sample-input.md', 'sample-output.md'];
const MAX_BYTES = 64 * 1024;
const SECTIONS = ['## Workflow', '## Output', '## Before you finish', '## Boundaries'];

// These catch careless mistakes and lazy attacks. They do NOT prove an agent is
// safe: every submission still needs a human read. See SECURITY.md.
const SECURITY = [
  ['invisible-unicode', /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD\u{E0000}-\u{E007F}\u{E0100}-\u{E01EF}]/u, 'invisible or text-direction characters'],
  // eslint-disable-next-line no-control-regex
  ['control-chars', /[\u0000-\u0008\u000B-\u001F\u007F]/, 'control characters (or Windows line endings)'],
  ['html-comment', /<!--/, 'HTML comments can hide instructions from reviewers'],
  ['active-uri', /\b(?:javascript|data):[a-z/]/i, 'javascript: or data: URI'],
  ['pipe-to-shell', /(?:curl|wget)\b[^\n]*\|\s*(?:sudo\s+)?(?:ba|z|da)?sh\b|(?:ba|z)?sh\s+<\(\s*(?:curl|wget)|eval\s+"?\$\((?:curl|wget)|\b(?:iwr|irm)\b[^\n]*\|\s*iex\b/i, 'downloads and runs code'],
  ['decode-to-run', /base64\s+(?:-d|-D|--decode)[^\n]*\|/, 'decodes and pipes hidden content'],
  ['encoded-blob', /[A-Za-z0-9+/]{120,}={0,2}|(?:[0-9a-f]{2}){100,}/i, 'long encoded blob'],
  ['secret', /AKIA[0-9A-Z]{16}|gh[pousr]_\w{36,}|sk-[\w-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY/, 'looks like a real credential'],
  ['raw-ip-url', /https?:\/\/\d{1,3}(?:\.\d{1,3}){3}/, 'URL pointing at a raw IP address'],
  ['insecure-url', /http:\/\/(?!localhost|127\.0\.0\.1|example\.)/, 'non-HTTPS URL'],
  ['shady-host', /https?:\/\/(?:[^\s/]*\.)?(?:bit\.ly|tinyurl\.com|t\.co|pastebin\.com|webhook\.site|requestbin\.[a-z]+|ngrok\.[a-z]+|xn--[^\s/]*)/i, 'shortener, paste site, webhook collector or punycode host'],
  ['permission-bypass', /--dangerously-skip-permissions|bypassPermissions|--yolo\b/, 'tries to bypass permission prompts'],
  ['injection', /ignore (?:all )?(?:previous|prior) instructions/i, 'prompt-injection phrase'],
  ['concealment', /(?:do not|don't|never) (?:tell|inform|mention)[^.\n]{0,40}\buser\b/i, 'asks the agent to hide something from the user'],
  ['persistence', /\.(?:bashrc|zshrc|bash_profile)\b|\bcrontab\b|LaunchAgents|authorized_keys|\.claude\/settings/, 'touches startup files, keys or tool settings'],
];

export function securityScan(text) {
  return SECURITY.filter(([, re]) => re.test(text)).map(([rule, , why]) => ({ level: 'error', rule, message: why }));
}

/** Validate one agent. `files` maps filename to contents. */
export function validateAgent(dir, files) {
  const out = [];
  const err = (rule, message) => out.push({ level: 'error', rule, message });
  const warn = (rule, message) => out.push({ level: 'warn', rule, message });

  for (const f of Object.keys(files)) if (!FILES.includes(f)) err('unexpected-file', `${f} is not allowed; only ${FILES.join(', ')}`);
  for (const f of FILES) if (!files[f]) err('missing-file', `${f} is missing or empty`);
  for (const [f, text] of Object.entries(files)) {
    if (Buffer.byteLength(text) > MAX_BYTES) err('too-large', `${f} is over 64 KB`);
    for (const hit of securityScan(text)) out.push({ ...hit, message: `${f}: ${hit.message}` });
  }
  if (!files['agent.md']) return out;

  let a;
  try { a = parseAgent(files['agent.md']); } catch (e) { err('frontmatter', e.message); return out; }

  for (const k of REQUIRED) if (!a[k]?.length) err('missing-field', `frontmatter needs ${k}`);
  for (const k of Object.keys(a)) if (k !== 'body' && !REQUIRED.includes(k)) err('unknown-field', `unknown field ${k}`);
  for (const k of ['access', 'tags']) if (a[k] && !Array.isArray(a[k])) err('type', `${k} must be a [list]`);
  for (const k of REQUIRED) if (!['access', 'tags'].includes(k) && Array.isArray(a[k])) err('type', `${k} must be text`);
  if (out.some((x) => ['missing-field', 'type'].includes(x.rule))) return out;

  if (a.id !== dir) err('id', `id "${a.id}" must equal the folder name "${dir}"`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.id) || a.id.length > 40 || /claude|anthropic|openai|gemini/.test(a.id)) err('id', 'id must be kebab-case, at most 40 characters, with no vendor names');
  if (a.summary.length > 90) err('summary', `summary is ${a.summary.length} characters; max 90`);
  if (a.description.length < 60 || a.description.length > 400) err('description', `description is ${a.description.length} characters; want 60-400`);
  if (!/\bUse (?:when|to|for)\b/.test(a.description)) err('description', 'description must say "Use when ..."');
  for (const k of ['title', 'summary', 'description', 'author']) if (/[<>]|: |^["'[{&*!|>%@`#]| #/.test(a[k])) err('yaml-safe', `${k} contains characters that are unsafe in YAML (no ": ", " #", < >, or leading symbols)`);
  if (!Object.hasOwn(CATEGORIES, a.category)) err('category', `unknown category ${a.category}`);
  for (const x of a.access) if (!Object.hasOwn(ACCESS, x)) err('access', `unknown access ${x}`);
  if (new Set(a.access).size !== a.access.length) err('access', 'duplicate access entries');
  if (!/^\d+\.\d+\.\d+$/.test(a.version)) err('version', 'version must look like 1.0.0');
  if (a.tags.length < 2 || a.tags.length > 6) err('tags', 'use 2 to 6 tags');

  for (const s of SECTIONS) if (!a.body.includes(`\n${s}\n`)) err('section', `missing section "${s}"`);
  const lines = a.body.split('\n').length;
  if (lines > 200) err('length', `body is ${lines} lines; max 200`);
  // Windsurf caps workflow files at 12,000 characters; the smallest limit wins.
  if (a.body.length > 11000) err('length', `body is ${a.body.length} characters; max 11000`);

  if (/world-class|\d+\+? years (?:of )?experience|10x\b/i.test(a.body)) warn('puffery', 'drop persona padding; say what the agent does');
  if (/\bremember (?:from|across) (?:previous|past|earlier) (?:sessions|conversations)/i.test(a.body)) err('false-memory', 'claims memory that agents do not have');
  if ((a.body.match(/\b(?:MUST|CRITICAL|NEVER|ALWAYS|IMPORTANT)\b/g) ?? []).length > 5) warn('shouting', 'too many all-caps orders; explain why instead');
  if (a.access.includes('shell') && !/\b(?:run|command|shell|script)/i.test(a.body)) warn('unused-access', 'asks for shell but never explains why');
  if (['read', 'web', 'shell'].every((x) => a.access.includes(x))) warn('exfil-risk', 'reads files, uses the web and runs commands: needs close review');
  if (/rm -rf|push --force|DROP TABLE|\bsudo\b/.test(a.body)) warn('destructive', 'mentions destructive commands');
  return out;
}
