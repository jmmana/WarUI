/**
 * Column engine of war-tree-grid (A03): definitions, types, widths, order,
 * pinning, groups, visibility, state and row heights. Pure TypeScript; the
 * element draws what this class computes.
 */
import {
  type TreeTemplateContext,
  treeFormatDate,
  treeFormatNumber,
  type TreeDateFormat,
  type TreeNumberFormat,
} from './tree-intl.js';
import type { TemplateResult } from 'lit';
import type { TreeCellRenderer } from './features/renderers.js';
import { treeRead, treeStr, type TreeNode } from './tree-model.js';
import type { TreeFilterDefinition } from './tree-query.js';
import type {
  TreeAsyncValidator,
  TreeEditorContext,
  TreeValidator,
} from './tree-editing.js';

export type TreeColumnTypeName = string;
export type TreePinSide = 'left' | 'right';
/** Pin sides accept the logical `start` and `end` as well. */
export type TreePinInput = TreePinSide | 'start' | 'end';
const pinSide = (p: unknown): TreePinSide | null =>
  p === true || p === 'left' || p === 'start'
    ? 'left'
    : p === 'right' || p === 'end'
      ? 'right'
      : null;

export interface TreeCellContext extends Partial<TreeTemplateContext> {
  readonly row: unknown;
  readonly value: unknown;
  readonly level: number;
  readonly isExpanded: boolean;
  readonly hasChildren: boolean;
  readonly column: TreeColumnDef;
}
export interface TreeHeaderContext extends Partial<TreeTemplateContext> {
  readonly column: TreeColumnDef;
  readonly sort: unknown;
  readonly filter: unknown;
  readonly groupPath: readonly string[];
}
export interface TreeFooterContext {
  readonly column: TreeColumnDef;
  readonly values: readonly unknown[];
  readonly rows: readonly unknown[];
}

