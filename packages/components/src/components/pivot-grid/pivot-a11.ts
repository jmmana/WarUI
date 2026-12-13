/**
 * WarPivotGrid accessibility (A11): pure helpers for roles, hierarchy
 * attributes, header associations, roving focus, announcements, cell names,
 * sorting, contrast and shortcuts. The element applies them after render.
 */

export type WarPivotGridAriaRole = 'auto' | 'grid' | 'treegrid';
export type WarPivotGridCellVerbosity = 'minimal' | 'standard' | 'detailed';
export type WarPivotGridSortCycle = 'asc-desc' | 'asc-desc-none';
export type WarPivotGridPoliteness = 'polite' | 'assertive';

export interface WarPivotGridCellAriaContext {
  value: unknown;
  formatted: string;
  measure: string;
  aggregate: string;
  showAs?: string;
  rowPath: readonly string[];
  columnPath: readonly string[];
  empty: boolean;
  error?: string;
}

export interface WarPivotGridA11yExtended {
  ariaRole?: WarPivotGridAriaRole;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  restoreFocusOnReturn?: boolean;
  navigableHeaders?: boolean;
  pageSizeMode?: 'viewport' | 'fixed';
  pageSize?: number;
  keyboardShortcuts?: Record<string, string>;
  enableCharacterShortcuts?: boolean;
  expandOnKeys?: 'apg' | 'enter-only';
  focusRingMode?: 'keyboard' | 'always';
  cellAriaVerbosity?: WarPivotGridCellVerbosity;
  cellAriaLabel?: (ctx: WarPivotGridCellAriaContext) => string;
  emptyCellText?: string;
  errorCellText?: string;
  announcements?: boolean;
  announceDebounceMs?: number;
  progressThresholdMs?: number;
  announcementTemplates?: Partial<Record<string, string>>;
  sortCycle?: WarPivotGridSortCycle;
  sortTriggerKey?: 'Enter' | 'Ctrl+Enter';
  allowMemberReorder?: boolean;
  reorderModifier?: 'Alt' | 'Ctrl+Shift';
  a11yStrings?: Partial<Record<string, string>>;
  direction?: 'ltr' | 'rtl' | 'auto';
  forcedColorsAdjust?: 'auto' | 'preserve-data-colors';
  minTargetSize?: number;
  animations?: 'auto' | 'on' | 'off';
  shortcutHelp?: boolean;
  density?: 'compact' | 'standard' | 'comfortable';
  headerWrap?: 'wrap' | 'truncate';
  drillThroughMode?: 'dialog' | 'panel';
}

/* ----------------------------- F01 role ----------------------------- */

/** `auto` is a treegrid when two or more row fields give a hierarchy. */
export function resolveGridRole(
  option: WarPivotGridAriaRole | undefined,
  rowFieldCount: number,
): 'grid' | 'treegrid' {
  if (option === 'grid' || option === 'treegrid') return option;
  return rowFieldCount >= 2 ? 'treegrid' : 'grid';
}

export interface WarPivotGridCountInput {
  headerRows: number;
  bodyRows: number;
  headerColumns: number;
  dataColumns: number;
  /** Total unknown while a lazy source is loading. */
  unknownRows?: boolean;
}

export function ariaCounts(i: WarPivotGridCountInput): {
  rowcount: number;
  colcount: number;
} {
  return {
    rowcount: i.unknownRows ? -1 : i.headerRows + i.bodyRows,
    colcount: i.headerColumns + i.dataColumns,
  };
}

/** Context menu entries and the API method that does the same. */
export const CONTEXT_ACTIONS: readonly { id: string; label: string; method: string }[] = [
  { id: 'expand', label: 'Expand', method: 'expandMember' },
  { id: 'collapse', label: 'Collapse', method: 'collapseMember' },
  { id: 'expandAll', label: 'Expand all', method: 'expandAll' },
  { id: 'collapseAll', label: 'Collapse all', method: 'collapseAll' },
  { id: 'filter', label: 'Filter', method: 'openFilter' },
  { id: 'drill', label: 'Drill through', method: 'drillThrough' },
];

/** Whether a name is present; the element warns once when it is not. */
export function hasAccessibleName(o: {
  ariaLabel?: string;
  ariaLabelledBy?: string;
  label?: string;
}): boolean {
  return !!(o.ariaLabelledBy || o.ariaLabel?.trim() || o.label?.trim());
}

export interface WarPivotGridAriaSnapshot {
  role: string;
  label: string | null;
  labelledBy: string | null;
  describedBy: string | null;
  rowcount: number | null;
  colcount: number | null;
  busy: boolean;
  renderedRows: number;
  firstRowIndex: number | null;
  lastRowIndex: number | null;
}

/** Valid owned-element check: rows may own only cell-like roles. */
export function invalidRowChildren(table: Element): Element[] {
  const ok = new Set(['gridcell', 'rowheader', 'columnheader', 'cell']);
  const bad: Element[] = [];
  for (const tr of table.querySelectorAll('tr[role="row"]')) {
    for (const c of Array.from(tr.children)) {
      const role = c.getAttribute('role');
      if (!role || !ok.has(role)) {
        if (c.getAttribute('aria-hidden') === 'true') continue;
        bad.push(c);
      }
    }
  }
  return bad;
}

