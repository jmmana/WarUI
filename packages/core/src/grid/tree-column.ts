import { GridConfigError } from './create-grid.js';
import type { TreeData, TreeDataRow } from './tree-data.js';

export type TreeIconSet = 'chevron' | 'plus-minus' | 'triangle';

/** Custom icon glyphs. The leaf glyph is optional. */
export interface TreeIcons {
  readonly expanded: string;
  readonly collapsed: string;
  readonly leaf?: string;
}

export interface TreeCellParams<TRow extends object> {
  readonly rowId: string;
  readonly columnId: string;
  readonly level: number;
  readonly expanded: boolean;
  readonly hasChildren: boolean;
  /** Indentation in pixels: (level - 1) * treeIndent. */
  readonly indent: number;
  readonly data: TRow;
  readonly text: string;
}

/** Custom renderer. It receives the cell container. A throw falls back to the default rendering. */
export type TreeCellRenderer<TRow extends object> = (
  params: TreeCellParams<TRow>,
  container: HTMLElement,
) => void;

export interface TreeGuide {
  /** 1-based guide column. Column c sits under the toggle of level c. */
  readonly column: number;
  /** `through` continues to later siblings, `tee` is the connector of a row with later siblings, `elbow` the connector of a last child. */
  readonly kind: 'through' | 'tee' | 'elbow';
}

export interface TreeCellModel {
  readonly rowId: string;
  readonly level: number;
  readonly indent: number;
  readonly expanded: boolean;
  readonly hasChildren: boolean;
  readonly isLastChild: boolean;
  readonly guides: readonly TreeGuide[];
  /** Glyph of the toggle (or leaf icon). Empty for a leaf without a leaf icon. */
  readonly icon: string;
}

export interface TreeColumnOptions<TRow extends object> {
  /** Id of the tree column. Defaults to the first of `columns`. */
  readonly treeColumn?: string;
  /** Column ids in display order. Needed to validate the tree column and to fall back when it is hidden. */
  readonly columns?: readonly string[];
  /** Pixels per level. Defaults to 20. */
  readonly treeIndent?: number;
  /** Defaults to 'chevron'. */
  readonly treeIcons?: TreeIconSet | TreeIcons;
  /** Connector guide lines. Defaults to false. */
  readonly showTreeLines?: boolean;
  /** Reserve the toggle width in leaf rows so text aligns with siblings. Defaults to true. */
  readonly leafIndentPlaceholder?: boolean;
  readonly treeCellRenderer?: TreeCellRenderer<TRow>;
  /** Defaults to 'ltr'. */
  readonly direction?: 'ltr' | 'rtl';
}

export interface TreeColumn {
  getTreeColumn(): string | undefined;
  /** The tree column in effect: the first visible column when the tree column is hidden. */
  getEffectiveTreeColumn(): string | undefined;
  setTreeColumn(columnId: string): void;
  setHiddenColumns(ids: readonly string[]): void;
  getTreeIndent(): number;
  setTreeIndent(indent: number): void;
  getIndent(level: number): number;
  setShowTreeLines(show: boolean): void;
  getShowTreeLines(): boolean;
  setTreeIcons(icons: TreeIconSet | TreeIcons): void;
  setDirection(direction: 'ltr' | 'rtl'): void;
  getDirection(): 'ltr' | 'rtl';
  getCellModel(rowId: string): TreeCellModel | undefined;
  /** Value for aria-expanded of the row, undefined for leaves. */
  getAriaExpanded(rowId: string): 'true' | 'false' | undefined;
  /** Toggles a row, as the keyboard command does. The toggle icon is not a tab stop. */
  toggle(rowId: string): void;
  /** Writes the cell. Non-tree columns get plain text. */
  renderCell(
    element: HTMLElement,
    rowId: string,
    columnId: string,
    text: string,
  ): void;
}

const iconSets: Record<
  TreeIconSet,
  { ltr: [string, string]; rtl: [string, string] }
