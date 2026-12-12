/** Selection, clipboard, menus, tooltips and drill-through of the pivot grid. */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarPivotGridRecord } from './pivot-schema.js';

export type WarPivotGridCellArea =
  'data' | 'total' | 'rowHeader' | 'columnHeader' | 'corner';

export interface WarPivotGridCellTarget {
  area: WarPivotGridCellArea;
  rowPath: readonly string[];
  colPath: readonly string[];
  measure?: string;
  raw?: unknown;
  formatted?: string;
  /** Position among the drawn body rows and cells; data and total cells only. */
  row?: number;
  col?: number;
  kind?: 'value' | 'subtotal' | 'grandTotal';
}

export interface WarPivotGridSelectionOptions {
  mode?: 'none' | 'cell' | 'range' | 'multiRange';
  showSummary?: boolean;
  summaryAggregates?: readonly ('count' | 'sum' | 'avg' | 'min' | 'max')[];
  summaryIncludesTotals?: boolean;
  headerSelection?: boolean;
  headerIncludesTotals?: boolean;
}

export interface WarPivotGridRange {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

export interface WarPivotGridRangeInfo extends WarPivotGridRange {
  from: { rowPath: readonly string[]; colPath: readonly string[] };
  to: { rowPath: readonly string[]; colPath: readonly string[] };
}

export interface WarPivotGridClipboardOptions {
  enabled?: boolean;
  valueMode?: 'formatted' | 'raw';
  valueFormat?: 'formatted' | 'raw';
  includeHeaders?: boolean;
  headerLayout?: 'multiRow' | 'flat' | 'none';
  pathSeparator?: string;
  includeHtml?: boolean;
  includeTotals?: boolean;
}

export interface WarPivotGridMenuItem {
  id: string;
  label?: string;
  separator?: boolean;
  visible?: boolean | ((target: WarPivotGridCellTarget) => boolean);
  disabled?: boolean | ((target: WarPivotGridCellTarget) => boolean);
  children?: readonly WarPivotGridMenuItem[];
  onClick?: (context: WarPivotGridMenuContext) => void;
}

export interface WarPivotGridMenuContext {
  target: WarPivotGridCellTarget;
  selection: readonly WarPivotGridRangeInfo[];
  grid: unknown;
}

export interface WarPivotGridContextMenuOptions {
  enabled?: boolean;
  defaultItems?: boolean;
  items?: readonly WarPivotGridMenuItem[];
  itemFactory?: (
    target: WarPivotGridCellTarget,
    defaults: readonly WarPivotGridMenuItem[],
  ) => readonly WarPivotGridMenuItem[];
}

export interface WarPivotGridTooltipOptions {
  enabled?: boolean;
  showDelay?: number;
  hideDelay?: number;
  showRecordCount?: boolean;
  template?: (target: WarPivotGridCellTarget) => string;
}

export interface WarPivotGridDrillColumn {
  field: string;
  header?: string;
  formatter?: (value: unknown, record: WarPivotGridRecord) => string;
  width?: number;
}

export interface WarPivotGridRecordQuery {
  rowPath: readonly string[];
  colPath: readonly string[];
  measure?: string;
  filters: Record<string, unknown>;
}

export interface WarPivotGridDrillRequest {
  query: WarPivotGridRecordQuery;
  skip: number;
  take: number;
  sort?: { field: string; direction: 'asc' | 'desc' };
  search?: string;
  signal: AbortSignal;
}

export interface WarPivotGridDrillThroughOptions {
  enabled?: boolean;
  trigger?: 'dblclick' | 'click' | 'contextmenu';
  display?: 'panel' | 'dialog';
  panelPosition?: 'bottom' | 'end';
  allowOnTotals?: boolean;
  allowOnGrandTotal?: boolean;
  maxRecords?: number;
  columns?: readonly WarPivotGridDrillColumn[];
  defaultSort?: { field: string; direction: 'asc' | 'desc' };
  searchable?: boolean;
  exportCsv?: boolean;
  csvBom?: boolean;
  dialog?: {
    title?: string;
    size?: 'sm' | 'md' | 'lg';
    fullscreenBreakpoint?: number;
  };
  dataProvider?: (
    request: WarPivotGridDrillRequest,
  ) => Promise<{ records: WarPivotGridRecord[]; total: number }>;
  serverSide?: boolean;
  pageSize?: number;
  requestTimeoutMs?: number;
}

export interface WarPivotGridDrillState {
  target: WarPivotGridCellTarget;
  query: WarPivotGridRecordQuery;
  records: WarPivotGridRecord[];
  total: number;
  loading: boolean;
  error?: string;
  search: string;
  page: number;
  sort?: { field: string; direction: 'asc' | 'desc' };
  opener: Element | null;
}

const num = (v: unknown): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) ? v : undefined;

