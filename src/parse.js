// Agent files use a deliberately small frontmatter subset: `key: value` or
// `key: [a, b]`, one per line. That keeps the CLI dependency-free and leaves
// no room for YAML surprises (anchors, tags, multi-line strings).
export function parseAgent(text) {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!m) throw new Error('missing frontmatter (file must start with "---")');
  const meta = {};
  for (const line of m[1].split('\n')) {
    if (!line.trim()) continue;
    const kv = /^([a-z][a-z_]*): (\S.*)$/.exec(line);
    if (!kv) throw new Error(`bad frontmatter line: ${JSON.stringify(line)}`);
    const [, key, raw] = kv;
    if (Object.hasOwn(meta, key)) throw new Error(`duplicate key: ${key}`);
    const value = raw.trim();
    meta[key] = /^\[.*\]$/.test(value)
      ? value.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean)
      : value;
  }
  return { ...meta, body: m[2].trim() + '\n' };
}