export interface TreeColumnDef {
  readonly id?: string;
  readonly field?: string;
  readonly header?: string;
  readonly type?: TreeColumnTypeName;
  readonly format?: (value: unknown, row: unknown) => string;
  readonly valueFormatter?: (value: unknown, row: unknown) => string;
  readonly numberFormat?: TreeNumberFormat;
  readonly tokens?: Record<string, string>;
  readonly textDirection?: 'auto' | 'ltr' | 'rtl';
  readonly dateFormat?: TreeDateFormat;
  readonly align?: 'start' | 'center' | 'end';
  readonly valueGetter?: (row: unknown) => unknown;
  readonly width?: number;
  readonly flex?: number;
  readonly minWidth?: number;
  readonly maxWidth?: number;
  readonly widthMode?: 'fixed' | 'flex' | 'auto';
  readonly hidden?: boolean;
  readonly hideable?: boolean;
  readonly resizable?: boolean;
  readonly reorderable?: boolean;
  readonly lockPosition?: boolean;
  readonly pinned?: TreePinInput | boolean;
  readonly priority?: number;
  readonly isTreeColumn?: boolean;
  readonly children?: readonly TreeColumnDef[];
  readonly collapsible?: boolean;
  readonly collapsed?: boolean;
  readonly showWhen?: 'open' | 'closed' | 'always';
  readonly marryChildren?: boolean;
  readonly headerTemplate?: (
    context: TreeHeaderContext,
  ) => TemplateResult | string;
  readonly headerTooltip?: string;
  readonly headerClass?: string;
  readonly footerTemplate?: (
    context: TreeFooterContext,
  ) => TemplateResult | string;
  readonly aggregate?:
    | 'sum'
    | 'avg'
    | 'min'
    | 'max'
    | 'count'
    | (string & {})
    | ((rows: readonly unknown[]) => unknown)
    | readonly ('sum' | 'avg' | 'min' | 'max' | 'count')[];
  readonly aggregateScope?: 'leaves' | 'children';
  readonly aggregateWeightField?: string;
  readonly includeParentOwnValue?: boolean;
  readonly countNulls?: boolean;
  readonly aggregateRollup?: boolean;
  readonly aggregateFormatter?: (
    value: unknown,
    context: { column: TreeColumnDef; node: TreeNode; result: unknown },
  ) => TemplateResult | string;
  readonly aggregateCellClass?: string;
  readonly aggregateExplain?: (context: unknown) => string;
  readonly footerAggregate?:
    string | ((rows: readonly unknown[]) => unknown) | readonly string[];
  readonly footerFormatter?: (
    value: unknown,
    context: { column: TreeColumnDef; result: unknown },
  ) => TemplateResult | string;
  readonly cellClassRules?: Record<
    string,
    (context: {
      value: unknown;
      row: unknown;
      node: TreeNode;
      isAggregate: boolean;
      level: number;
      column: TreeColumnDef;
    }) => boolean
  >;
  readonly cellStyle?: (context: {
    value: unknown;
    row: unknown;
    isAggregate: boolean;
    level: number;
  }) => Record<string, string> | undefined;
  readonly cellRuleIndicators?: Record<string, { icon: string; label: string }>;
  readonly rowSpanMergeEqual?: boolean;
  readonly tooltip?: (row: unknown) => string | undefined;
  readonly tooltipField?: string;
  readonly cellTemplate?: (context: TreeCellContext) => TemplateResult | string;
  /** A framework component mounted into each cell (A14-F08). */
  readonly cellRenderer?: TreeCellRenderer;
  readonly cellClass?: string | ((context: TreeCellContext) => string);
  readonly comparator?: (
    a: unknown,
    b: unknown,
    nodeA: TreeNode,
    nodeB: TreeNode,
    context: {
      readonly direction: 'asc' | 'desc';
      readonly column: TreeColumnDef;
      readonly colId: string;
    },
  ) => number;
  readonly sortable?: boolean;
  readonly sortCycle?: string | readonly ('asc' | 'desc' | 'none')[];
  readonly sortNulls?: 'first' | 'last' | 'natural';
  readonly filterable?: boolean;
  readonly filterOperators?: readonly string[];
  readonly filterType?: 'text' | 'number' | 'date' | 'boolean' | 'enum';
  readonly filterValues?: readonly string[];
  readonly filter?: string | TreeFilterDefinition;
  readonly suppressColumnMenu?: boolean;
  readonly menuTabs?: readonly ('filter' | 'set')[];
  readonly wrapText?: boolean;
  readonly colSpan?: number | ((row: unknown) => number);
  readonly currency?: string;
  readonly baseType?: string;
  readonly editable?: boolean;
  readonly editor?: 'text' | 'number' | 'date' | 'select' | 'checkbox';
  readonly editorParams?: {
    min?: number;
    max?: number;
    step?: number;
    options?: readonly unknown[] | ((node: TreeNode) => readonly unknown[]);
    dateFormat?: string;
    valueType?: 'iso' | 'date';
    outOfRange?: 'clamp' | 'reject';
    locale?: string;
    toggleOnClick?: boolean;
  };
  readonly editorSlot?: (context: TreeEditorContext) => TemplateResult;
  readonly valueParser?: (
    raw: unknown,
    context: { node: TreeNode; column: TreeColumnDef; row: unknown },
  ) => unknown;
  readonly validators?: readonly TreeValidator[];
  /** Export and import (A10). */
  readonly exportable?: boolean;
  readonly exportHeader?: string;
  readonly exportFormatter?: (
    value: unknown,
    row: unknown,
    column: TreeColumnDef,
  ) => unknown;
  readonly excelType?: 'string' | 'number' | 'date' | 'boolean';
  readonly excelNumberFormat?: string;
  readonly importParser?: (raw: string, row: Record<string, string>) => unknown;
  /** Returns an error message, or true / undefined when the value is fine. */
  readonly validator?: (
    value: unknown,
    row: Record<string, unknown>,
  ) => string | boolean | undefined;
  readonly asyncValidators?: readonly TreeAsyncValidator[];
}

export interface TreeColumnType extends Partial<TreeColumnDef> {
  readonly extends?: string;
}

const BUILT_IN: Record<string, TreeColumnType> = {
  text: {},
  number: { align: 'end' },
  currency: { align: 'end' },
  date: {},
  boolean: { align: 'center' },
};
const registry = new Map<string, TreeColumnType>(Object.entries(BUILT_IN));