> = {
  chevron: { ltr: ['\u25BE', '\u25B8'], rtl: ['\u25BE', '\u25C2'] },
  'plus-minus': { ltr: ['\u2212', '+'], rtl: ['\u2212', '+'] },
  triangle: { ltr: ['\u25BC', '\u25B6'], rtl: ['\u25BC', '\u25C0'] },
};

function computeModels<TRow extends object>(
  rows: readonly TreeDataRow<TRow>[],
  indent: number,
  glyph: (row: TreeDataRow<TRow>) => string,
): Map<string, TreeCellModel> {
  const n = rows.length;
  const last: boolean[] = new Array<boolean>(n).fill(true);
  const seen = new Map<number, boolean>();
  for (let i = n - 1; i >= 0; i--) {
    const level = (rows[i] as TreeDataRow<TRow>).level;
    for (const key of [...seen.keys()]) if (key > level) seen.delete(key);
    last[i] = !seen.get(level);
    seen.set(level, true);
  }
  const ancestorLast: boolean[] = [];
  const out = new Map<string, TreeCellModel>();
  rows.forEach((row, i) => {
    const level = row.level;
    ancestorLast[level] = last[i] as boolean;
    const guides: TreeGuide[] = [];
    for (let c = 1; c < level; c++) {
      if (c < level - 1) {
        if (!ancestorLast[c + 1]) guides.push({ column: c, kind: 'through' });
      } else guides.push({ column: c, kind: last[i] ? 'elbow' : 'tee' });
    }
    out.set(row.id, {
      rowId: row.id,
      level,
      indent: (level - 1) * indent,
      expanded: row.expanded,
      hasChildren: row.hasChildren,
      isLastChild: last[i] as boolean,
      guides,
      icon: glyph(row),
    });
  });
  return out;
}

