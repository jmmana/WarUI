import { isDevelopment } from '../listbox/dev.js';
import { GridConfigError } from './create-grid.js';

export type TreeDataMode = 'nested';

export interface TreeDataIssue {
  readonly code: 'cycle' | 'duplicate-id';
  readonly id: string;
  readonly message: string;
}

export interface TreeDataOptions<TRow extends object> {
  readonly rowData: readonly TRow[] | null | undefined;
  /** Defaults to true. When false only the root records are listed, flat. */
  readonly treeData?: boolean;
  /** Defaults to 'nested'. */
  readonly treeDataMode?: TreeDataMode;
  /** Property holding the children array. Defaults to 'children'. */
  readonly childrenField?: string;
  /** Must return an id that is unique across all levels. */
  readonly getRowId: (row: TRow) => string | number;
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
  if (typeof options?.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  if (options.treeDataMode !== undefined && options.treeDataMode !== 'nested')
    throw new GridConfigError('treeDataMode', 'expected "nested"');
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

  const build = (first: boolean) => {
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
      const id = String(options.getRowId(data));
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
    onChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
