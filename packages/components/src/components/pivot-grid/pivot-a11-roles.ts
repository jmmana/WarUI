import type { WarPivotGridAriaRole } from './pivot-a11-types.js';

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


/** Returns the aria row and column counts of a pivot table. */
export function getAriaCounts(i: WarPivotGridCountInput): {
  rowcount: number;
  colcount: number;
} {
  return {
    rowcount: i.unknownRows ? -1 : i.headerRows + i.bodyRows,
    colcount: i.headerColumns + i.dataColumns,
  };
}


/** Context menu entries and the API method that does the same. */
export const CONTEXT_ACTIONS: readonly {
  id: string;
  label: string;
  method: string;
}[] = [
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
export function getInvalidRowChildren(table: Element): Element[] {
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
