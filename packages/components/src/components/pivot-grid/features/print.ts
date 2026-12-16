/** PIVO-A09-F13: print pagination and row limits. */
import type {
  WarPivotGrid,
  WarPivotGridPrintOptions,
} from '../war-pivot-grid.js';

export function paint(
  host: WarPivotGrid,
  o: WarPivotGridPrintOptions,
  pathFor: (row: Element) => readonly string[],
  notify: (detail: { shown: number; total: number }) => void,
): void {
  const trs = [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>('tbody tr[data-li]') ??
      []),
  ];
  let shown = 0;
  let seen: string | undefined;
  for (const tr of trs) {
    tr.hidden = false;
    tr.style.removeProperty('break-before');
    if (o.maxRows !== undefined && shown >= o.maxRows) {
      tr.hidden = true;
      continue;
    }
    shown++;
    const path = pathFor(tr);
    if (
      o.pageBreakAtGroupLevel !== undefined &&
      path.length === o.pageBreakAtGroupLevel + 1
    ) {
      if (seen !== undefined) tr.style.setProperty('break-before', 'page');
      seen = path.join('/');
    }
  }
  if (o.maxRows !== undefined && trs.length > o.maxRows)
    notify({ shown: o.maxRows, total: trs.length });
}
