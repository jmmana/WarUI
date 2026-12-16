// Signal (a) of the clustering: near-duplicate code. Each body becomes a set of token 4-shingles
// (tokens normalized as in scripts/component-checks/duplicates.mjs); MinHash (96 hashes in 24 bands
// of 4 rows) finds candidate pairs and the exact Jaccard similarity confirms them.

const SHINGLE = 4;
const HASHES = 96;
const ROWS = 4;
const BANDS = HASHES / ROWS;
const MAX_BUCKET = 400; // a bigger bucket is boilerplate shared by hundreds of bodies

function hashFnv(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
const SEEDS = Array.from({ length: HASHES }, (_, i) => [hashFnv('a' + i) | 1, hashFnv('b' + i)]);
const mixHash = (x, a, b) => { let h = Math.imul(x ^ b, a); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h >>> 0; };

/**
 * Pairs of functions in different files whose bodies are at least `threshold` similar.
 * @returns {Array<[number, number, number]>} [index, index, jaccard]
 */
export function findSimilarPairs(functions, { threshold = 0.6, minTokens = 20 } = {}) {
  const shingles = new Array(functions.length);
  const signatures = new Array(functions.length);
  for (let i = 0; i < functions.length; i++) {
    const t = functions[i].ntoks;
    if (!t || t.length < minTokens) continue;
    const set = new Set();
    for (let j = 0; j + SHINGLE <= t.length; j++) set.add(hashFnv(t.slice(j, j + SHINGLE).join('\u0001')));
    shingles[i] = set;
    const sig = new Uint32Array(HASHES).fill(0xffffffff);
    for (const x of set) for (let h = 0; h < HASHES; h++) { const v = mixHash(x, SEEDS[h][0], SEEDS[h][1]); if (v < sig[h]) sig[h] = v; }
    signatures[i] = sig;
  }
  const candidates = new Set();
  for (let b = 0; b < BANDS; b++) {
    const buckets = new Map();
    for (let i = 0; i < functions.length; i++) {
      const s = signatures[i]; if (!s) continue;
      let key = '';
      for (let r = 0; r < ROWS; r++) key += s[b * ROWS + r] + ',';
      const list = buckets.get(key); if (list) list.push(i); else buckets.set(key, [i]);
    }
    for (const list of buckets.values()) {
      if (list.length < 2 || list.length > MAX_BUCKET) continue;
      for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) {
        const i = list[x], j = list[y];
        if (functions[i].file !== functions[j].file) candidates.add(i * 1e6 + j);
      }
    }
  }
  const pairs = [];
  for (const key of [...candidates].sort((a, b) => a - b)) {
    const i = Math.floor(key / 1e6), j = key % 1e6;
    const a = shingles[i], b = shingles[j];
    const [small, large] = a.size < b.size ? [a, b] : [b, a];
    if (small.size / large.size < threshold) continue;
    let inter = 0; for (const x of small) if (large.has(x)) inter++;
    const jaccard = inter / (a.size + b.size - inter);
    if (jaccard >= threshold) pairs.push([i, j, Math.round(jaccard * 1000) / 1000]);
  }
  return pairs;
}