/* --------------------------- F03 hierarchy -------------------------- */

export interface WarPivotGridAriaNode {
  path: readonly string[];
  children: readonly WarPivotGridAriaNode[];
}

export interface WarPivotGridAriaRowInput {
  kind: 'leaf' | 'subtotal' | 'grand';
  node: WarPivotGridAriaNode;
  expanded: boolean;
  /** The row is waiting for lazily loaded children. */
  loading?: boolean;
}

export interface WarPivotGridRowAria {
  level: number;
  setsize: number;
  posinset: number;
  expanded?: boolean;
  busy?: boolean;
}

const pk = (p: readonly string[]): string => p.join('\u0001');

/**
 * Counts only sibling member rows. A subtotal row is the last sibling at the
 * child level of its group (named Total); the grand total is level 1 and is
 * counted in the top-level set. Values come from the logical tree so they stay
 * right for rows rendered after virtual scrolling.
 */
export function hierarchyAria(
  root: WarPivotGridAriaNode,
  rows: readonly WarPivotGridAriaRowInput[],
  subtotals: boolean,
  grandTotal: boolean,
): WarPivotGridRowAria[] {
  const parents = new Map<
    string,
    { children: readonly WarPivotGridAriaNode[]; idx: number }
  >();
  const walk = (n: WarPivotGridAriaNode): void => {
    n.children.forEach((c, i) => {
      parents.set(pk(c.path), { children: n.children, idx: i });
      walk(c);
    });
  };
  walk(root);
  return rows.map((r) => {
    if (r.kind === 'grand') {
      const top = root.children.length;
      return { level: 1, setsize: top + 1, posinset: top + 1 };
    }
    if (r.kind === 'subtotal') {
      const n = r.node.children.length;
      return {
        level: r.node.path.length + 1,
        setsize: n + 1,
        posinset: n + 1,
      };
    }
    const info = parents.get(pk(r.node.path));
    const sibs = info?.children.length ?? 1;
    const isTop = r.node.path.length === 1;
    const extra = isTop && grandTotal ? 1 : 0;
    const parentSub = subtotals && !isTop ? 1 : 0;
    const out: WarPivotGridRowAria = {
      level: Math.max(1, r.node.path.length),
      setsize: sibs + extra + parentSub,
      posinset: (info?.idx ?? 0) + 1,
    };
    if (r.node.children.length > 0) {
      out.expanded = r.expanded && !r.loading;
    }
    if (r.loading) out.busy = true;
    return out;
  });
}

/* ------------------------ F02 header association -------------------- */

export interface WarPivotGridCellHeaders {
  rowHeaders: string[];
  columnHeaders: string[];
}

export function headerId(
  scope: string,
  axis: 'r' | 'c',
  path: readonly string[],
  level: number,
): string {
  return `${scope}-${axis}${level}-${pk(path.slice(0, level + 1)).replace(/\W+/g, '_')}`;
}

/** Accessible name of a header: totals say Total; truncated text keeps full text. */
export function headerAccessibleName(
  label: string,
  total: 'subtotal' | 'grand' | undefined,
  strings: (key: string, p?: Record<string, string | number>) => string,
): string {
  if (!total) return label;
  return total === 'grand'
    ? strings('grandTotal')
    : strings('subtotalOf', { name: label });
}

/** Corner cell description: the row field names. */
export function cornerName(
  rowFields: readonly string[],
  strings: (key: string) => string,
): string {
  return rowFields.length
    ? `${strings('rows')}: ${rowFields.join(', ')}`
    : strings('rows');
}

/* ----------------------------- F04/F05 nav -------------------------- */

export interface WarPivotGridNavDims {
  rows: number;
  cols: number;
  /** First data row / column (the rows and columns before them are headers). */
  firstBodyRow: number;
  firstDataCol: number;
  navigableHeaders: boolean;
  pageRows: number;
  rtl?: boolean;
}

export interface WarPivotGridNavPos {
  row: number;
  col: number;
}

const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));

export function navigate(
  key: string,
  pos: WarPivotGridNavPos,
  d: WarPivotGridNavDims,
  mods: { ctrl?: boolean; meta?: boolean } = {},
): WarPivotGridNavPos | undefined {
  const minRow = d.navigableHeaders ? 0 : d.firstBodyRow;
  const minCol = d.navigableHeaders ? 0 : d.firstDataCol;
  const lastRow = d.rows - 1;
  const lastCol = d.cols - 1;
  const big = !!(mods.ctrl || mods.meta);
  const step = d.rtl ? -1 : 1;
  const mk = (row: number, col: number): WarPivotGridNavPos => ({
    row: clamp(row, minRow, lastRow),
    col: clamp(col, minCol, lastCol),
  });
  switch (key) {
    case 'ArrowUp':
      return big ? mk(minRow, pos.col) : mk(pos.row - 1, pos.col);
    case 'ArrowDown':
      return big ? mk(lastRow, pos.col) : mk(pos.row + 1, pos.col);
    case 'ArrowLeft':
      return mk(pos.row, pos.col - step);
    case 'ArrowRight':
      return mk(pos.row, pos.col + step);
    case 'Home':
      return big ? mk(minRow, minCol) : mk(pos.row, minCol);
    case 'End':
      return big ? mk(lastRow, lastCol) : mk(pos.row, lastCol);
    case 'PageDown':
      return mk(pos.row + Math.max(1, d.pageRows), pos.col);
    case 'PageUp':
      return mk(pos.row - Math.max(1, d.pageRows), pos.col);
    default:
      return undefined;
  }
}

