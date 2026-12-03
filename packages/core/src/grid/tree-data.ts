import { isDevelopment } from '../listbox/dev.js';
import { GridConfigError } from './create-grid.js';

export type TreeDataMode = 'nested' | 'parentId';

/** What happens to records that cannot reach a root in parentId mode. */
export type OrphanHandling = 'asRoot' | 'hide' | 'error';

export interface TreeDataIssue {
  readonly code: 'cycle' | 'duplicate-id' | 'orphan';
  readonly id: string;
  readonly message: string;
}

export interface TreeDataOptions<TRow extends object> {
  readonly rowData: readonly TRow[] | null | undefined;
  /** Defaults to true. When false only the root records are listed, flat. */
  readonly treeData?: boolean;
  /** Defaults to 'nested'. */
  readonly treeDataMode?: TreeDataMode;
  /** parentId mode: field holding the record id. Defaults to 'id'. */
  readonly idField?: string;
  /** parentId mode: field holding the parent id. Defaults to 'parentId'. */
  readonly parentIdField?: string;
  /** parentId mode: parent value that marks a root record. Defaults to null (null and undefined). */
  readonly rootParentValue?: string | number | null;
  /** parentId mode: handling of orphans, self-parents and cycles. Defaults to 'asRoot'. */
  readonly orphanHandling?: OrphanHandling;
  /** parentId mode: called with the ids of orphan records after a parse. */
  readonly onOrphanRows?: (ids: readonly string[]) => void;
  /** Property holding the children array. Defaults to 'children'. */
  readonly childrenField?: string;
  /** Must return an id that is unique across all levels. */
  readonly getRowId?: (row: TRow) => string | number;
  /** Start with every parent expanded. Defaults to false. */
  readonly defaultExpanded?: boolean;
  readonly development?: boolean;
  readonly onWarning?: (message: string) => void;
}

export interface TreeDataRow<TRow extends object> {
  readonly id: string;
  readonly data: TRow;
  /** aria-level, starting at 1 for root rows. */
  readonly level: number;
  readonly parentId: string | undefined;
  readonly hasChildren: boolean;
  readonly expanded: boolean;
}

export interface TreeData<TRow extends object> {
  /** Visible rows in display order. */
  getRows(): readonly TreeDataRow<TRow>[];
  getRole(): 'treegrid' | 'grid';
  isExpanded(id: string): boolean;
  expand(id: string): void;
  collapse(id: string): void;
  toggle(id: string): void;
  setChildrenField(field: string): void;
  setTreeData(enabled: boolean): void;
  setRowData(rows: readonly TRow[] | null | undefined): void;
  /** Cycles and duplicate ids found in the last parse. */
  getIssues(): readonly TreeDataIssue[];
  /** Ids of orphan records (parentId mode) found in the last parse. */
  getOrphanIds(): readonly string[];
  onChange(listener: () => void): () => void;
}

interface Node<TRow extends object> {
  readonly id: string;
  readonly data: TRow;
  readonly level: number;
  readonly parent: Node<TRow> | undefined;
  readonly children: Node<TRow>[];
}

/**
 * Flattens nested records into tree rows. The source data is never mutated.
 * Traversal is iterative, so very deep nesting cannot overflow the stack.
 */
