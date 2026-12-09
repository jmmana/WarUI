import { canonicalize, canonicalJson, sha256Hex } from './query-canonical.js';
import type { WarQueryAst } from './query-ast.js';
import { validateQuery, type ValidationIssue } from './query-validation.js';

export interface SavedView {
  readonly name: string;
  readonly v: 1;
  readonly astVersion: number;
  readonly schemaFingerprint: string;
  readonly columnLayout?: readonly string[];
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly ast: WarQueryAst;
}

/** Fingerprint of the sorted field ids (and types). Changes when a field is added, removed or renamed. */
export function schemaFingerprint(fields: readonly { id: string; type?: string }[]): string {
  return sha256Hex(canonicalJson([...fields].map((f) => [f.id, f.type ?? ''] ).sort())).slice(0, 16);
}

export function toSavedView(
  name: string,
  ast: WarQueryAst,
  fingerprint: string,
  options: { columnLayout?: readonly string[]; now?: Date } = {},
): SavedView {
  const stamp = (options.now ?? new Date()).toISOString();
  return {
    name,
    v: 1,
    astVersion: 1,
    schemaFingerprint: fingerprint,
    ...(options.columnLayout && { columnLayout: options.columnLayout }),
    createdAt: stamp,
    updatedAt: stamp,
    ast: canonicalize(ast),
  };
}

export type FromSavedView =
  | { readonly ok: true; readonly ast: WarQueryAst; readonly stale: boolean; readonly missingFields: readonly { path: string; field: string }[] }
  | { readonly ok: false; readonly issues: readonly ValidationIssue[] };

/** Validates an imported envelope. Missing fields are reported per node; the view is never silently altered. */
export function fromSavedView(input: unknown, currentFingerprint: string, fieldIds: readonly string[]): FromSavedView {
  let value = input;
  if (typeof input === 'string') {
    try {
      value = JSON.parse(input);
    } catch {
      return { ok: false, issues: [{ code: 'JSON_PARSE', path: '', message: 'saved view is not valid JSON' }] };
    }
  }
  const bad = (path: string, message: string): FromSavedView => ({ ok: false, issues: [{ code: 'TYPE_INVALID', path, message }] });
  if (typeof value !== 'object' || value === null) return bad('', 'expected an object');
  const v = value as Record<string, unknown>;
  if (typeof v.name !== 'string' || !v.name) return bad('/name', 'expected a non-empty string');
  if (typeof v.schemaFingerprint !== 'string') return bad('/schemaFingerprint', 'expected a string');
  if (typeof v.astVersion !== 'number') return bad('/astVersion', 'expected a number');
  const checked = validateQuery(v.ast);
  if (!checked.ok) return { ok: false, issues: checked.issues.map((i) => ({ ...i, path: `/ast${i.path}` })) };
  const ast = canonicalize(v.ast as WarQueryAst);
  const missingFields: { path: string; field: string }[] = [];
  ast.sort.forEach((s, i) => {
    if (!fieldIds.includes(s.columnId)) missingFields.push({ path: `/ast/sort/${i}/columnId`, field: s.columnId });
  });
  if (ast.filter && !fieldIds.includes(ast.filter.columnId)) missingFields.push({ path: '/ast/filter/columnId', field: ast.filter.columnId });
  if (ast.group !== undefined && !fieldIds.includes(ast.group)) missingFields.push({ path: '/ast/group', field: ast.group });
  return { ok: true, ast, stale: v.schemaFingerprint !== currentFingerprint, missingFields };
}

/** Pluggable storage. The default keeps views in memory only and sends nothing anywhere. */
export interface ViewStorageAdapter {
  list(): Promise<readonly SavedView[]> | readonly SavedView[];
  save(view: SavedView): Promise<void> | void;
  remove(name: string): Promise<void> | void;
}

export function createMemoryViewStorage(seed: readonly SavedView[] = []): ViewStorageAdapter {
  const map = new Map(seed.map((s) => [s.name, s]));
  return {
    list: () => [...map.values()],
    save(view) {
      map.set(view.name, view);
    },
    remove(name) {
      map.delete(name);
    },
  };
}