/** Registers a column type. A duplicate name only replaces with `override`. */
export function registerTreeColumnType(
  name: string,
  type: TreeColumnType,
  options: { override?: boolean; warn?: (m: string) => void } = {},
): boolean {
  if (registry.has(name) && !options.override) {
    options.warn?.(
      `column type "${name}" is already registered; pass override: true to replace it.`,
    );
    return false;
  }
  registry.set(name, type);
  return true;
}
export function resetTreeColumnTypes(): void {
  registry.clear();
  for (const [k, v] of Object.entries(BUILT_IN)) registry.set(k, v);
}

export interface TreeDensity {
  readonly rowHeight: number;
  readonly cellPadding: number;
  readonly target: number;
}
const DENSITIES = new Map<string, TreeDensity>([
  ['compact', { rowHeight: 28, cellPadding: 4, target: 24 }],
  ['standard', { rowHeight: 36, cellPadding: 8, target: 32 }],
  ['comfortable', { rowHeight: 48, cellPadding: 12, target: 44 }],
]);
export const treeDensityPresets = (): Record<string, TreeDensity> =>
  Object.fromEntries(DENSITIES);
export function registerTreeDensity(name: string, density: TreeDensity): void {
  DENSITIES.set(name, density);
}
export const treeDensity = (
  name: string | undefined,
): TreeDensity | undefined => (name ? DENSITIES.get(name) : undefined);

/** A leaf column with the layout facts the grid needs. */
export interface TreeLeaf {
  readonly id: string;
  readonly def: TreeColumnDef;
  readonly path: readonly string[];
  readonly field: string;
}
export interface TreeGroupCell {
  readonly id: string;
  readonly def: TreeColumnDef;
  readonly depth: number;
  readonly start: number;
  readonly span: number;
  readonly width: number;
  readonly path: readonly string[];
}

export interface TreeColumnsHost {
  warn(message: string): void;
  emit(name: string, detail: unknown): void;
  changed(): void;
}

export interface TreeColumnState {
  version: number;
  columns: {
    id: string;
    width?: number;
    hidden?: boolean;
    pinned?: TreePinSide | null;
  }[];
  order: string[];
  collapsedGroups: string[];
}

