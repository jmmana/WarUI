import type { WarQueryAst } from './query-ast.js';
import type { FilterAstLiteral, FilterAstNode } from './filter-ast-guard.js';

/** Hash algorithms supported by {@link queryHash}. */
export const hashAlgorithm = 'sha-256' as const;

type Json = null | boolean | number | string | Json[] | { [k: string]: Json };

/** Canonical JSON: sorted keys, no whitespace, NFC strings, finite numbers (-0 becomes 0). */
export function canonicalJson(value: unknown): string {
  const walk = (v: unknown): Json => {
    if (v === null || v === undefined) return null;
    if (typeof v === 'string') return v.normalize('NFC');
    if (typeof v === 'number') return Number.isFinite(v) ? (v === 0 ? 0 : v) : null;
    if (typeof v === 'boolean') return v;
    if (Array.isArray(v)) return v.map(walk);
    const out: { [k: string]: Json } = {};
    for (const k of Object.keys(v).sort())
      if ((v as Record<string, unknown>)[k] !== undefined)
        out[k.normalize('NFC')] = walk((v as Record<string, unknown>)[k]);
    return out;
  };
  return JSON.stringify(walk(value));
}

/** Canonicalizes a boolean filter tree: flatten, sort 'in' lists and children, collapse single-child groups. */
export function canonicalizeFilterNode(node: FilterAstNode): FilterAstNode {
  if (node.type === 'condition') {
    const value = node.value;
    if (Array.isArray(value) && node.operator === 'in') {
      const unique = [...new Map((value as FilterAstLiteral[]).map((x) => [canonicalJson(x), x])).entries()]
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([, x]) => x);
      return { ...node, value: unique };
    }
    return typeof value === 'string' ? { ...node, value: value.normalize('NFC') } : node;
  }
  const flat: FilterAstNode[] = [];
  for (const child of node.children.map(canonicalizeFilterNode))
    if (child.type === 'group' && child.op === node.op) flat.push(...child.children);
    else flat.push(child);
  const keyed = new Map<string, FilterAstNode>(flat.map((c) => [canonicalJson(c), c]));
  const children = [...keyed.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([, c]) => c);
  if (children.length === 1) return children[0] as FilterAstNode;
  return { type: 'group', op: node.op, children };
}

/** Idempotent. Sort order is significant and never reordered. Defaults are made explicit. */
export function canonicalize(ast: WarQueryAst): WarQueryAst {
  return {
    v: 1,
    sort: ast.sort.map((s) => ({
      columnId: s.columnId.normalize('NFC'),
      direction: s.direction,
      nulls: s.nulls ?? (s.direction === 'asc' ? 'last' : 'first'),
    })),
    filter: ast.filter
      ? { columnId: ast.filter.columnId.normalize('NFC'), text: ast.filter.text.normalize('NFC') }
      : null,
    ...(ast.group !== undefined && { group: ast.group.normalize('NFC') }),
    page: { mode: 'offset', offset: ast.page?.offset ?? 0, limit: ast.page?.limit ?? 25 },
  };
}

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

/** Synchronous SHA-256 of a UTF-8 string, as lowercase hex. */
export function sha256Hex(text: string): string {
  const data = new TextEncoder().encode(text);
  const len = data.length;
  const padded = new Uint8Array(((len + 9 + 63) >> 6) << 6);
  padded.set(data);
  padded[len] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor((len * 8) / 0x100000000));
  view.setUint32(padded.length - 4, (len * 8) >>> 0);
  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15] as number;
      const b = w[i - 2] as number;
      const s0 = rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3);
      const s1 = rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10);
      w[i] = ((w[i - 16] as number) + s0 + (w[i - 7] as number) + s1) | 0;
    }
    let [a, b, c, d, e, f, g, hh] = h as unknown as number[] as [number, number, number, number, number, number, number, number];
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + (K[i] as number) + (w[i] as number)) | 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    const add = [a, b, c, d, e, f, g, hh];
    for (let i = 0; i < 8; i++) h[i] = ((h[i] as number) + (add[i] as number)) | 0;
  }
  return Array.from(h, (x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

export interface QueryHashOptions {
  /** Defaults to true. When false the AST is hashed as given. */
  readonly canonicalize?: boolean;
}

/** Stable SHA-256 hash of the canonical JSON of an AST. */
export function queryHash(ast: WarQueryAst, options: QueryHashOptions = {}): string {
  const subject = options.canonicalize === false ? ast : canonicalize(ast);
  return sha256Hex(canonicalJson(subject));
}

/** True when both ASTs have the same canonical form. */
export function isEquivalent(a: WarQueryAst, b: WarQueryAst): boolean {
  return canonicalJson(canonicalize(a)) === canonicalJson(canonicalize(b));
}