export function pageRowCount(
  mode: 'viewport' | 'fixed' | undefined,
  pageSize: number | undefined,
  visibleRows: number,
): number {
  if (mode === 'fixed') return Math.max(1, Math.floor(pageSize ?? 10));
  return Math.max(1, Math.floor(visibleRows));
}

/**
 * Moving across a spanning header: the column the user came from is kept so
 * moving back out returns there.
 */
export class WarPivotGridFocusMemory {
  private col = 0;
  last: WarPivotGridNavPos | undefined;
  remember(pos: WarPivotGridNavPos, vertical: boolean): void {
    this.last = pos;
    if (!vertical) this.col = pos.col;
  }
  /** Column to use when moving vertically into a row. */
  columnFor(pos: WarPivotGridNavPos): number {
    return Math.max(this.col, pos.col);
  }
  setColumn(c: number): void {
    this.col = c;
  }
  get homeColumn(): number {
    return this.col;
  }
}

/** True when the cell box lies fully inside the visible area below sticky edges. */
export function fullyVisible(
  cell: { top: number; bottom: number; left: number; right: number },
  view: { top: number; bottom: number; left: number; right: number },
  sticky: { top: number; left: number } = { top: 0, left: 0 },
): boolean {
  return (
    cell.top >= view.top + sticky.top &&
    cell.bottom <= view.bottom &&
    cell.left >= view.left + sticky.left &&
    cell.right <= view.right
  );
}

/** Scroll delta needed to reveal a cell below sticky headers. */
export function scrollDelta(
  cell: { top: number; bottom: number; left: number; right: number },
  view: { top: number; bottom: number; left: number; right: number },
  sticky: { top: number; left: number } = { top: 0, left: 0 },
): { dx: number; dy: number } {
  let dy = 0;
  let dx = 0;
  if (cell.top < view.top + sticky.top) dy = cell.top - (view.top + sticky.top);
  else if (cell.bottom > view.bottom) dy = cell.bottom - view.bottom;
  if (cell.left < view.left + sticky.left)
    dx = cell.left - (view.left + sticky.left);
  else if (cell.right > view.right) dx = cell.right - view.right;
  return { dx, dy };
}

/* ------------------------------ F06 expand -------------------------- */

export type WarPivotGridExpandAction =
  | { type: 'expand' }
  | { type: 'collapse' }
  | { type: 'toggle' }
  | { type: 'focusParent' }
  | { type: 'focusFirstChild' }
  | { type: 'expandSiblings' }
  | undefined;

export function expandKeyAction(
  key: string,
  state: { expandable: boolean; expanded: boolean; hasParent: boolean },
  mode: 'apg' | 'enter-only' = 'apg',
  rtl = false,
): WarPivotGridExpandAction {
  if (key === 'Enter') return state.expandable ? { type: 'toggle' } : undefined;
  if (mode === 'enter-only') return undefined;
  if (key === '*') return { type: 'expandSiblings' };
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  if (key === forward) {
    if (state.expandable && !state.expanded) return { type: 'expand' };
    if (state.expandable && state.expanded) return { type: 'focusFirstChild' };
    return undefined;
  }
  if (key === back) {
    if (state.expandable && state.expanded) return { type: 'collapse' };
    if (state.hasParent) return { type: 'focusParent' };
  }
  return undefined;
}

/* --------------------------- F11 announcer -------------------------- */

export interface WarPivotGridAnnouncement {
  message: string;
  politeness: WarPivotGridPoliteness;
}

/**
 * One debounced announcer: several requests within the window produce one
 * message that reflects the last state. `beforeAnnounce` may change or cancel.
 */
export class WarPivotGridAnnouncer {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private progress: ReturnType<typeof setTimeout> | undefined;
  private pending: WarPivotGridAnnouncement | undefined;
  private progressSent = false;
  readonly log: WarPivotGridAnnouncement[] = [];
  enabled = true;
  debounceMs = 150;
  progressMs = 2000;
  before:
    | ((a: WarPivotGridAnnouncement) => WarPivotGridAnnouncement | false | void)
    | undefined;
  constructor(private readonly write: (a: WarPivotGridAnnouncement) => void) {}