const norm = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export class TreeColumns {
  defs: readonly TreeColumnDef[] = [];
  defaultColumnWidth = 120;
  locale = 'en';
  timeZone?: string;
  calendar?: string;
  warn?: (message: string) => void;
  sizes = new Map<string, number>();
  hiddenUser = new Set<string>();
  autoHidden = new Set<string>();
  pins = new Map<string, TreePinSide | null>();
  collapsed = new Set<string>();
  order: string[] = [];
  maxPinnedWidth = Infinity;
  responsive = false;
  stateVersion = 1;
  onStateMigrate:
    ((state: unknown, from: number) => TreeColumnState) | undefined;
  columnTypes: Record<string, TreeColumnType> = {};
  private stateTimer: ReturnType<typeof setTimeout> | undefined;
  private byId = new Map<string, TreeColumnDef>();
  private parents = new Map<string, TreeColumnDef | undefined>();
  private warned = new Set<string>();

  constructor(private readonly host: TreeColumnsHost) {}

  idOf(def: TreeColumnDef, index = 0): string {
    return def.id ?? def.field ?? `col${index}`;
  }

  /** Reads the definitions and keeps user changes for ids that remain. */
  setDefs(defs: readonly TreeColumnDef[]): void {
    this.defs = defs;
    this.byId.clear();
    this.parents.clear();
    const known: string[] = [];
    const walk = (list: readonly TreeColumnDef[], parent?: TreeColumnDef) =>
      list.forEach((def, i) => {
        const id = this.idOf(def, i);
        this.byId.set(id, def);
        this.parents.set(id, parent);
        known.push(id);
        if (def.children) walk(def.children, def);
        if (def.collapsed !== undefined && !this.collapsedInit.has(id)) {
          this.collapsedInit.add(id);
          if (def.collapsed) this.collapsed.add(id);
        }
        if (def.children && def.collapsible) this.validateGroup(def, id);
      });
    walk(defs);
    this.order = known;
    this.host.changed();
  }
  private collapsedInit = new Set<string>();

  private validateGroup(def: TreeColumnDef, id: string): void {
    const kids = def.children ?? [];
    const open = kids.some((c) => (c.showWhen ?? 'always') !== 'closed');
    const closed = kids.some((c) => (c.showWhen ?? 'always') !== 'open');
    if (!open || !closed)
      this.host.warn(
        `column group "${id}" must keep at least one child visible in each state.`,
      );
  }

  get(id: string): TreeColumnDef | undefined {
    return this.byId.get(id);
  }

  /** The definition with its type defaults merged in; column values win. */
  resolved(def: TreeColumnDef): TreeColumnDef {
    const chain: TreeColumnType[] = [];
    let name = def.type ?? 'text';
    const seen = new Set<string>();
    while (name && !seen.has(name)) {
      seen.add(name);
      const t = this.columnTypes[name] ?? registry.get(name);
      if (!t) {
        if (!this.warned.has(name)) {
          this.warned.add(name);
          this.host.warn(`unknown column type "${name}"; using text.`);
        }
        break;
      }
      chain.unshift(t);
      name = t.extends ?? '';
    }
    const root = [...seen].reverse().find((n) => n in BUILT_IN) ?? 'text';
    return {
      ...Object.assign(
        {},
        ...chain.map((t) => {
          const rest: Record<string, unknown> = { ...t };
          delete rest['extends'];
          return rest;
        }),
        def,
      ),
      baseType: root,
    } as TreeColumnDef;
  }

  // ----------------------------------------------------------------- leaves

  private isHidden(id: string): boolean {
    const def = this.byId.get(id)!;
    if (this.hiddenUser.has(id) || this.autoHidden.has(id)) return true;
    if (def.hidden && !this.shown.has(id)) return true;
    const parent = this.parents.get(id);
    if (parent?.collapsible) {
      const closed = this.collapsed.has(this.idOf(parent));
      const when = def.showWhen ?? 'always';
      if ((closed && when === 'open') || (!closed && when === 'closed'))
        return true;
    }
    return false;
  }
  /** Ids the user showed although the definition hides them. */
  shown = new Set<string>();

  hiddenByGroup(id: string): boolean {
    const def = this.byId.get(id);
    const parent = this.parents.get(id);
    if (!def || !parent?.collapsible) return false;
    const closed = this.collapsed.has(this.idOf(parent));
    const when = def.showWhen ?? 'always';
    return (closed && when === 'open') || (!closed && when === 'closed');
  }

  /** Visible leaf columns in display order: left pins, the middle, right pins. */
  leaves(includeHidden = false): TreeLeaf[] {
    const out: TreeLeaf[] = [];
    const walk = (list: readonly TreeColumnDef[], path: string[]) =>
      list.forEach((def, i) => {
        const id = this.idOf(def, i);
        if (def.children) walk(def.children, [...path, id]);
        else if (includeHidden || !this.isHidden(id))
          out.push({ id, def, path, field: def.field ?? id });
      });
    walk(this.ordered(this.defs), []);
    const side = (l: TreeLeaf) => this.pinOf(l.id);
    return [
      ...out.filter((l) => side(l) === 'left'),
      ...out.filter((l) => !side(l)),
      ...out.filter((l) => side(l) === 'right'),
    ];
  }

  /** Orders each sibling list by `order`. */
  private ordered(list: readonly TreeColumnDef[]): TreeColumnDef[] {
    const at = (def: TreeColumnDef, i: number) => {
      const k = this.order.indexOf(this.idOf(def, i));
      return k < 0 ? 1e6 + i : k;
    };
    const copy = list.map((def, i) => ({ def, i }));
    copy.sort((a, b) => at(a.def, a.i) - at(b.def, b.i));
    return copy.map(({ def }) =>
      def.children ? { ...def, children: this.ordered(def.children) } : def,
    );
  }

  pinOf(id: string): TreePinSide | null {
    if (this.pins.has(id)) return this.pins.get(id) ?? null;
    const p = this.byId.get(id)?.pinned;
    return pinSide(p);
  }

  // ---------------------------------------------------------------- layout

  minOf(def: TreeColumnDef): number {
    return def.minWidth ?? 40;
  }
  maxOf(def: TreeColumnDef): number {
    return def.maxWidth ?? Infinity;
  }
  private clampWidth(def: TreeColumnDef, w: number): number {
    return Math.min(this.maxOf(def), Math.max(this.minOf(def), w));
  }

  /** Widths of the visible leaves for a container width. */
  layout(container: number): { widths: Map<string, number>; scroll: boolean } {
    const leaves = this.leaves();
    const widths = new Map<string, number>();
    const flexible: TreeLeaf[] = [];
    let used = 0;
    for (const leaf of leaves) {
      const def = this.resolved(leaf.def);
      const user = this.sizes.get(leaf.id);
      if (user !== undefined) widths.set(leaf.id, this.clampWidth(def, user));
      else if (
        def.flex &&
        def.widthMode !== 'fixed' &&
        def.width === undefined
      ) {
        flexible.push(leaf);
        continue;
      } else
        widths.set(
          leaf.id,
          this.clampWidth(def, def.width ?? this.defaultColumnWidth),
        );
      used += widths.get(leaf.id)!;
    }
    let remaining = Math.max(0, container - used);
    let open = [...flexible];
    for (;;) {
      const total = open.reduce((a, l) => a + (l.def.flex ?? 1), 0);
      let clamped = false;
      for (const leaf of [...open]) {
        const def = this.resolved(leaf.def);
        const share = (remaining * (leaf.def.flex ?? 1)) / total;
        const w = this.clampWidth(def, share);
        if (w !== share) {
          widths.set(leaf.id, w);
          remaining -= w;
          open = open.filter((l) => l !== leaf);
          clamped = true;
          break;
        }
      }
      if (!clamped) {
        for (const leaf of open) {
          const def = this.resolved(leaf.def);
          widths.set(
            leaf.id,
            this.clampWidth(def, (remaining * (leaf.def.flex ?? 1)) / total),
          );
        }
        break;
      }
      if (!open.length) break;
    }
    const sum = [...widths.values()].reduce((a, b) => a + b, 0);
    return { widths, scroll: sum > container + 0.5 };
  }

  groupCells(widths: Map<string, number>): {
    cells: TreeGroupCell[];
    depth: number;
  } {
    const leaves = this.leaves();
    const cells: TreeGroupCell[] = [];
    let depth = 0;
    const index = new Map(leaves.map((l, i) => [l.id, i]));
    const visit = (
      list: readonly TreeColumnDef[],
      level: number,
      path: string[],
    ) => {
      for (const [i, def] of this.ordered(list).entries()) {
        if (!def.children) continue;
        const id = this.idOf(def, i);
        const under = this.leavesUnder(def).filter((l) => index.has(l));
        if (!under.length) continue;
        const idx = under.map((l) => index.get(l)!);
        const start = Math.min(...idx);
        cells.push({
          id,
          def,
          depth: level,
          start,
          span: Math.max(...idx) - start + 1,
          width: under.reduce((a, l) => a + (widths.get(l) ?? 0), 0),
          path,
        });
        depth = Math.max(depth, level + 1);
        visit(def.children, level + 1, [...path, id]);
      }
    };
    visit(this.defs, 0, []);
    return { cells, depth };
  }

  private leavesUnder(def: TreeColumnDef): string[] {
    const out: string[] = [];
    const walk = (list: readonly TreeColumnDef[]) =>
      list.forEach((d, i) =>
        d.children ? walk(d.children) : out.push(this.idOf(d, i)),
      );
    walk(def.children ?? []);
    return out;
  }

  // ------------------------------------------------------------ values

  valueOf(def: TreeColumnDef, row: unknown): unknown {
    const r = this.resolved(def);
    return r.valueGetter
      ? r.valueGetter(row)
      : treeRead(row, r.field ?? r.id ?? '');
  }

  /** Display text of a value, by column type. */
  text(def: TreeColumnDef, row: unknown): string {
    const r = this.resolved(def);
    const value = this.valueOf(def, row);
    if (r.format) return r.format(value, row);
    if (r.valueFormatter) return r.valueFormatter(value, row);
    if (value === null || value === undefined) return '';
    switch (r.baseType) {
      case 'number':
        return typeof value === 'number'
          ? treeFormatNumber(value, this.locale, r.numberFormat)
          : treeStr(value);
      case 'currency':
        return typeof value === 'number'
          ? treeFormatNumber(value, this.locale, {
              style: 'currency',
              currency: r.currency ?? 'USD',
              ...r.numberFormat,
            })
          : treeStr(value);
      case 'date':
        return treeFormatDate(value, this.locale, r.dateFormat, {
          timeZone: this.timeZone,
          calendar: this.calendar,
          warn: this.warn,
        });
      case 'boolean':
        return value ? 'Yes' : 'No';
      default:
        return typeof value === 'object'
          ? JSON.stringify(value)
          : treeStr(value);
    }
  }

  alignOf(def: TreeColumnDef): 'start' | 'center' | 'end' {
    return this.resolved(def).align ?? 'start';
  }

  aggregateOf(
    def: TreeColumnDef,
    rows: readonly unknown[],
    which = 0,
  ): unknown {
    const a = def.aggregate;
    if (!a) return undefined;
    const spec = Array.isArray(a) ? (a as readonly string[])[which] : a;
    if (!spec) return undefined;
    if (typeof spec === 'function') return spec(rows);
    const nums = rows
      .map((r) => this.valueOf(def, r))
      .filter((v): v is number => typeof v === 'number');
    switch (spec) {
      case 'count':
        return rows.length;
      case 'sum':
        return nums.reduce((x, y) => x + y, 0);
      case 'avg':
        return nums.length
          ? nums.reduce((x, y) => x + y, 0) / nums.length
          : undefined;
      case 'min':
        return nums.length ? Math.min(...nums) : undefined;
      case 'max':
        return nums.length ? Math.max(...nums) : undefined;
      default:
        return undefined;
    }
  }

  // ------------------------------------------------------------- resizing

  setWidth(
    id: string,
    width: number,
    mode: 'shift' | 'expand' = 'expand',
    container = 0,
  ): number {
    const def = this.byId.get(id);
    if (!def) return 0;
    const r = this.resolved(def);
    const old =
      this.layout(container || 1e9).widths.get(id) ?? this.defaultColumnWidth;
    const next = this.clampWidth(r, width);
    this.sizes.set(id, next);
    if (mode === 'shift') {
      const leaves = this.leaves();
      const at = leaves.findIndex((l) => l.id === id);
      const neighbour = leaves[at + 1];
      if (neighbour) {
        const nd = this.resolved(neighbour.def);
        const nOld =
          this.layout(container || 1e9).widths.get(neighbour.id) ??
          this.defaultColumnWidth;
        this.sizes.set(neighbour.id, this.clampWidth(nd, nOld - (next - old)));
      }
    }
    this.stateChanged();
    this.host.changed();
    return next;
  }

  // ------------------------------------------------------- order / pinning

  canMove(id: string): boolean {
    const d = this.byId.get(id);
    return !!d && d.reorderable !== false && !d.lockPosition;
  }

  /** Moves a column or a group to an index among its siblings. */
  move(id: string, to: number): boolean {
    if (!this.canMove(id)) return false;
    const siblings = this.siblingIds(id);
    const from = siblings.indexOf(id);
    if (from < 0) return false;
    const target = Math.max(0, Math.min(siblings.length - 1, to));
    const locked = siblings[target] && !this.canMove(siblings[target]);
    if (locked || target === from) return false;
    const next = siblings.filter((x) => x !== id);
    next.splice(target, 0, id);
    const rest = this.order.filter((x) => !siblings.includes(x));
    this.order = [...rest, ...next];
    this.host.emit('column-reorder', { id, from, to: target });
    this.stateChanged();
    this.host.changed();
    return true;
  }

  siblingIds(id: string): string[] {
    const parent = this.parents.get(id);
    const list = parent?.children ?? this.defs;
    return this.ordered(list).map((d, i) => this.idOf(d, i));
  }

  pin(id: string, input: TreePinInput = 'left'): void {
    const side = pinSide(input) ?? 'left';
    this.pins.set(id, side);
    this.enforcePinLimit(1e9);
    this.host.emit('column-pinned', { id, pinned: side });
    this.stateChanged();
    this.host.changed();
  }
  unpin(id: string): void {
    this.pins.set(id, null);
    this.host.emit('column-pinned', { id, pinned: null });
    this.stateChanged();
    this.host.changed();
  }
  /** Releases the last pin while the pinned columns are wider than allowed. */
  enforcePinLimit(container: number): void {
    const widths = this.layout(container).widths;
    for (;;) {
      const pinned = this.leaves().filter((l) => this.pinOf(l.id));
      const sum = pinned.reduce((a, l) => a + (widths.get(l.id) ?? 0), 0);
      if (sum <= this.maxPinnedWidth || !pinned.length) return;
      const last = [...pinned].sort(
        (a, b) => (a.def.priority ?? 0) - (b.def.priority ?? 0),
      )[0]!;
      this.host.warn(
        `pinned columns exceed maxPinnedWidth; "${last.id}" is released.`,
      );
      this.pins.set(last.id, null);
    }
  }

  // ------------------------------------------------------------ visibility

  isVisible(id: string): boolean {
    return !this.isHidden(id);
  }
  /** Returns false when hiding would remove the last visible column. */
  setVisible(id: string, visible: boolean): boolean {
    const def = this.byId.get(id);
    if (!def) return false;
    const ids = def.children ? this.leavesUnder(def) : [id];
    if (!visible) {
      if (def.hideable === false) return false;
      const left = this.leaves().filter((l) => !ids.includes(l.id));
      if (!left.length) return false;
    }
    for (const x of ids) {
      if (visible) {
        this.hiddenUser.delete(x);
        if (this.byId.get(x)?.hidden) this.shown.add(x);
      } else {
        this.hiddenUser.add(x);
        this.shown.delete(x);
      }
      this.host.emit('column-visibility-change', { id: x, visible });
    }
    this.stateChanged();
    this.host.changed();
    return true;
  }

  groupState(id: string): 'all' | 'some' | 'none' {
    const def = this.byId.get(id);
    if (!def) return 'none';
    const ids = def.children ? this.leavesUnder(def) : [id];
    const on = ids.filter(
      (x) => !this.isHidden(x) || this.hiddenByGroup(x),
    ).length;
    const visible = ids.filter((x) => !this.isHidden(x)).length;
    void on;
    return visible === ids.length ? 'all' : visible === 0 ? 'none' : 'some';
  }

  /** Chooser rows matching the search, ignoring case and diacritics. */
  chooserItems(query = ''): {
    id: string;
    label: string;
    depth: number;
    state: string;
    group: boolean;
    byGroup: boolean;
  }[] {
    const q = norm(query.trim());
    const out: ReturnType<TreeColumns['chooserItems']> = [];
    const walk = (list: readonly TreeColumnDef[], depth: number) =>
      this.ordered(list).forEach((def, i) => {
        const id = this.idOf(def, i);
        const label = def.header ?? def.field ?? id;
        const kids = def.children;
        const hit = !q || norm(label).includes(q);
        const below = kids
          ? this.leavesUnder(def).some((l) =>
              norm(this.byId.get(l)?.header ?? l).includes(q),
            )
          : false;
        if (hit || below)
          out.push({
            id,
            label,
            depth,
            state: this.groupState(id),
            group: !!kids,
            byGroup: this.hiddenByGroup(id),
          });
        if (kids) walk(kids, depth + 1);
      });
    walk(this.defs, 0);
    return out;
  }

  toggleGroup(id: string): boolean {
    const def = this.byId.get(id);
    if (!def?.collapsible) return false;
    const next = !this.collapsed.has(id);
    if (next) this.collapsed.add(id);
    else this.collapsed.delete(id);
    this.host.emit('column-group-toggle', { id, collapsed: next });
    this.stateChanged();
    this.host.changed();
    return next;
  }

  // ------------------------------------------------------------ responsive

  /** Hides columns in ascending priority until the minimum widths fit. */
  applyResponsive(container: number): string[] {
    if (!this.responsive) {
      if (!this.autoHidden.size) return [];
      this.autoHidden.clear();
      return [];
    }
    const before = new Set(this.autoHidden);
    this.autoHidden.clear();
    const all = this.leaves();
    const byPriority = [...all].sort(
      (a, b) => (a.def.priority ?? 0) - (b.def.priority ?? 0),
    );
    const total = () =>
      this.leaves().reduce((a, l) => {
        const d = this.resolved(l.def);
        return a + (this.sizes.get(l.id) ?? d.width ?? this.minOf(d));
      }, 0);
    for (const leaf of byPriority) {
      if (total() <= container || this.leaves().length <= 1) break;
      this.autoHidden.add(leaf.id);
    }
    const changed = [
      ...[...this.autoHidden].filter((id) => !before.has(id)),
      ...[...before].filter((id) => !this.autoHidden.has(id)),
    ];
    if (changed.length)
      this.host.emit('columns-auto-hidden', {
        ids: changed,
        hidden: [...this.autoHidden],
      });
    return changed;
  }

  // ----------------------------------------------------------------- state

  getState(): TreeColumnState {
    const leaves = this.leaves(true);
    return {
      version: this.stateVersion,
      columns: leaves.map((l) => ({
        id: l.id,
        ...(this.sizes.has(l.id) ? { width: this.sizes.get(l.id)! } : {}),
        hidden: this.hiddenUser.has(l.id),
        pinned: this.pinOf(l.id),
      })),
      order: [...this.order],
      collapsedGroups: [...this.collapsed],
    };
  }

  applyState(input: unknown): { ignored: string[] } {
    let state = input as TreeColumnState;
    const from = (state as { version?: number }).version ?? 0;
    if (from !== this.stateVersion && this.onStateMigrate)
      state = this.onStateMigrate(input, from);
    const ignored: string[] = [];
    this.sizes.clear();
    this.hiddenUser.clear();
    this.pins = new Map();
    for (const c of state.columns ?? []) {
      if (!this.byId.has(c.id)) {
        ignored.push(c.id);
        continue;
      }
      if (c.width !== undefined) this.sizes.set(c.id, c.width);
      if (c.hidden) this.hiddenUser.add(c.id);
      if (c.pinned !== undefined) this.pins.set(c.id, c.pinned);
    }
    this.order = [
      ...(state.order ?? []).filter((id) => this.byId.has(id)),
      ...this.order.filter((id) => !(state.order ?? []).includes(id)),
    ];
    this.collapsed = new Set(
      (state.collapsedGroups ?? []).filter((id) => this.byId.has(id)),
    );
    if (ignored.length)
      this.host.warn(`column state has unknown ids: ${ignored.join(', ')}.`);
    this.host.changed();
    return { ignored };
  }

  reset(): void {
    this.sizes.clear();
    this.hiddenUser.clear();
    this.autoHidden.clear();
    this.pins = new Map();
    this.shown.clear();
    this.collapsed = new Set(
      [...this.byId].filter(([, d]) => d.collapsed).map(([id]) => id),
    );
    this.order = [];
    this.setDefs(this.defs);
    this.host.changed();
  }

  /** One `column-state-change` per burst of changes. */
  stateChanged(): void {
    clearTimeout(this.stateTimer);
    this.stateTimer = setTimeout(
      () => this.host.emit('column-state-change', this.getState()),
      60,
    );
  }
  dispose(): void {
    clearTimeout(this.stateTimer);
  }
}

/** Prefix sums of row heights: exact offsets and a binary search by offset. */
export class TreeRowHeights {
  private prefix: number[] = [0];
  constructor(heights: readonly number[] = []) {
    this.reset(heights);
  }
  reset(heights: readonly number[]): void {
    const p = new Array<number>(heights.length + 1);
    p[0] = 0;
    for (let i = 0; i < heights.length; i++) p[i + 1] = p[i]! + heights[i]!;
    this.prefix = p;
  }
  get count(): number {
    return this.prefix.length - 1;
  }
  get total(): number {
    return this.prefix[this.prefix.length - 1]!;
  }
  offset(index: number): number {
    return this.prefix[Math.max(0, Math.min(index, this.count))]!;
  }
  heightOf(index: number): number {
    return this.prefix[index + 1]! - this.prefix[index]!;
  }
  /** The row that contains a vertical offset. */
  indexAt(y: number): number {
    let lo = 0;
    let hi = this.count - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.prefix[mid]! <= y) lo = mid;
      else hi = mid - 1;
    }
    return Math.max(0, lo);
  }
}
