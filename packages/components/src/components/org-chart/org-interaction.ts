import type { WarOrgChartNode } from './org-tree.js';
import { warOrgChartText } from './org-chart-integration.js';
import { field } from '../chart-kit/chart-element.js';
import { printPages, type WarOrgChartPage } from './org-layout.js';
import { startPan } from '../../base/pointer-pan.js';
import type { WarOrgChartKeymap } from './org-types.js';
import type { OrgChartHost } from './org-host.js';
import type { WarOrgChart } from './war-org-chart.js';

/** Resolves the next focused node key or sentinel status for a tree keyboard event. */
function resolveTreeKeyTarget(host: OrgChartHost, event: KeyboardEvent, map: WarOrgChartKeymap, key: string, node: WarOrgChartNode, parent: WarOrgChartNode | undefined, row: WarOrgChartNode[], at: number, base: number): string | undefined {
  let next: string | undefined;
  switch (event.key) {
    case map.parent:
      next = parent && parent.key !== '__root__' ? parent.key : undefined;
      break;
    case map.child:
      next = host.shownKids(node, base)[0]?.key;
      break;
    case map.previous:
      next = row[at - 1]?.key;
      break;
    case map.next:
      next = row[at + 1]?.key;
      break;
    case map.first:
      next = host.top[0]?.key;
      break;
    case map.toggle:
      host.toggle(key);
      event.preventDefault();
      event.stopPropagation();
      return '__toggled__';
    default:
      return '__ignore__';
  }
  return next;
}

/** Executes treeKey for WarOrgChart. */
export function treeKey(host: OrgChartHost, event: KeyboardEvent): void {
  const target = event.composedPath()[0] as Element | undefined;
  const key = (target?.closest?.('.mark') as SVGGElement | null)?.dataset[
    'key'
  ];
  if (!key || target?.localName === 'input') return;
  if (host.inlineEdit && event.key === 'F2') {
    event.preventDefault();
    event.stopPropagation();
    host.startEdit(key);
    return;
  }
  if (!host.treeKeys) return;
  const rtl = host.direction === 'rtl';
  const map: WarOrgChartKeymap = {
    parent: 'ArrowUp',
    child: 'ArrowDown',
    previous: rtl ? 'ArrowRight' : 'ArrowLeft',
    next: rtl ? 'ArrowLeft' : 'ArrowRight',
    toggle: '+',
    first: 'Home',
    ...host.keymap,
  };
  const node = host.node(key);
  if (!node) return;
  const base = host.top[0]?.depth ?? 0;
  const parent = node.parent ? host.node(node.parent) : undefined;
  const row = parent ? host.shownKids(parent, base) : host.top;
  const at = row.findIndex((n) => n.key === key);
  const next = resolveTreeKeyTarget(host, event, map, key, node, parent, row, at, base);
  if (next === '__ignore__' || next === '__toggled__') return;
  event.preventDefault();
  event.stopPropagation();
  if (next) host.focusItem(next);
}

/** Executes onPan for WarOrgChart. */
export function onPan(host: OrgChartHost, event: PointerEvent): void {
  startPan(event, host.pan, (pan) => (host.pan = pan));
}

/** Executes onDrag for WarOrgChart. */
export function onDrag(host: OrgChartHost, event: PointerEvent, key: string): void {
  if (!host.draggable || event.button !== 0) return;
  host.dragging = key;
  const move = (e: PointerEvent) => {
    const over = host.target_(e);
    host.active = over && over !== key ? over : '';
  };
  const stop = (e: PointerEvent) => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', stop);
    const over = host.target_(e);
    host.active = '';
    host.dragging = undefined;
    if (over && over !== key) host.move(key, over);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', stop);
}

/** Executes target_ for WarOrgChart. */
export function target_(host: OrgChartHost, event: PointerEvent): string | undefined {
  const hit = (host.renderRoot as ShadowRoot)
    .elementsFromPoint?.(event.clientX, event.clientY)
    .find((e: Element) => e.classList.contains('mark')) as
    SVGGElement | undefined;
  return hit?.dataset['key'];
}

/** Executes getPrintPages for WarOrgChart. */
export function getPrintPages(host: OrgChartHost, options: Parameters<typeof printPages>[1] = {},): WarOrgChartPage[] {
  if (!host.layout) host.plan();
  return printPages(
    { width: host.layout?.width ?? 0, height: host.layout?.height ?? 0 },
    options,
  );
}

/** Executes getActionLinks for WarOrgChart. */
export function getActionLinks(host: OrgChartHost, key: string): { id: string; label: string; href: string }[] {
  const node = host.node(key);
  if (!node) return [];
  return (host.actions ?? []).flatMap((action) => {
    const raw = field(node.raw, action.field);
    const value =
      typeof raw === 'string' || typeof raw === 'number'
        ? String(raw).trim()
        : '';
    if (!value) return [];
    const href = action.href
      ? action.href(value)
      : `${action.scheme ?? 'mailto'}:${value}`;
    return [{ id: action.id, label: action.label, href }];
  });
}

/** Executes runAction for WarOrgChart. */
export function runAction(host: OrgChartHost, key: string, id: string): boolean {
  const link = host.getActionLinks(key).find((item) => item.id === id);
  if (!link) return false;
  if (host.emit('action', { key, id, href: link.href }, { cancelable: true }))
    host.ownerDocument.defaultView?.open(link.href, '_self');
  return true;
}

/** Executes getTableRows for WarOrgChart. */
export function getTableRows(host: OrgChartHost, options: { sort?: { field: string; dir: 'asc' | 'desc' }; filter?: string; } = {},): Record<string, unknown>[] {
  const sort = options.sort ?? host.tableSort;
  const query = (options.filter ?? host.tableFilter).trim().toLowerCase();
  const columns = host.columnsOf();
  let rows = host.getRecords().filter(
    (row) =>
      !query ||
      columns.some((c) =>
        warOrgChartText(row[c]).toLowerCase().includes(query),
      ),
  );
  if (sort) {
    const sign = sort.dir === 'desc' ? -1 : 1;
    rows = [...rows].sort(
      (a, b) =>
        sign *
        warOrgChartText(a[sort.field]).localeCompare(
          warOrgChartText(b[sort.field]),
          undefined,
          { numeric: true },
        ),
    );
  }
  return rows;
}

/** Executes columnsOf for WarOrgChart. */
export function columnsOf(host: OrgChartHost): string[] {
  return host.tableColumns ?? [host.labelField, host.titleField];
}

/** Executes editCell for WarOrgChart. */
export function editCell(host: OrgChartHost, key: string, column: string, value: string): boolean {
  if (!host.node(key) || column === host.idField) return false;
  host.edit(key, { [column]: value });
  return true;
}

/** Executes sortTable for WarOrgChart. */
export function sortTable(host: OrgChartHost, column: string): void {
  const same = host.tableSort?.field === column;
  host.tableSort = {
    field: column,
    dir: same && host.tableSort?.dir === 'asc' ? 'desc' : 'asc',
  };
}
