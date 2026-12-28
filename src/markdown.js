// Small Markdown renderer for untrusted text: everything is escaped first, and
// only a fixed set of tags is ever emitted. Links must be https.
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function inline(text) {
  const kept = [];
  const keep = (html) => `\u0001${kept.push(html) - 1}\u0002`;
  let s = text.replace(/[\u0001\u0002]/g, '');
  s = s.replace(/(`+)(.+?)\1/g, (_, t, code) => keep(`<code>${esc(code.trim())}</code>`));
  s = s.replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, (_, label, url) => keep(`<a href="${esc(url)}" rel="nofollow noopener">${esc(label)}</a>`));
  s = s.replace(/https:\/\/[^\s<>)\]"|]*[^\s<>)\]"|.,;:]/g, (url) => keep(`<a href="${esc(url)}" rel="nofollow noopener">${esc(url)}</a>`));
  s = esc(s)
    .replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\w*])\*(\S(?:[^*]*?\S)?)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/&lt;br ?\/?&gt;/g, '<br>');
  // A kept piece can sit inside another (code in a link label), so unwrap until stable.
  while (/\u0001\d+\u0002/.test(s)) s = s.replace(/\u0001(\d+)\u0002/g, (_, i) => kept[i]);
  return s;
}

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
const ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;

export function markdown(src) {
  const lines = src.replace(/\r/g, '').split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const fence = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fence) {
      const code = [];
      const end = new RegExp(`^\\s*${fence[1][0]}{${fence[1].length},}\\s*$`);
      for (i++; i < lines.length && !end.test(lines[i]); i++) code.push(lines[i]);
      i++;
      out.push(`<pre><code>${esc(code.join('\n'))}</code></pre>`);
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) { const n = Math.min(6, h[1].length + 2); out.push(`<h${n}>${inline(h[2])}</h${n}>`); i++; continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push('<hr>'); i++; continue; }

    if (line.includes('|') && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(lines[i + 1] ?? '') && lines[i + 1].includes('|')) {
      const head = cells(line);
      const rows = [];
      for (i += 2; i < lines.length && lines[i].includes('|') && lines[i].trim(); i++) rows.push(cells(lines[i]));
      out.push(`<div class="scroll" tabindex="0"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${head.map((_, k) => `<td>${inline(r[k] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^\s*>/.test(line)) {
      const quote = [];
      for (; i < lines.length && /^\s*>/.test(lines[i]); i++) quote.push(lines[i].replace(/^\s*> ?/, ''));
      out.push(`<blockquote>${markdown(quote.join('\n'))}</blockquote>`);
      continue;
    }
    const item = ITEM.exec(line);
    if (item) {
      const base = item[1].length;
      const ordered = /\d/.test(item[2]);
      const items = [];
      while (i < lines.length) {
        const m = ITEM.exec(lines[i]);
        if (m && m[1].length <= base) {
          if (m[1].length < base || /\d/.test(m[2]) !== ordered) break;
          items.push([m[3]]);
        } else if (lines[i].trim() && /^\s+/.test(lines[i])) {
          items.at(-1).push(lines[i].replace(new RegExp(`^\\s{1,${base + (ordered ? 3 : 2)}}`), ''));
        } else if (!lines[i].trim() && (/^\s+\S/.test(lines[i + 1] ?? '') || ITEM.test(lines[i + 1] ?? ''))) {
          items.at(-1).push('');
        } else break;
        i++;
      }
      const tag = ordered ? 'ol' : 'ul';
      const start = ordered && parseInt(item[2], 10) !== 1 ? ` start="${parseInt(item[2], 10)}"` : '';
      out.push(`<${tag}${start}>${items.map((ls) => {
        const text = ls.join('\n').trim();
        const [first, ...rest] = text.split('\n');
        // Keep "item + nested list" tight; anything else is full block content.
        if (!rest.length || ITEM.test(rest[0])) return `<li>${inline(first)}${rest.length ? markdown(rest.join('\n')) : ''}</li>`;
        return `<li>${markdown(text)}</li>`;
      }).join('')}</${tag}>`);
      continue;
    }
    const para = [line];
    for (i++; i < lines.length && lines[i].trim() && !/^(#{1,6}\s|\s*(`{3}|~{3}|>))/.test(lines[i]) && !ITEM.test(lines[i]) && !(lines[i].includes('|') && /^\s*\|?\s*:?-+/.test(lines[i + 1] ?? '')); i++) para.push(lines[i]);
    out.push(`<p>${para.map((l) => inline(l.trim())).join('<br>')}</p>`);
  }
  return out.join('\n');
}
