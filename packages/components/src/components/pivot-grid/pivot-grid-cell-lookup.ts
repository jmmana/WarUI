import type { WarPivotGridNavPos } from './pivot-a11.js';
import { getCellKey, getMemberPathKey } from './pivot-engine.js';
import type { WarPivotGridResult } from './pivot-engine.js';
import type { WarPivotGridCellContext, WarPivotGridCellKind } from './pivot-format.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { Col, RowItem } from './pivot-grid-row-columns.js';
import type { WarPivotGridCell } from './pivot-grid-state-types.js';
import type { WarPivotGridCellTarget } from './pivot-interact.js';

/** Executes getFocusedCell for WarPivotGrid. */
export function getFocusedCell(host: PivotGridHost): WarPivotGridNavPos | undefined {
  return host.a11yCtl.getFocusedCell();
}

/** Executes getCell for WarPivotGrid. */
export function getCell(host: PivotGridHost, rowPath: readonly string[], colPath: readonly string[], options: { aggregateCollapsed?: boolean; measure?: string } = {},): WarPivotGridCell | null {
  const key = getMemberPathKey(rowPath);
  for (let r = 0; r < host.drawn.length; r++) {
    const line = host.drawn[r] ?? [];
    for (let c = 0; c < line.length; c++) {
      const x = line[c];
      if (
        !x ||
        getMemberPathKey(x.rowPath) !== key ||
        getMemberPathKey(x.colPath) !== getMemberPathKey(colPath)
      )
        continue;
      if (
        options.measure &&
        (host.values[x.vi]?.id ?? host.values[x.vi]?.field) !==
          options.measure
      )
        continue;
      return host.cellFrom(
        host.describeCoord({ r, c }) as WarPivotGridCellTarget,
      );
    }
  }
  if (options.aggregateCollapsed && host.result) {
    const vi = Math.max(
      0,
      host.values.findIndex((v) => (v.id ?? v.field) === options.measure),
    );
    const raw = host.result.cells[getCellKey(rowPath, colPath)]?.[vi];
    if (raw === undefined) return null;
    return host.cellFrom({
      area: 'data',
      rowPath,
      colPath,
      raw,
      formatted: host.fmt(raw, vi),
      measure: host.values[vi]?.id ?? host.values[vi]?.field,
    });
  }
  return null;
}

/** Executes getCellByCoords for WarPivotGrid. */
export function getCellByCoords(host: PivotGridHost, row: number, col: number): WarPivotGridCell | null {
  const t = host.describeCoord({ r: row, c: col });
  return t ? host.cellFrom(t) : null;
}

/** Executes cellFrom for WarPivotGrid. */
export function handleCellFrom(host: PivotGridHost, t: WarPivotGridCellTarget): WarPivotGridCell {
  return {
    ...t,
    value: t.raw,
    formattedValue: t.formatted ?? '',
    getRecords: () =>
      Promise.resolve(host.getCellRecords(t.rowPath, t.colPath)),
  };
}

/** Executes scrollToCell for WarPivotGrid. */
export function handleScrollToCell(host: PivotGridHost, row: number, col: number): void {
  const tr = [...(host.shadowRoot?.querySelectorAll('tbody tr') ?? [])].find(
    (x) => host.liOf(x) === row,
  );
  (
    tr?.querySelectorAll('td')[col] as HTMLElement | undefined
  )?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
}

/** Executes flashCell for WarPivotGrid. */
export function handleFlashCell(host: PivotGridHost, row: number, col: number): void {
  host.flash = { r: row, c: col };
  host.requestUpdate();
  setTimeout(() => {
    host.flash = undefined;
    host.requestUpdate();
  }, 800);
}

/** Executes describeCoord for WarPivotGrid. */
export function formatDescribeCoord(host: PivotGridHost, p: { r: number; c: number } | undefined,): WarPivotGridCellTarget | undefined {
  if (!p) return undefined;
  const cell = host.drawn[p.r]?.[p.c];
  if (!cell) return undefined;
  return {
    area: cell.kind === 'value' ? 'data' : 'total',
    rowPath: cell.rowPath,
    colPath: cell.colPath,
    row: p.r,
    col: p.c,
    raw: cell.raw,
    formatted: cell.text,
    kind: cell.kind,
    measure: host.values[cell.vi]?.id ?? host.values[cell.vi]?.field,
  };
}

/** Executes isEmptyValue for WarPivotGrid. */
export function isEmptyValue(host: PivotGridHost, v: unknown): boolean {
  return v === null || v === undefined || (host.treatZeroAsEmpty && v === 0);
}

/** Executes emptyAt for WarPivotGrid. */
export function handleEmptyAt(host: PivotGridHost, rowPath: string[], colPath: string[]): boolean {
  const result = host.result;
  const cells = result?.cells[getCellKey(rowPath, colPath)];
  const n = Math.max(1, result?.values.length ?? 0);
  for (let i = 0; i < n; i += 1)
    if (!host.isEmptyValue(cells?.[i])) return false;
  return true;
}

/** Executes cellContext for WarPivotGrid. */
export function handleCellContext(host: PivotGridHost, v: unknown, vi: number, kind: WarPivotGridCellKind, rowPath: readonly string[], columnPath: readonly string[],): WarPivotGridCellContext {
  const d = host.values[vi];
  return {
    rawValue: v,
    formattedValue: '',
    field: d?.id ?? d?.field ?? '',
    valueIndex: vi,
    rowPath,
    columnPath,
    cellKind: kind,
    empty: v === undefined || v === null,
  };
}

/** Executes describeCell for WarPivotGrid. */
export function formatDescribeCell(host: PivotGridHost, result: WarPivotGridResult, r: RowItem, c: Col, vi: number,): string {
  const d = result.values[vi];
  const agg = d
    ? (host.engine?.aggregatorLabel(d.aggregate) ?? d.aggregate)
    : '';
  const parts = [
    d ? `${agg} of ${d.field}` : '',
    ...(d?.weightField ? [`weighted by ${d.weightField}`] : []),
    ...(d?.showValuesAs ? [d.showValuesAs] : []),
    ...r.node.path.map((k) => k),
    ...c.node.path.map((k) => k),
  ];
  return parts.filter(Boolean).join(', ');
}

/** Executes focusCell for WarPivotGrid. */
export function focusCell(host: PivotGridHost, row: number, col: number): void {
  const total = host.hIndex.count;
  const r = Math.max(0, Math.min(total - 1, row));
  const c = Math.max(0, col);
  host.active = { r, c };
  host.anchor = { r, c };
  host.ranges = [{ r1: r, c1: c, r2: r, c2: c }];
  host.scrollToRow(r);
  host.emit('active-cell-change', { next: { row: r, col: c } });
  host.requestUpdate();
}
