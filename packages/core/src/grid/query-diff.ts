import type { WarQueryAst } from './query-ast.js';
import { canonicalize, canonicalJson } from './query-canonical.js';

/** Closed set of change sources. */
export const querySources = ['ui', 'url', 'savedView', 'api', 'policy'] as const;
export type QuerySource = (typeof querySources)[number];

/** RFC 6902 subset. */
export type PatchOp =
  | { readonly op: 'add' | 'replace'; readonly path: string; readonly value: unknown }
  | { readonly op: 'remove'; readonly path: string };

const esc = (k: string) => k.replace(/~/g, '~0').replace(/\//g, '~1');
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function walk(a: unknown, b: unknown, path: string, out: PatchOp[]): void {
  if (canonicalJson(a) === canonicalJson(b)) return;
  if (isObj(a) && isObj(b)) {
    for (const k of Object.keys(a)) if (!(k in b)) out.push({ op: 'remove', path: `${path}/${esc(k)}` });
    for (const k of Object.keys(b))
      if (!(k in a)) out.push({ op: 'add', path: `${path}/${esc(k)}`, value: b[k] });
      else walk(a[k], b[k], `${path}/${esc(k)}`, out);
    return;
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
    a.forEach((x, i) => walk(x, b[i], `${path}/${i}`, out));
    return;
  }
  out.push({ op: 'replace', path, value: b });
}

/** Diff between canonical forms. Applying it to `from` yields `to`. */
export function diffQuery(from: WarQueryAst, to: WarQueryAst): PatchOp[] {
  const out: PatchOp[] = [];
  walk(canonicalize(from), canonicalize(to), '', out);
  return out;
}

/** Applies a patch produced by diffQuery. Does not mutate the input. */
export function applyQueryPatch(ast: WarQueryAst, patch: readonly PatchOp[]): WarQueryAst {
  const root = structuredClone(canonicalize(ast)) as unknown as Record<string, unknown>;
  for (const p of patch) {
    const keys = p.path.split('/').slice(1).map((k) => k.replace(/~1/g, '/').replace(/~0/g, '~'));
    const last = keys.pop() as string;
    let node: Record<string, unknown> = root;
    for (const k of keys) node = node[k] as Record<string, unknown>;
    if (p.op === 'remove') delete node[last];
    else node[last] = structuredClone(p.value);
  }
  return root as unknown as WarQueryAst;
}

export interface QueryChange {
  readonly diff: readonly PatchOp[];
  readonly source: QuerySource;
  readonly ast: WarQueryAst;
}

export interface QueryHistory {
  readonly record: (ast: WarQueryAst, source: QuerySource, options?: { readonly coalesce?: boolean }) => QueryChange | null;
  readonly undoQuery: () => WarQueryAst | null;
  readonly redoQuery: () => WarQueryAst | null;
  readonly current: () => WarQueryAst;
  readonly size: () => number;
}

/** In-memory history capped at `queryHistoryLimit`. `policy` changes are never recorded. Nothing leaves the page. */
export function createQueryHistory(initial: WarQueryAst, queryHistoryLimit = 50): QueryHistory {
  let past: WarQueryAst[] = [];
  let future: WarQueryAst[] = [];
  let now = canonicalize(initial);
  let lastCoalesced = false;
  return {
    record(ast, source, options) {
      if (!querySources.includes(source)) throw new RangeError(`unknown query source "${String(source)}"`);
      const next = canonicalize(ast);
      const diff = diffQuery(now, next);
      if (diff.length === 0) return null;
      if (source !== 'policy') {
        if (!(options?.coalesce && lastCoalesced && past.length)) {
          past.push(now);
          if (past.length > queryHistoryLimit) past = past.slice(past.length - queryHistoryLimit);
        }
        future = [];
        lastCoalesced = options?.coalesce === true;
      }
      now = next;
      return { diff, source, ast: next };
    },
    undoQuery() {
      const prev = past.pop();
      if (!prev) return null;
      future.push(now);
      now = prev;
      lastCoalesced = false;
      return now;
    },
    redoQuery() {
      const next = future.pop();
      if (!next) return null;
      past.push(now);
      now = next;
      lastCoalesced = false;
      return now;
    },
    current: () => now,
    size: () => past.length,
  };
}