export const normalizeRange = (r: WarPivotGridRange): WarPivotGridRange => ({
  r1: Math.min(r.r1, r.r2),
  r2: Math.max(r.r1, r.r2),
  c1: Math.min(r.c1, r.c2),
  c2: Math.max(r.c1, r.c2),
});

/** Quotes a TSV field that holds a tab, a line break or a quote. */
export function tsvField(v: string): string {
  return /[\t\n\r"]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function toTsv(rows: readonly (readonly string[])[]): string {
  return rows.map((r) => r.map(tsvField).join('\t')).join('\n');
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function toHtmlTable(rows: readonly (readonly string[])[]): string {
  return `<table>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
    .join('')}</table>`;
}

export function summarize(
  values: readonly unknown[],
  wanted: readonly string[],
): Record<string, number> {
  const nums = values.map(num).filter((v): v is number => v !== undefined);
  const out: Record<string, number> = {};
  for (const w of wanted) {
    if (w === 'count') out['count'] = nums.length;
    else if (!nums.length) continue;
    else if (w === 'sum') out['sum'] = nums.reduce((a, b) => a + b, 0);
    else if (w === 'avg')
      out['avg'] = nums.reduce((a, b) => a + b, 0) / nums.length;
    else if (w === 'min') out['min'] = Math.min(...nums);
    else if (w === 'max') out['max'] = Math.max(...nums);
  }
  return out;
}

/** Items every target offers; the menu varies by target area. */
export function defaultMenuItems(
  target: WarPivotGridCellTarget,
): WarPivotGridMenuItem[] {
  const item = (id: string, label: string): WarPivotGridMenuItem => ({
    id,
    label,
  });
  switch (target.area) {
    case 'data':
      return [item('copy', 'Copy'), item('drill-through', 'Show details')];
    case 'total':
      return [item('copy', 'Copy'), item('drill-through', 'Show details')];
    case 'rowHeader':
    case 'columnHeader':
      return [
        item('expand', 'Expand'),
        item('collapse', 'Collapse'),
        item('expand-all', 'Expand all'),
        item('collapse-all', 'Collapse all'),
        item('select', 'Select members'),
      ];
    default:
      return [
        item('expand-all', 'Expand all'),
        item('collapse-all', 'Collapse all'),
      ];
  }
}

const evalFlag = (
  v: boolean | ((t: WarPivotGridCellTarget) => boolean) | undefined,
  t: WarPivotGridCellTarget,
  d: boolean,
): boolean => (typeof v === 'function' ? v(t) : (v ?? d));

export interface MenuState {
  target: WarPivotGridCellTarget;
  items: readonly WarPivotGridMenuItem[];
  x: number;
  y: number;
  open: readonly string[];
}

export function renderMenu(
  m: MenuState,
  onPick: (item: WarPivotGridMenuItem) => void,
  onOpen: (path: readonly string[]) => void,
  onClose: () => void,
): TemplateResult {
  const list = (
    items: readonly WarPivotGridMenuItem[],
    path: readonly string[],
  ): TemplateResult =>
    html`<ul role="menu" class="menu" data-level=${path.length}>
      ${items
        .filter((i) => evalFlag(i.visible, m.target, true))
        .map((i) =>
          i.separator
            ? html`<li role="separator"></li>`
            : html`<li role="none">
                <button
                  role="menuitem"
                  type="button"
                  data-item=${i.id}
                  aria-haspopup=${i.children ? 'menu' : nothing}
                  aria-expanded=${i.children ? String(m.open.join('/') === [...path, i.id].join('/')) : nothing}
                  ?disabled=${evalFlag(i.disabled, m.target, false)}
                  @click=${() => (i.children ? onOpen([...path, i.id]) : onPick(i))}
                >
                  ${i.label ?? i.id}
                </button>
                ${
                  i.children &&
                  m.open.slice(0, path.length + 1).join('/') ===
                    [...path, i.id].join('/')
                    ? list(i.children, [...path, i.id])
                    : nothing
                }
              </li>`,
        )}
    </ul>`;
  return html`<div
    class="context-menu"
    data-x=${m.x}
    data-y=${m.y}
    @keydown=${(e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    }}
  >
    ${list(m.items, [])}
  </div>`;
}
