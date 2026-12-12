/** Field tree: display folders, search and windowing. No DOM. */

export interface PivotTreeField {
  name: string;
  caption: string;
  displayFolder?: string;
}

export interface PivotTreeNode {
  kind: 'folder' | 'field';
  /** Folder path joined with `/` or the field name. */
  id: string;
  label: string;
  field?: PivotTreeField;
  children: PivotTreeNode[];
  lazy?: boolean;
}

/** Lowercase text without diacritics. */
export const foldText = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Builds nested folders from `displayFolder` paths; equal paths merge. */
export function buildFieldTree(
  fields: readonly PivotTreeField[],
  options: { separator?: string; sort?: 'none' | 'asc'; locale?: string } = {},
): PivotTreeNode[] {
  const sep = options.separator ?? '\\';
  const root: PivotTreeNode = {
    kind: 'folder',
    id: '',
    label: '',
    children: [],
  };
  const folders = new Map<string, PivotTreeNode>();
  for (const f of fields) {
    let parent = root;
    const path = (f.displayFolder ?? '').split(sep).filter(Boolean);
    let id = '';
    for (const segment of path) {
      id = id ? `${id}/${segment}` : segment;
      let folder = folders.get(id);
      if (!folder) {
        folder = { kind: 'folder', id, label: segment, children: [] };
        folders.set(id, folder);
        parent.children.push(folder);
      }
      parent = folder;
    }
    parent.children.push({
      kind: 'field',
      id: f.name,
      label: f.caption,
      field: f,
      children: [],
    });
  }
  if (options.sort === 'asc') {
    const c = new Intl.Collator(options.locale, { numeric: true });
    const sort = (n: PivotTreeNode) => {
      n.children.sort((a, b) =>
        a.kind === b.kind
          ? c.compare(a.label, b.label)
          : a.kind === 'folder'
            ? -1
            : 1,
      );
      n.children.forEach(sort);
    };
    sort(root);
  }
  return root.children;
}

export interface SearchOptions {
  mode?: 'contains' | 'startsWith';
  matchDataField?: boolean;
}

/** The tree reduced to matching fields and their folders. */
export function searchFieldTree(
  tree: readonly PivotTreeNode[],
  query: string,
  options: SearchOptions = {},
): { tree: PivotTreeNode[]; count: number; folders: Set<string> } {
  const q = foldText(query.trim());
  const folders = new Set<string>();
  let count = 0;
  if (!q) return { tree: [...tree], count: 0, folders };
  const hit = (n: PivotTreeNode): boolean => {
    const texts = [
      n.label,
      ...(options.matchDataField && n.field ? [n.field.name] : []),
    ].map(foldText);
    return texts.some((t) =>
      options.mode === 'startsWith' ? t.startsWith(q) : t.includes(q),
    );
  };
  const walk = (nodes: readonly PivotTreeNode[]): PivotTreeNode[] => {
    const out: PivotTreeNode[] = [];
    for (const n of nodes) {
      if (n.kind === 'field') {
        if (hit(n)) {
          count += 1;
          out.push(n);
        }
      } else {
        const kids = walk(n.children);
        if (kids.length) {
          folders.add(n.id);
          out.push({ ...n, children: kids });
        }
      }
    }
    return out;
  };
  return { tree: walk(tree), count, folders };
}

export interface FlatRow {
  node: PivotTreeNode;
  depth: number;
  setSize: number;
  posInSet: number;
}

/** The rows visible given the expanded folder ids. */
export function flattenTree(
  tree: readonly PivotTreeNode[],
  expanded: (folderId: string) => boolean,
): FlatRow[] {
  const out: FlatRow[] = [];
  const walk = (nodes: readonly PivotTreeNode[], depth: number) => {
    nodes.forEach((node, i) => {
      out.push({ node, depth, setSize: nodes.length, posInSet: i + 1 });
      if (node.kind === 'folder' && expanded(node.id))
        walk(node.children, depth + 1);
    });
  };
  walk(tree, 0);
  return out;
}

/** Which rows of `count` to draw for a scroll position. */
export function windowRange(
  count: number,
  itemHeight: number,
  scrollTop: number,
  viewport: number,
  overscan = 4,
): { start: number; end: number; before: number; after: number } {
  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const end = Math.min(
    count,
    Math.ceil((scrollTop + viewport) / itemHeight) + overscan,
  );
  return {
    start,
    end,
    before: start * itemHeight,
    after: Math.max(0, (count - end) * itemHeight),
  };
}