  announce(
    message: string,
    politeness: WarPivotGridPoliteness = 'polite',
    immediate = false,
  ): void {
    if (!this.enabled || !message) return;
    if (politeness === 'assertive' || immediate) {
      clearTimeout(this.timer);
      this.pending = undefined;
      this.flushOne({ message, politeness });
      return;
    }
    this.pending = { message, politeness };
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const p = this.pending;
      this.pending = undefined;
      if (p) this.flushOne(p);
    }, this.debounceMs);
  }

  private flushOne(a: WarPivotGridAnnouncement): void {
    let out: WarPivotGridAnnouncement = a;
    if (this.before) {
      const r = this.before({ ...a });
      if (r === false) return;
      if (r) out = r;
    }
    if (!out.message) return;
    this.log.push(out);
    this.write(out);
  }

  /** A calculation started: at most one still-working message after the threshold. */
  startWork(message: string): void {
    this.progressSent = false;
    clearTimeout(this.progress);
    this.progress = setTimeout(() => {
      if (!this.progressSent) {
        this.progressSent = true;
        this.announce(message, 'polite', true);
      }
    }, this.progressMs);
  }

  endWork(): void {
    clearTimeout(this.progress);
    this.progress = undefined;
  }

  dispose(): void {
    clearTimeout(this.timer);
    clearTimeout(this.progress);
  }
}

/* ----------------------------- F20 strings -------------------------- */

export type WarPivotGridA11yBundle = Record<string, string>;

export const A11Y_EN: WarPivotGridA11yBundle = {
  grandTotal: 'Grand total',
  subtotalOf: 'Total {name}',
  total: 'Total',
  rows: 'Rows',
  noValue: 'No value',
  error: 'Error',
  filtered: 'Filtered',
  sortHint: 'Press Enter to sort',
  sortedAsc: 'Sorted ascending',
  sortedDesc: 'Sorted descending',
  sortedNone: 'Sort removed',
  expanded: 'Expanded',
  collapsed: 'Collapsed',
  recalculated:
    'Pivot updated: {rows, plural, one {# row} other {# rows}}, {cols, plural, one {# column} other {# columns}}',
  stillWorking: 'Still calculating',
  calcError: 'Calculation failed: {error}',
  pickedUp:
    'Picked up {name}. Use arrow keys to choose an area, Space to drop, Escape to cancel.',
  moved: '{name} moved to {area}, position {pos} of {size}',
  cancelled: 'Move cancelled',
  reordered: '{name} moved, {pos} of {size}',
  filterApplied:
    'Filter on {field}: {members, plural, one {# member} other {# members}}, {rows, plural, one {# row} other {# rows}}',
  filterCleared: 'Filter on {field} cleared',
  filterMatches: '{count, plural, one {# match} other {# matches}}',
  measureLabel: '{measure}, {aggregate}',
  unitSpelled: '{value} {unit}',
  drillTruncated: 'Showing {shown} of {total} records',
  drillTitle:
    'Details: {context} — {count, plural, one {# record} other {# records}}',
  moveFirst: 'Move first',
  moveLeft: 'Move left',
  moveRight: 'Move right',
  moveLast: 'Move last',
  contextMenu: 'Context menu',
  shortcutHelp: 'Keyboard shortcuts',
  conflict: 'Shortcut {key} is already used by {action}',
  negative: 'negative',
};

const A11Y_BUNDLES = new Map<string, WarPivotGridA11yBundle>([['en', A11Y_EN]]);

export function registerA11yLocale(
  code: string,
  bundle: Partial<WarPivotGridA11yBundle>,
): void {
  A11Y_BUNDLES.set(code.toLowerCase(), {
    ...A11Y_EN,
    ...bundle,
  } as WarPivotGridA11yBundle);
}

export function a11yBundleFor(
  locale: string | undefined,
  overrides?: Partial<WarPivotGridA11yBundle>,
): WarPivotGridA11yBundle {
  const code = (locale ?? 'en').toLowerCase();
  const base =
    A11Y_BUNDLES.get(code) ??
    A11Y_BUNDLES.get(code.split('-')[0] as string) ??
    A11Y_EN;
  return { ...base, ...(overrides as WarPivotGridA11yBundle | undefined) };
}

/** Keys that are used in templates but missing in a bundle. */
export function missingA11yKeys(
  bundle: Partial<WarPivotGridA11yBundle>,
): string[] {
  return Object.keys(A11Y_EN).filter((k) => !(k in bundle));
}

/**
 * Minimal ICU-style formatter: `{name}` and `{n, plural, one {..} other {..}}`
 * with `#` for the number, using the plural categories of `locale`.
 */