/** Designates one column of a tree as the tree column: indentation, toggle icons and guide lines. */
export function createTreeColumn<TRow extends object>(
  tree: TreeData<TRow>,
  options: TreeColumnOptions<TRow> = {},
): TreeColumn {
  const columns = options.columns ?? [];
  let treeColumn = options.treeColumn ?? columns[0];
  if (
    treeColumn !== undefined &&
    columns.length &&
    !columns.includes(treeColumn)
  )
    throw new GridConfigError('treeColumn', `unknown column "${treeColumn}"`);
  const checkIndent = (v: unknown) => {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0)
      throw new GridConfigError(
        'treeIndent',
        'expected a non-negative finite number',
      );
  };
  let indent = options.treeIndent ?? 20;
  checkIndent(indent);
  const checkIcons = (v: unknown) => {
    if (typeof v === 'string') {
      if (!Object.hasOwn(iconSets, v))
        throw new GridConfigError(
          'treeIcons',
          'expected "chevron", "plus-minus" or "triangle"',
        );
    } else if (
      typeof v !== 'object' ||
      v === null ||
      typeof (v as TreeIcons).expanded !== 'string' ||
      typeof (v as TreeIcons).collapsed !== 'string'
    )
      throw new GridConfigError(
        'treeIcons',
        'expected an icon set name or { expanded, collapsed }',
      );
  };
  let icons: TreeIconSet | TreeIcons = options.treeIcons ?? 'chevron';
  checkIcons(icons);
  let lines = options.showTreeLines === true;
  const placeholder = options.leafIndentPlaceholder !== false;
  const renderer = options.treeCellRenderer;
  if (renderer !== undefined && typeof renderer !== 'function')
    throw new GridConfigError('treeCellRenderer', 'expected a function');
  let direction: 'ltr' | 'rtl' = options.direction ?? 'ltr';
  const checkDirection = (v: string) => {
    if (v !== 'ltr' && v !== 'rtl')
      throw new GridConfigError('direction', 'expected "ltr" or "rtl"');
  };
  checkDirection(direction);
  let hidden = new Set<string>();

  const glyph = (row: TreeDataRow<TRow>): string => {
    if (!row.hasChildren)
      return typeof icons === 'object' ? (icons.leaf ?? '') : '';
    if (typeof icons === 'object')
      return row.expanded ? icons.expanded : icons.collapsed;
    const [open, closed] = iconSets[icons][direction];
    return row.expanded ? open : closed;
  };
  const models = () => computeModels(tree.getRows(), indent, glyph);
  const effective = (): string | undefined => {
    if (treeColumn === undefined) return undefined;
    if (!hidden.has(treeColumn)) return treeColumn;
    return columns.find((c) => !hidden.has(c));
  };

  const api: TreeColumn = {
    getTreeColumn: () => treeColumn,
    getEffectiveTreeColumn: effective,
    setTreeColumn(id) {
      if (columns.length && !columns.includes(id))
        throw new GridConfigError('treeColumn', `unknown column "${id}"`);
      treeColumn = id;
    },
    setHiddenColumns(ids) {
      hidden = new Set(ids);
    },
    getTreeIndent: () => indent,
    setTreeIndent(value) {
      checkIndent(value);
      indent = value;
    },
    getIndent: (level) => Math.max(0, level - 1) * indent,
    setShowTreeLines(show) {
      lines = show;
    },
    getShowTreeLines: () => lines,
    setTreeIcons(value) {
      checkIcons(value);
      icons = value;
    },
    setDirection(value) {
      checkDirection(value);
      direction = value;
    },
    getDirection: () => direction,
    getCellModel: (id) => models().get(id),
    getAriaExpanded(id) {
      const m = models().get(id);
      return m?.hasChildren ? (m.expanded ? 'true' : 'false') : undefined;
    },
    toggle: (id) => tree.toggle(id),
    renderCell(element, rowId, columnId, text) {
      element.dir = direction;
      if (columnId !== effective()) {
        element.textContent = text;
        return;
      }
      const row = tree.getRows().find((r) => r.id === rowId);
      const model = models().get(rowId);
      if (!row || !model) {
        element.textContent = text;
        return;
      }
      element.replaceChildren();
      element.dataset.treeIndent = String(model.indent);
      element.dataset.treeLevel = String(model.level);
      element.style.position = 'relative';
      element.style.paddingInlineStart = `${model.indent}px`;
      if (renderer) {
        try {
          renderer(
            {
              rowId,
              columnId,
              level: model.level,
              expanded: model.expanded,
              hasChildren: model.hasChildren,
              indent: model.indent,
              data: row.data,
              text,
            },
            element,
          );
          return;
        } catch (error) {
          console.error(error);
          element.replaceChildren();
        }
      }
      const doc = element.ownerDocument;
      if (lines) {
        for (const g of model.guides) {
          const line = doc.createElement('span');
          line.setAttribute('aria-hidden', 'true');
          line.dataset.treeLine = g.kind;
          const s = line.style;
          s.position = 'absolute';
          s.insetInlineStart = `${(g.column - 1) * indent + indent / 2}px`;
          s.top = '0';
          s.bottom = g.kind === 'elbow' ? '50%' : '0';
          s.borderInlineStart = '1px solid currentColor';
          s.opacity = '0.4';
          element.append(line);
          if (g.kind !== 'through') {
            const arm = doc.createElement('span');
            arm.setAttribute('aria-hidden', 'true');
            arm.dataset.treeLine = 'arm';
            const a = arm.style;
            a.position = 'absolute';
            a.insetInlineStart = `${(g.column - 1) * indent + indent / 2}px`;
            a.top = '50%';
            a.width = `${indent / 2}px`;
            a.borderTop = '1px solid currentColor';
            a.opacity = '0.4';
            element.append(arm);
          }
        }
      }
      if (model.hasChildren || placeholder || model.icon) {
        const toggle = doc.createElement('span');
        toggle.setAttribute('aria-hidden', 'true');
        toggle.dataset.treeToggle = model.hasChildren ? 'true' : 'leaf';
        toggle.style.display = 'inline-block';
        toggle.style.inlineSize = '1.25em';
        toggle.textContent = model.icon;
        element.append(toggle);
      }
      const label = doc.createElement('span');
      label.textContent = text;
      label.style.overflow = 'hidden';
      label.style.textOverflow = 'ellipsis';
      label.style.whiteSpace = 'nowrap';
      label.style.minInlineSize = '0';
      element.append(label);
    },
  };
  return api;
}
