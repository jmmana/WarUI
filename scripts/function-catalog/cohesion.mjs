// How alike the copies of a group are: the median token-shingle Jaccard similarity of each copy to the
// canonical copy. Near 1: the same code pasted; near 0: the same job written differently (a shared
// version must be designed, not just moved).

const shingleSet = (tokens) => {
  const set = new Set();
  for (let i = 0; i + 4 <= tokens.length; i++) set.add(tokens.slice(i, i + 4).join('\u0001'));
  if (!set.size && tokens.length) set.add(tokens.join('\u0001'));
  return set;
};

export function measureCohesion(groups, functions) {
  const byId = new Map(functions.map((fn) => [fn.id, fn]));
  for (const g of groups) {
    const canonical = shingleSet(byId.get(g.canonical).ntoks);
    const values = [];
    for (const id of g.member_ids) {
      if (id === g.canonical) continue;
      const other = shingleSet(byId.get(id).ntoks);
      let inter = 0;
      for (const x of other) if (canonical.has(x)) inter++;
      const union = canonical.size + other.size - inter;
      values.push(union ? inter / union : 1);
    }
    values.sort((a, b) => a - b);
    g.cohesion = values.length ? Math.round(values[Math.floor(values.length / 2)] * 100) / 100 : 1;
  }
}