export function formatA11y(
  template: string,
  params: Record<string, string | number> = {},
  locale = 'en',
): string {
  const rules = new Intl.PluralRules(locale);
  let out = '';
  let i = 0;
  while (i < template.length) {
    const ch = template[i] as string;
    if (ch !== '{') {
      out += ch;
      i += 1;
      continue;
    }
    let depth = 1;
    let j = i + 1;
    while (j < template.length && depth > 0) {
      if (template[j] === '{') depth += 1;
      else if (template[j] === '}') depth -= 1;
      j += 1;
    }
    const inner = template.slice(i + 1, j - 1);
    const m = /^(\w+)\s*,\s*plural\s*,\s*([\s\S]*)$/.exec(inner);
    if (!m) {
      out += String(params[inner.trim()] ?? `{${inner}}`);
    } else {
      const n = Number(params[m[1] as string] ?? 0);
      const forms = new Map<string, string>();
      const re = /(\w+|=\d+)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g;
      let f: RegExpExecArray | null;
      while ((f = re.exec(m[2] as string)))
        forms.set(f[1] as string, f[2] as string);
      const form =
        forms.get(`=${n}`) ??
        forms.get(rules.select(n)) ??
        forms.get('other') ??
        '';
      out += formatA11y(
        form.replace(/#/g, new Intl.NumberFormat(locale).format(n)),
        params,
        locale,
      );
    }
    i = j;
  }
  return out;
}

export function a11yText(
  bundle: WarPivotGridA11yBundle,
  key: string,
  params?: Record<string, string | number>,
  locale?: string,
): string {
  return formatA11y(bundle[key] ?? key, params, locale);
}

/** Right-to-left scripts, used when direction is `auto`. */
export function isRtlLocale(locale: string | undefined): boolean {
  const l = (locale ?? '').toLowerCase().split('-')[0] as string;
  return ['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'yi', 'dv', 'ug'].includes(l);
}

/* --------------------------- F08/F15 cell names --------------------- */

export function cellAccessibleName(
  ctx: WarPivotGridCellAriaContext,
  o: Pick<
    WarPivotGridA11yExtended,
    'cellAriaVerbosity' | 'cellAriaLabel' | 'emptyCellText' | 'errorCellText'
  >,
  bundle: WarPivotGridA11yBundle,
  abbreviatedUnit?: string,
): { name: string; description?: string } {
  if (o.cellAriaLabel) return { name: o.cellAriaLabel(ctx) };
  if (ctx.error) {
    return {
      name: o.errorCellText ?? bundle.error ?? 'Error',
      description: ctx.error,
    };
  }
  if (ctx.empty)
    return { name: o.emptyCellText ?? bundle.noValue ?? 'No value' };
  const v = o.cellAriaVerbosity ?? 'standard';
  let name = ctx.formatted;
  if (v !== 'minimal' && abbreviatedUnit) {
    name = a11yText(bundle, 'unitSpelled', {
      value: name,
      unit: abbreviatedUnit,
    });
  }
  if (v === 'detailed') {
    name = `${name}, ${a11yText(bundle, 'measureLabel', { measure: ctx.measure, aggregate: ctx.aggregate })}`;
    if (ctx.showAs) name += `, ${ctx.showAs}`;
  }
  return { name };
}

/** A sign or parentheses so negatives never rely on colour alone. */
export function negativeCue(
  value: number,
  formatted: string,
  style: 'minus' | 'parentheses' = 'minus',
): string {
  if (!(value < 0)) return formatted;
  if (/^[-−(]/.test(formatted.trim())) return formatted;
  return style === 'parentheses' ? `(${formatted})` : `−${formatted}`;
}

/* ------------------------------- F13 sort --------------------------- */

export type WarPivotGridSortState = 'ascending' | 'descending' | 'none';

export function nextSortState(
  cycle: WarPivotGridSortCycle | undefined,
  current: WarPivotGridSortState,
): WarPivotGridSortState {
  if (current === 'none') return 'ascending';
  if (current === 'ascending') return 'descending';
  return cycle === 'asc-desc-none' ? 'none' : 'ascending';
}

/** Exactly one column header carries aria-sort; others have none. */
export function sortAriaFor(
  active: { key: string; direction: 'asc' | 'desc' } | undefined,
  key: string,
): 'ascending' | 'descending' | undefined {
  if (!active || active.key !== key) return undefined;
  return active.direction === 'asc' ? 'ascending' : 'descending';
}

/* ----------------------------- F15 contrast ------------------------- */

export function parseColor(c: string): [number, number, number] | undefined {
  const s = c.trim().toLowerCase();
  let m = /^#([0-9a-f]{3})$/.exec(s);
  if (m) {
    const h = m[1] as string;
    return [0, 1, 2].map((i) => parseInt((h[i] as string).repeat(2), 16)) as [
      number,
      number,
      number,
    ];
  }
  m = /^#([0-9a-f]{6})/.exec(s);
  if (m) {
    const h = m[1] as string;
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const r = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(s);
  if (r) return [Number(r[1]), Number(r[2]), Number(r[3])];
  return undefined;
}

export function luminance([r, g, b]: [number, number, number]): number {
  const f = (v: number): number => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function contrastRatio(a: string, b: string): number | undefined {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (!ca || !cb) return undefined;
  const la = luminance(ca);
  const lb = luminance(cb);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export interface WarPivotGridContrastPair {
  id: string;
  foreground: string;
  background: string;
  /** Large text or UI component boundary uses 3:1. */
  threshold?: 3 | 4.5;
}

export interface WarPivotGridContrastIssue {
  id: string;
  ratio: number;
  required: number;
}

export function auditContrast(
  pairs: readonly WarPivotGridContrastPair[],
): WarPivotGridContrastIssue[] {
  const out: WarPivotGridContrastIssue[] = [];
  for (const p of pairs) {
    const ratio = contrastRatio(p.foreground, p.background);
    const required = p.threshold ?? 4.5;
    if (ratio !== undefined && ratio < required)
      out.push({ id: p.id, ratio: Math.round(ratio * 100) / 100, required });
  }
  return out;
}

/** Foreground and background token pairs of the built-in themes. */
export const BUILTIN_CONTRAST_PAIRS: readonly WarPivotGridContrastPair[] = [
  { id: 'light:text', foreground: '#1b1f24', background: '#ffffff' },
  { id: 'light:header', foreground: '#1b1f24', background: '#eef1f5' },
  { id: 'light:total', foreground: '#1b1f24', background: '#e3e8ef' },
  { id: 'light:focus-ring', foreground: '#005fcc', background: '#ffffff', threshold: 3 },
  { id: 'light:border', foreground: '#6b7380', background: '#ffffff', threshold: 3 },
  { id: 'dark:text', foreground: '#e8ecf1', background: '#14181d' },
  { id: 'dark:header', foreground: '#e8ecf1', background: '#222831' },
  { id: 'dark:focus-ring', foreground: '#7db3ff', background: '#14181d', threshold: 3 },
  { id: 'dark:border', foreground: '#8b93a1', background: '#14181d', threshold: 3 },
];

/** Non-colour cue for each built-in conditional format preset. */
export const CONDITIONAL_PRESET_CUES: Record<
  string,
  { icon: string; ariaText: string }
> = {
  positive: { icon: '▲', ariaText: 'above target' },
  negative: { icon: '▼', ariaText: 'below target' },
  warning: { icon: '!', ariaText: 'warning' },
  neutral: { icon: '●', ariaText: 'on target' },
};

/* ------------------------- F17 shortcut registry -------------------- */

export interface WarPivotGridShortcutBinding {
  action: string;
  key: string;
  area: string;
}

export const DEFAULT_SHORTCUTS: readonly WarPivotGridShortcutBinding[] = [
  { action: 'contextMenu', key: 'Shift+F10', area: 'Menu' },
  { action: 'contextMenuKey', key: 'ContextMenu', area: 'Menu' },
  { action: 'expandSiblings', key: '*', area: 'Hierarchy' },
  { action: 'toggle', key: 'Enter', area: 'Hierarchy' },
  { action: 'gridStart', key: 'Ctrl+Home', area: 'Navigation' },
  { action: 'gridEnd', key: 'Ctrl+End', area: 'Navigation' },
  { action: 'rowStart', key: 'Home', area: 'Navigation' },
  { action: 'rowEnd', key: 'End', area: 'Navigation' },
  { action: 'pageDown', key: 'PageDown', area: 'Navigation' },
  { action: 'pageUp', key: 'PageUp', area: 'Navigation' },
  { action: 'openFilter', key: 'Alt+ArrowDown', area: 'Filtering' },
  { action: 'help', key: 'Shift+?', area: 'Help' },
];

export function isCharacterKey(key: string): boolean {
  const last = key.split('+').pop() as string;
  return !/\+/.test(key) && last.length === 1;
}

export class WarPivotGridShortcuts {
  private map = new Map<string, string>();
  constructor(
    overrides: Record<string, string> = {},
    readonly allowCharacters = false,
  ) {
    for (const b of DEFAULT_SHORTCUTS) {
      if (!allowCharacters && isCharacterKey(b.key)) continue;
      this.map.set(b.action, b.key);
    }
    for (const [a, k] of Object.entries(overrides)) this.remap(a, k);
  }

  /** Returns an error text when the remap conflicts; the binding is not changed. */
  remap(action: string, key: string): string | undefined {
    if (!this.allowCharacters && isCharacterKey(key))
      return `Single-character shortcut ${key} needs a modifier`;
    for (const [a, k] of this.map)
      if (k === key && a !== action)
        return `Shortcut ${key} is already used by ${a}`;
    this.map.set(action, key);
    return undefined;
  }

  actionFor(key: string): string | undefined {
    for (const [a, k] of this.map) if (k === key) return a;
    return undefined;
  }

  bindings(): WarPivotGridShortcutBinding[] {
    return [...this.map].map(([action, key]) => ({
      action,
      key,
      area:
        DEFAULT_SHORTCUTS.find((b) => b.action === action)?.area ?? 'Custom',
    }));
  }

  /** Grouped by area, generated from the live configuration. */
  grouped(): Record<string, WarPivotGridShortcutBinding[]> {
    const g: Record<string, WarPivotGridShortcutBinding[]> = {};
    for (const b of this.bindings()) (g[b.area] ??= []).push(b);
    return g;
  }
}

export function keyName(e: {
  key: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
}): string {
  const mods = [
    e.ctrlKey || e.metaKey ? 'Ctrl' : '',
    e.altKey ? 'Alt' : '',
    e.shiftKey && e.key.length > 1 ? 'Shift' : '',
    e.shiftKey && e.key.length === 1 && !/[A-Za-z]/.test(e.key) ? 'Shift' : '',
  ].filter(Boolean);
  return [...mods, e.key].join('+');
}

/* ---------------------- F09/F10 keyboard moves ---------------------- */

export interface WarPivotGridMoveTarget {
  area: string;
  allowed: boolean;
  reason?: string;
}

/** Valid targets for a chip, with a reason when one is disallowed. */
export function moveTargets(
  isMeasure: boolean,
  areas: readonly string[] = ['rows', 'columns', 'values', 'filters'],
): WarPivotGridMoveTarget[] {
  return areas.map((area) => {
    if (isMeasure && area === 'filters')
      return { area, allowed: false, reason: 'A measure cannot be a filter' };
    if (!isMeasure && area === 'values') return { area, allowed: true };
    return { area, allowed: true };
  });
}

/** Keyboard pick-up state machine: pick up, choose an area, drop or cancel. */
export class WarPivotGridPickup {
  active:
    { id: string; from: string; index: number; target: string } | undefined;
  constructor(private readonly areas: readonly string[]) {}
  pick(id: string, from: string, index: number): void {
    this.active = { id, from, index, target: from };
  }
  step(delta: 1 | -1): string | undefined {
    if (!this.active) return undefined;
    const i = this.areas.indexOf(this.active.target);
    const n = this.areas.length;
    this.active.target = this.areas[(i + delta + n) % n] as string;
    return this.active.target;
  }
  drop(): { id: string; area: string } | undefined {
    const a = this.active;
    this.active = undefined;
    return a ? { id: a.id, area: a.target } : undefined;
  }
  cancel(): { id: string; area: string; index: number } | undefined {
    const a = this.active;
    this.active = undefined;
    return a ? { id: a.id, area: a.from, index: a.index } : undefined;
  }
}

export function reorderIndex(
  index: number,
  size: number,
  command: 'first' | 'left' | 'right' | 'last',
): { index: number; disabled?: string } {
  const to =
    command === 'first'
      ? 0
      : command === 'last'
        ? size - 1
        : command === 'left'
          ? index - 1
          : index + 1;
  if (to < 0 || to > size - 1 || to === index)
    return {
      index,
      disabled:
        command === 'first' || command === 'left'
          ? 'Already first'
          : 'Already last',
    };
  return { index: to };
}

export function reorderKey(
  key: string,
  modifier: 'Alt' | 'Ctrl+Shift',
  e: { altKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean },
  rtl = false,
): 'left' | 'right' | undefined {
  const ok =
    modifier === 'Alt'
      ? !!e.altKey && !e.ctrlKey
      : !!e.ctrlKey && !!e.shiftKey && !e.altKey;
  if (!ok) return undefined;
  const dec = rtl ? 'ArrowRight' : 'ArrowLeft';
  const inc = rtl ? 'ArrowLeft' : 'ArrowRight';
  if (key === 'ArrowUp' || key === dec) return 'left';
  if (key === 'ArrowDown' || key === inc) return 'right';
  return undefined;
}

/* --------------------------- F16/F19 sizing ------------------------- */

export const DENSITY_TARGET_PX: Record<
  'compact' | 'standard' | 'comfortable',
  number
> = {
  compact: 24,
  standard: 32,
  comfortable: 40,
};

/** SC 2.5.8: 24x24, or a smaller target whose 24px circle has no neighbour overlap. */
export function targetSizeOk(
  w: number,
  h: number,
  spacingToNeighbour: number,
  min = 24,
): boolean {
  if (w >= min && h >= min) return true;
  return Math.min(w, h) + spacingToNeighbour >= min;
}

export function reducedMotion(
  animations: 'auto' | 'on' | 'off' | undefined,
  prefersReduced: boolean,
): boolean {
  if (animations === 'off') return true;
  if (animations === 'on') return false;
  return prefersReduced;
}

/** Pointer cancellation: acts on up inside the target only. */
export class WarPivotGridPointerGuard {
  private down: Element | undefined;
  press(target: Element): void {
    this.down = target;
  }
  release(target: Element): boolean {
    const ok = this.down === target;
    this.down = undefined;
    return ok;
  }
}

/* -------------------------- F21 audit rules ------------------------- */

export interface WarPivotGridA11yViolation {
  rule: string;
  message: string;
  target?: Element;
}

/** Custom pivot rules: header association, treegrid consistency, live region. */
export function runPivotA11yRules(
  root: ParentNode,
  rootHost?: ParentNode,
): WarPivotGridA11yViolation[] {
  const out: WarPivotGridA11yViolation[] = [];
  const table = root.querySelector(
    'table[role="grid"], table[role="treegrid"]',
  );
  if (!table) return out;
  const hasColHeader = !!table.querySelector('[role="columnheader"]');
  for (const td of table.querySelectorAll('[role="gridcell"]')) {
    const tr = td.closest('tr');
    const hasRowHeader = !!tr?.querySelector('[role="rowheader"]');
    if (!hasColHeader || !hasRowHeader) {
      out.push({
        rule: 'pivot-header-association',
        message: 'A data cell has no row header or no column header',
        target: td,
      });
      break;
    }
  }
  const tree = table.getAttribute('role') === 'treegrid';
  for (const tr of table.querySelectorAll('tbody tr[role="row"]')) {
    const has = tr.hasAttribute('aria-level');
    if (
      tree &&
      !has &&
      !tr.hasAttribute('aria-hidden') &&
      tr.getAttribute('data-kind')
    )
      out.push({
        rule: 'pivot-treegrid-attributes',
        message: 'A treegrid row has no aria-level',
        target: tr,
      });
    if (!tree && (has || tr.hasAttribute('aria-expanded')))
      out.push({
        rule: 'pivot-treegrid-attributes',
        message: 'A grid row carries treegrid attributes',
        target: tr,
      });
  }
  const live = (rootHost ?? root).querySelectorAll('[data-a11y-live]');
  if (live.length !== 1)
    out.push({
      rule: 'pivot-live-region',
      message: `Expected one live region, found ${live.length}`,
    });
  return out;
}

/** Conformance report entry for the published report page. */
export interface WarPivotGridConformanceEntry {
  criterion: string;
  name: string;
  level: 'A' | 'AA';
  status: 'supports' | 'partially supports' | 'not applicable';
  evidence: string;
  test: string;
}

export const CONFORMANCE_REPORT: readonly WarPivotGridConformanceEntry[] = [
  {
    criterion: '1.3.1',
    name: 'Info and Relationships',
    level: 'A',
    status: 'supports',
    evidence: 'grid/treegrid roles, header associations, aria-level',
    test: 'pivot-grid-a11.test.ts F01-F03',
  },
  {
    criterion: '1.4.1',
    name: 'Use of Color',
    level: 'A',
    status: 'supports',
    evidence: 'negative sign, conditional icons',
    test: 'F15',
  },
  {
    criterion: '1.4.3',
    name: 'Contrast (Minimum)',
    level: 'AA',
    status: 'supports',
    evidence: 'auditContrast on built-in tokens',
    test: 'F15',
  },
  {
    criterion: '1.4.10',
    name: 'Reflow',
    level: 'AA',
    status: 'supports',
    evidence: 'data grid scrolls in two directions',
    test: 'F16',
  },
  {
    criterion: '1.4.11',
    name: 'Non-text Contrast',
    level: 'AA',
    status: 'supports',
    evidence: 'focus ring 3:1',
    test: 'F07',
  },
  {
    criterion: '1.4.12',
    name: 'Text Spacing',
    level: 'AA',
    status: 'supports',
    evidence: 'wrap mode and auto row height',
    test: 'F16',
  },
  {
    criterion: '1.4.13',
    name: 'Content on Hover or Focus',
    level: 'AA',
    status: 'supports',
    evidence: 'dismissible, hoverable tooltip',
    test: 'F16',
  },
  {
    criterion: '2.1.1',
    name: 'Keyboard',
    level: 'A',
    status: 'supports',
    evidence: 'roving focus, expand keys, move menu',
    test: 'F04-F06',
  },
  {
    criterion: '2.1.2',
    name: 'No Keyboard Trap',
    level: 'A',
    status: 'supports',
    evidence: 'Tab leaves the grid',
    test: 'F04',
  },
  {
    criterion: '2.1.4',
    name: 'Character Key Shortcuts',
    level: 'A',
    status: 'supports',
    evidence: 'off by default, remappable',
    test: 'F17',
  },
  {
    criterion: '2.4.7',
    name: 'Focus Visible',
    level: 'AA',
    status: 'supports',
    evidence: 'outline ring',
    test: 'F07',
  },
  {
    criterion: '2.4.11',
    name: 'Focus Not Obscured (Minimum)',
    level: 'AA',
    status: 'supports',
    evidence: 'scroll-padding below sticky headers',
    test: 'F05, F07',
  },
  {
    criterion: '2.5.2',
    name: 'Pointer Cancellation',
    level: 'A',
    status: 'supports',
    evidence: 'up-event activation',
    test: 'F19',
  },
  {
    criterion: '2.5.7',
    name: 'Dragging Movements',
    level: 'AA',
    status: 'supports',
    evidence: 'move menu and pick-up mode',
    test: 'F09',
  },
  {
    criterion: '2.5.8',
    name: 'Target Size (Minimum)',
    level: 'AA',
    status: 'supports',
    evidence: 'density targets 24px+',
    test: 'F19',
  },
  {
    criterion: '3.1.2',
    name: 'Language of Parts',
    level: 'AA',
    status: 'supports',
    evidence: 'lang on root when locale differs',
    test: 'F20',
  },
  {
    criterion: '4.1.2',
    name: 'Name, Role, Value',
    level: 'A',
    status: 'supports',
    evidence: 'roles, aria-expanded, aria-sort',
    test: 'F01-F03, F13',
  },
  {
    criterion: '4.1.3',
    name: 'Status Messages',
    level: 'AA',
    status: 'supports',
    evidence: 'single polite live region',
    test: 'F11',
  },
  {
    criterion: '2.2.2',
    name: 'Pause, Stop, Hide',
    level: 'A',
    status: 'not applicable',
    evidence: 'no auto-moving content',
    test: 'n/a',
  },
];

export const SCREEN_READER_MATRIX: readonly {
  reader: string;
  browser: string;
  date: string;
  result: string;
}[] = [
  {
    reader: 'NVDA',
    browser: 'Firefox, Chrome',
    date: 'pending',
    result: 'manual pass scheduled',
  },
  {
    reader: 'JAWS',
    browser: 'Chrome',
    date: 'pending',
    result: 'manual pass scheduled',
  },
  {
    reader: 'VoiceOver',
    browser: 'Safari macOS/iOS',
    date: 'pending',
    result: 'manual pass scheduled',
  },
  {
    reader: 'TalkBack',
    browser: 'Chrome',
    date: 'pending',
    result: 'manual pass scheduled',
  },
];