export function createTreeData<TRow extends object>(
  options: TreeDataOptions<TRow>,
): TreeData<TRow> {
  const mode: TreeDataMode = options?.treeDataMode ?? 'nested';
  if (mode !== 'nested' && mode !== 'parentId')
    throw new GridConfigError(
      'treeDataMode',
      'expected "nested" or "parentId"',
    );
  if (mode === 'nested' && typeof options?.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  const orphanHandling: OrphanHandling = options.orphanHandling ?? 'asRoot';
  if (
    orphanHandling !== 'asRoot' &&
    orphanHandling !== 'hide' &&
    orphanHandling !== 'error'
  )
    throw new GridConfigError(
      'orphanHandling',
      'expected "asRoot", "hide" or "error"',
    );
  const checkField = (value: unknown) => {
    if (typeof value !== 'string' || !value.trim())
      throw new GridConfigError('childrenField', 'expected a non-empty string');
  };
  let field = options.childrenField ?? 'children';
  checkField(field);
  const development = options.development ?? isDevelopment();
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  let enabled = options.treeData !== false;
  let source: readonly TRow[] = [];
  let roots: Node<TRow>[] = [];
  let all = new Map<string, Node<TRow>>();
  let issues: TreeDataIssue[] = [];
  let orphans: string[] = [];
  const expanded = new Set<string>();
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch (error) {
        console.error(error);
      }
    }
  };

  const buildNested = (first: boolean) => {
    roots = [];
    all = new Map();
    issues = [];
    const stack: {
      data: TRow;
      parent: Node<TRow> | undefined;
      level: number;
    }[] = [];
    for (let i = source.length - 1; i >= 0; i--)
      stack.push({ data: source[i] as TRow, parent: undefined, level: 1 });
    const report = (issue: TreeDataIssue) => {
      issues.push(issue);
      if (development) warn(issue.message);
    };
    for (;;) {
      const entry = stack.pop();
      if (!entry) break;
      const { data, parent, level } = entry;
      if (typeof data !== 'object' || data === null) continue;
      const id = String(options.getRowId?.(data));
      let cyclic = false;
      for (let p = parent; p; p = p.parent)
        if (p.data === data) {
          cyclic = true;
          break;
        }
      if (cyclic) {
        report({
          code: 'cycle',
          id,
          message: `Circular reference at row "${id}" was skipped.`,
        });
        continue;
      }
      if (all.has(id)) {
        report({
          code: 'duplicate-id',
          id,
          message: `Duplicate row id "${id}" was skipped. The first occurrence wins.`,
        });
        continue;
      }
      const node: Node<TRow> = { id, data, level, parent, children: [] };
      all.set(id, node);
      if (parent) parent.children.push(node);
      else roots.push(node);
      const kids = (data as Record<string, unknown>)[field];
      if (Array.isArray(kids)) {
        for (let i = kids.length - 1; i >= 0; i--)
          stack.push({
            data: kids[i] as TRow,
            parent: node,
            level: level + 1,
          });
      }
    }
    if (first && options.defaultExpanded)
      for (const node of all.values())
        if (node.children.length) expanded.add(node.id);
    for (const id of [...expanded]) if (!all.has(id)) expanded.delete(id);
  };
  const buildParent = (first: boolean) => {
    roots = [];
    all = new Map();
    issues = [];
    orphans = [];
    const idField = options.idField ?? 'id';
    const parentField = options.parentIdField ?? 'parentId';
    const rootValue = options.rootParentValue ?? null;
    const text = (v: unknown): string =>
      typeof v === 'string'
        ? v
        : typeof v === 'number' ||
            typeof v === 'bigint' ||
            typeof v === 'boolean'
          ? String(v)
          : (JSON.stringify(v) ?? '');
    const isRoot = (v: unknown) =>
      rootValue === null
        ? v === null || v === undefined
        : v !== null && v !== undefined && text(v) === String(rootValue);
    interface Rec {
      data: TRow;
      id: string;
    }
    const recs: Rec[] = [];
    const seen = new Set<string>();
    const kids = new Map<string, Rec[]>();
    const rootRecs: Rec[] = [];
    for (const data of source) {
      if (typeof data !== 'object' || data === null) continue;
      const raw = (data as Record<string, unknown>)[idField];
      if (raw === null || raw === undefined) continue;
      const id = text(raw);
      if (seen.has(id)) {
        const message = `Duplicate row id "${id}" was skipped. The first occurrence wins.`;
        issues.push({ code: 'duplicate-id', id, message });
        if (development) warn(message);
        continue;
      }
      seen.add(id);
      recs.push({ data, id });
    }
    for (const rec of recs) {
      const parent = (rec.data as Record<string, unknown>)[parentField];
      if (isRoot(parent)) rootRecs.push(rec);
      else if (parent !== null && parent !== undefined) {
        const key = text(parent);
        const list = kids.get(key);
        if (list) list.push(rec);
        else kids.set(key, [rec]);
      }
    }
    const visited = new Set<string>();
    const attach = (start: Rec) => {
      const stack: { rec: Rec; parent: Node<TRow> | undefined }[] = [
        { rec: start, parent: undefined },
      ];
      for (;;) {
        const entry = stack.pop();
        if (!entry) break;
        const { rec, parent } = entry;
        if (visited.has(rec.id)) continue;
        visited.add(rec.id);
        const node: Node<TRow> = {
          id: rec.id,
          data: rec.data,
          level: parent ? parent.level + 1 : 1,
          parent,
          children: [],
        };
        all.set(rec.id, node);
        if (parent) parent.children.push(node);
        else roots.push(node);
        const list = kids.get(rec.id) ?? [];
        for (let i = list.length - 1; i >= 0; i--)
          stack.push({ rec: list[i] as Rec, parent: node });
      }
    };
    const mark = (start: Rec) => {
      const stack = [start];
      for (;;) {
        const rec = stack.pop();
        if (!rec) break;
        if (visited.has(rec.id)) continue;
        visited.add(rec.id);
        for (const child of kids.get(rec.id) ?? []) stack.push(child);
      }
    };
    for (const rec of rootRecs) attach(rec);
    for (const rec of recs) {
      if (visited.has(rec.id)) continue;
      orphans.push(rec.id);
      const message = `Row "${rec.id}" has no reachable parent.`;
      issues.push({ code: 'orphan', id: rec.id, message });
      if (development) warn(message);
      if (orphanHandling === 'asRoot') attach(rec);
      else mark(rec);
    }
    if (first && options.defaultExpanded)
      for (const node of all.values())
        if (node.children.length) expanded.add(node.id);
    for (const id of [...expanded]) if (!all.has(id)) expanded.delete(id);
    if (orphans.length) {
      try {
        options.onOrphanRows?.([...orphans]);
      } catch (error) {
        console.error(error);
      }
    }
  };
  const build = (first: boolean) =>
    mode === 'parentId' ? buildParent(first) : buildNested(first);
  const load = (rows: readonly TRow[] | null | undefined, first: boolean) => {
    if (rows !== null && rows !== undefined && !Array.isArray(rows))
      throw new GridConfigError('rowData', 'expected an array');
    source = rows ?? [];
    build(first);
  };
  load(options.rowData, true);

  const row = (node: Node<TRow>): TreeDataRow<TRow> => {
    const hasChildren = enabled && node.children.length > 0;
    return {
      id: node.id,
      data: node.data,
      level: enabled ? node.level : 1,
      parentId: enabled ? node.parent?.id : undefined,
      hasChildren,
      expanded: hasChildren && expanded.has(node.id),
    };
  };
  const toggleTo = (id: string, open: boolean) => {
    const node = all.get(id);
    if (!node || !node.children.length || expanded.has(id) === open) return;
    if (open) expanded.add(id);
    else expanded.delete(id);
    notify();
  };

  return {
    getRows() {
      const out: TreeDataRow<TRow>[] = [];
      if (!enabled) {
        for (const node of roots) out.push(row(node));
        return out;
      }
      const stack: Node<TRow>[] = [...roots].reverse();
      for (;;) {
        const node = stack.pop();
        if (!node) break;
        out.push(row(node));
        if (expanded.has(node.id))
          for (let i = node.children.length - 1; i >= 0; i--)
            stack.push(node.children[i] as Node<TRow>);
      }
      return out;
    },
    getRole: () => (enabled ? 'treegrid' : 'grid'),
    isExpanded: (id) => enabled && expanded.has(id),
    expand: (id) => toggleTo(id, true),
    collapse: (id) => toggleTo(id, false),
    toggle: (id) => toggleTo(id, !expanded.has(id)),
    setChildrenField(next) {
      checkField(next);
      field = next;
      build(false);
      notify();
    },
    setTreeData(next) {
      enabled = next;
      notify();
    },
    setRowData(rows) {
      load(rows, false);
      notify();
    },
    getIssues: () => issues,
    getOrphanIds: () => orphans,
    onChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
