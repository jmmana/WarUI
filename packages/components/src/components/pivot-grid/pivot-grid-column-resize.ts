import { pivotCellKey } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import { formAt, headerColumns } from './pivot-view.js';
import type { WarPivotGrid } from './war-pivot-grid.js';

/** Executes widthOf for WarPivotGrid. */
export function handleWidthOf(host: PivotGridHost, key: string): number | undefined {
  return host.manualWidths.get(key) ?? host.autoWidths.get(key);
}

/** Executes clampWidth for WarPivotGrid. */
export function handleClampWidth(host: PivotGridHost, w: number): number {
  return Math.min(
    host.maxColumnWidth,
    Math.max(host.minColumnWidth, Math.round(w)),
  );
}

/** Executes setColumnWidth for WarPivotGrid. */
export function setColumnWidth(host: PivotGridHost, columnKey: string, width: number): void {
  host.manualWidths.set(columnKey, host.clampWidth(width));
  host.widthsTick += 1;
}

/** Executes getColumnWidth for WarPivotGrid. */
export function getColumnWidth(host: PivotGridHost, columnKey: string): number | undefined {
  return host.widthOf(columnKey);
}

/** Executes autoSizeAllColumns for WarPivotGrid. */
export function handleAutoSizeAllColumns(host: PivotGridHost): void {
  host.manualWidths.clear();
  host.measure(undefined);
}

/** Executes autoSizeColumn for WarPivotGrid. */
export function handleAutoSizeColumn(host: PivotGridHost, columnKey: string): void {
  host.manualWidths.delete(columnKey);
  host.measure(columnKey);
}

/** Executes autoSizeFor for WarPivotGrid. */
export function handleAutoSizeFor(host: PivotGridHost, trigger: 'load' | 'expand' | 'dataChange'): void {
  if (host.autoSizeColumns === 'none') return;
  if (
    !(host.autoSizeOn ?? ['load', 'expand', 'dataChange']).includes(trigger)
  )
    return;
  host.measure(undefined, true);
}

/** Executes measure for WarPivotGrid. */
export function measure(host: PivotGridHost, only?: string, keepManual = false): void {
  if (!host.result) return;
  const mode =
    host.autoSizeColumns === 'none' ? 'both' : host.autoSizeColumns;
  const cols = host.colItems();
  const rows = host.rowItems().slice(0, (host.constructor as unknown as typeof WarPivotGrid).autoSizeSample);
  const px = (chars: number) => host.clampWidth(chars * 8 + 24);
  const next = new Map(host.autoWidths);
  const result = host.result;
  for (const c of cols) {
    const key = host.colKey(c);
    if (only && key !== only) continue;
    if (keepManual && host.manualWidths.has(key)) continue;
    let chars = 0;
    if (mode === 'header' || mode === 'both')
      chars = Math.max(chars, ...c.labels.map((l) => l.length));
    if (mode === 'content' || mode === 'both')
      for (const r of rows) {
        const vi = host.valuesPlacement === 'rows' ? r.vi : c.vi;
        const v = result.cells[pivotCellKey(r.node.path, c.node.path)]?.[vi];
        chars = Math.max(chars, host.fmt(v, vi).length);
      }
    next.set(key, px(chars));
  }
  const K = headerColumns(host.viewOptions());
  for (let i = 0; i < K; i += 1) {
    const key = `rowheader:${i}`;
    if (only && key !== only) continue;
    if (keepManual && host.manualWidths.has(key)) continue;
    let chars = 0;
    for (const r of rows) {
      const cell = r.line.cells[i];
      if (!cell) continue;
      const indent =
        formAt(host.viewOptions(), cell.depth) === 'compact'
          ? cell.depth * 2
          : 0;
      chars = Math.max(chars, cell.text.length + indent + 3);
    }
    next.set(key, px(chars));
  }
  const same =
    next.size === host.autoWidths.size &&
    [...next].every(([k, v]) => host.autoWidths.get(k) === v);
  if (same) return;
  host.autoWidths.clear();
  for (const [k, v] of next) host.autoWidths.set(k, v);
  host.widthsTick += 1;
}

/** Executes beginResize for WarPivotGrid. */
export function handleBeginResize(host: PivotGridHost, e: PointerEvent, keys: string[]): void {
  e.preventDefault();
  (e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
  const base = new Map(keys.map((k) => [k, host.widthOf(k) ?? 120]));
  host.resizing = { keys, startX: e.clientX, base, moved: false };
}

/** Executes moveResize for WarPivotGrid. */
export function handleMoveResize(host: PivotGridHost, e: PointerEvent): void {
  const r = host.resizing;
  if (!r) return;
  const dx = (e.clientX - r.startX) * (host.direction === 'rtl' ? -1 : 1);
  r.moved = r.moved || dx !== 0;
  host.applyResize(r.keys, r.base, dx);
}

/** Executes endResize for WarPivotGrid. */
export function handleEndResize(host: PivotGridHost): void {
  const r = host.resizing;
  host.resizing = undefined;
  if (!r?.moved) return;
  for (const k of r.keys) {
    const oldWidth = r.base.get(k) ?? 0;
    const newWidth = host.widthOf(k) ?? oldWidth;
    if (newWidth !== oldWidth)
      host.emit('column-resize-end', { columnKey: k, oldWidth, newWidth });
  }
}

/** Executes applyResize for WarPivotGrid. */
export function applyResize(host: PivotGridHost, keys: string[], base: Map<string, number>, dx: number,): void {
  if (keys.length === 1) {
    const key = keys[0] as string;
    host.changeWidth(key, (base.get(key) ?? 120) + dx, base.get(key) ?? 120);
    return;
  }
  if (host.resizeGroupMode === 'leaf') {
    const key = keys[keys.length - 1] as string;
    host.changeWidth(key, (base.get(key) ?? 120) + dx, base.get(key) ?? 120);
    return;
  }
  const total = [...base.values()].reduce((a, b) => a + b, 0) || 1;
  const factor = Math.max(0, total + dx) / total;
  for (const k of keys) {
    const old = base.get(k) ?? 120;
    host.changeWidth(k, old * factor, old);
  }
}

/** Executes changeWidth for WarPivotGrid. */
export function handleChangeWidth(host: PivotGridHost, key: string, width: number, oldWidth: number): void {
  const newWidth = host.clampWidth(width);
  host.manualWidths.set(key, newWidth);
  host.widthsTick += 1;
  host.emit('column-resize', { columnKey: key, oldWidth, newWidth });
}
