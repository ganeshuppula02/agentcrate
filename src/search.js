const STOP = new Set('i a an the to need want my me for of and with help please make some is in on it can you how do write make create this'.split(' '));
const stem = (w) => (w.length > 4 ? w.replace(/(ing|s)$/, '') : w);

/** Rank agents against a plain-language request. Used by the CLI and the website. */
export function searchAgents(agents, query, categories) {
  const words = [...new Set(query.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)).map(stem))];
  if (!words.length) return agents;
  const docs = agents.map((a) => [[`${a.title} ${a.tags.join(' ')}`, 5], [a.summary, 3], [a.description, 2], [categories[a.category], 1]].map(([t, pts]) => [` ${t.toLowerCase().replace(/[^a-z0-9]+/g, ' ')}`, pts]));
  // Rare words say more about the job: "email" should beat "write".
  const weight = words.map((w) => Math.log(1 + agents.length / (1 + docs.filter((d) => d.some(([t]) => t.includes(` ${w}`))).length)));
  const ranked = agents.map((a, i) => {
    const scores = words.map((w, k) => weight[k] * docs[i].reduce((s, [t, pts]) => s + (t.includes(` ${w}`) ? pts : 0), 0));
    // "Email Drafter" is a closer match for "email" than "Parent Email Writer".
    const title = a.title.toLowerCase().split(/\W+/);
    scores.forEach((_, k) => { if (title.some((t) => t.startsWith(words[k]))) scores[k] += (weight[k] * 6) / title.length; });
    return { a, hits: scores.filter(Boolean).length, score: scores.reduce((x, y) => x + y, 0) * scores.filter(Boolean).length };
  }).filter((r) => r.hits).sort((x, y) => y.score - x.score);
  const close = ranked.filter((r) => r.hits >= Math.ceil(words.length / 2));
  // Nothing fits most of the words, as with "red wine stain": show the few nearest instead of nothing.
  return (close.length ? close : ranked.slice(0, 6)).map((r) => r.a);
}
