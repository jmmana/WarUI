import { GridConfigError, type GridApi } from './create-grid.js';
import { aggregateGroup } from './aggregation.js';
import type { CellRange } from './range-selection.js';

export type StatusAggregate = 'sum' | 'avg' | 'min' | 'max' | 'count';
export type StatusBarPosition = 'top' | 'bottom';

/** Aggregates in display order. */
export const statusAggregateIds: readonly StatusAggregate[] = Object.freeze([
  'sum',
  'avg',
  'min',
  'max',
  'count',
]);

const labels: Readonly<Record<StatusAggregate, string>> = {
  sum: 'Sum',
  avg: 'Average',
  min: 'Min',
  max: 'Max',
  count: 'Count',
};

export interface StatusBarConfig {
  /** Defaults to true. */
  readonly enabled?: boolean;
  /** Aggregates to show. Defaults to all five. */
  readonly aggregates?: readonly StatusAggregate[];
  /** Hint for renderers. Defaults to 'bottom'. */
  readonly position?: StatusBarPosition;
  /** Count cells covered by several ranges once. Defaults to true. */
  readonly dedupe?: boolean;
  /** Delay of the live-region announcement in ms. Defaults to 300. */
  readonly debounceMs?: number;
}

/** Anything with `getSelectedRanges()`, such as a multi-range selection. */
export interface StatusBarSelectionSource {
  getSelectedRanges(): readonly CellRange[];
}

export interface SelectionAggregates {
  /** Selected cells (after dedupe when it is on). */
  readonly cells: number;
  /** Non-empty cells. */
  readonly count: number;
  /** Finite numeric cells. */
  readonly numericCount: number;
  readonly sum: number | undefined;
  readonly avg: number | undefined;
  readonly min: number | undefined;
  readonly max: number | undefined;
  /** False when fewer than 2 cells are selected. */
  readonly visible: boolean;
}

export interface StatusBarItem {
  readonly id: StatusAggregate;
  readonly label: string;
  readonly text: string;
}

export interface StatusBarOptions {
  readonly selection: StatusBarSelectionSource;
  readonly statusBar?: StatusBarConfig;
  /** Fires once per change of the aggregates (`selection:aggregatesChange`). */
  readonly onAggregatesChange?: (aggregates: SelectionAggregates) => void;
  /** Debounced polite announcement text. */
  readonly onAnnounce?: (text: string) => void;
}

export interface StatusBarRenderOptions {
  readonly className?: string;
  readonly itemClassName?: string;
}

export interface StatusBar {
  /** Computes the aggregates of the current selection now. */
  getSelectionAggregates(): SelectionAggregates;
  /** Visible labelled values, empty when disabled or fewer than 2 cells are selected. */
  getDisplay(): readonly StatusBarItem[];
  getAnnouncement(): string;
  /** Recomputes. Call it after the selection changes. Data changes are tracked automatically. */
  refresh(): void;
  isEnabled(): boolean;
  setEnabled(enabled: boolean): void;
  getAggregates(): readonly StatusAggregate[];
  setAggregates(aggregates: readonly StatusAggregate[]): void;
  getPosition(): StatusBarPosition;
  setPosition(position: StatusBarPosition): void;
  isDedupe(): boolean;
  setDedupe(dedupe: boolean): void;
  /** Renders a role=status bar plus a hidden polite live region. Returns the wrapper and a release function. */
  render(
    container: HTMLElement,
    options?: StatusBarRenderOptions,
  ): { readonly element: HTMLElement; release(): void };
  dispose(): void;
}

const isBlank = (value: unknown): boolean =>
  value === null ||
  value === undefined ||
  (typeof value === 'string' && value.trim() === '');

const plain = (value: number | undefined): number | undefined =>
  value === undefined ? undefined : value + 0;

/**
 * Aggregates over cell ranges (zero-based, inclusive). Count includes every
 * non-empty cell, numeric aggregates use finite numbers only. Raw values are
 * read through `getValue`; sums are compensated.
 */
export function computeSelectionAggregates(
  ranges: readonly CellRange[],
  getValue: (rowIndex: number, columnIndex: number) => unknown,
  options: {
    readonly rowCount: number;
    readonly columnCount: number;
    readonly dedupe?: boolean;
  },
): SelectionAggregates {
  const seen = options.dedupe === false ? undefined : new Set<number>();
  const numbers: number[] = [];
  let cells = 0;
  let count = 0;
  for (const range of ranges) {
    const r0 = Math.max(0, range.startRow);
    const r1 = Math.min(options.rowCount - 1, range.endRow);
    const c0 = Math.max(0, range.startColumn);
    const c1 = Math.min(options.columnCount - 1, range.endColumn);
    for (let row = r0; row <= r1; row++) {
      for (let col = c0; col <= c1; col++) {
        if (seen) {
          const key = row * options.columnCount + col;
          if (seen.has(key)) continue;
          seen.add(key);
        }
        cells++;
        const value = getValue(row, col);
        if (isBlank(value)) continue;
        count++;
        if (typeof value === 'number' && Number.isFinite(value))
          numbers.push(value);
      }
    }
  }
  let min: number | undefined;
  let max: number | undefined;
  for (const n of numbers) {
    if (min === undefined || n < min) min = n;
    if (max === undefined || n > max) max = n;
  }
  const id = (n: number) => n;
  return {
    cells,
    count,
    numericCount: numbers.length,
    sum: plain(aggregateGroup(numbers, 'sum', id)),
    avg: plain(aggregateGroup(numbers, 'avg', id)),
    min: plain(min),
    max: plain(max),
    visible: cells >= 2,
  };
}

const formatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 10,
  useGrouping: false,
});

const hiddenCss =
  'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';

function checkAggregates(
  value: readonly StatusAggregate[],
): readonly StatusAggregate[] {
  if (!Array.isArray(value))
    throw new GridConfigError('statusBar.aggregates', 'expected an array');
  const list: readonly unknown[] = value;
  for (const id of list)
    if (!statusAggregateIds.some((known) => known === id))
      throw new GridConfigError(
        'statusBar.aggregates',
        `unknown aggregate "${String(id)}"`,
      );
  return statusAggregateIds.filter((id) => list.includes(id));
}

function checkPosition(value: unknown): StatusBarPosition {
  if (value !== 'top' && value !== 'bottom')
    throw new GridConfigError(
      'statusBar.position',
      'expected "top" or "bottom"',
    );
  return value;
}

/** Status bar with Sum, Average, Min, Max and Count for the selected cells. */
export function createStatusBar<TRow extends object>(
  api: GridApi<TRow>,
  options: StatusBarOptions,
): StatusBar {
  if (typeof options?.selection?.getSelectedRanges !== 'function')
    throw new GridConfigError('selection', 'expected getSelectedRanges()');
  const cfg = options.statusBar ?? {};
  let enabled = cfg.enabled !== false;
  let aggregates = checkAggregates(cfg.aggregates ?? statusAggregateIds);
  let position = checkPosition(cfg.position ?? 'bottom');
  let dedupe = cfg.dedupe !== false;
  const debounceMs = cfg.debounceMs ?? 300;
  if (!Number.isFinite(debounceMs) || debounceMs < 0)
    throw new GridConfigError(
      'statusBar.debounceMs',
      'expected a non-negative number',
    );
  let disposed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const sinks = new Set<{ paint(): void; live(text: string): void }>();

  const read = (): SelectionAggregates => {
    const rows = api.getVisibleRows();
    const cols = api.getColumns();
    return computeSelectionAggregates(
      options.selection.getSelectedRanges(),
      (r, c) => {
        const row = rows[r];
        const col = cols[c];
        return row === undefined || col === undefined
          ? undefined
          : api.getCellValue(row, col.id);
      },
      { rowCount: rows.length, columnCount: cols.length, dedupe },
    );
  };
  const display = (result: SelectionAggregates): StatusBarItem[] => {
    if (!enabled || !result.visible) return [];
    const items: StatusBarItem[] = [];
    for (const id of aggregates) {
      const value = id === 'count' ? result.count : result[id];
      if (value === undefined) continue;
      items.push({ id, label: labels[id], text: formatter.format(value) });
    }
    return items;
  };
  let last = read();
  let lastKey = JSON.stringify(last);
  const announcement = (): string => {
    const items = display(last);
    if (!items.length) return '';
    return `${last.cells} cells selected. ${items.map((i) => `${i.label} ${i.text}`).join(', ')}`;
  };
  const schedule = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      if (disposed) return;
      const text = announcement();
      try {
        options.onAnnounce?.(text);
      } catch (error) {
        console.error(error);
      }
      for (const sink of sinks) sink.live(text);
    }, debounceMs);
  };
  const update = (force: boolean) => {
    if (disposed || api.isDisposed()) return;
    const next = read();
    const key = JSON.stringify(next);
    const changed = key !== lastKey;
    last = next;
    lastKey = key;
    if (!changed && !force) return;
    for (const sink of sinks) sink.paint();
    if (changed) {
      try {
        options.onAggregatesChange?.(next);
      } catch (error) {
        console.error(error);
      }
    }
    schedule();
  };
  const off = api.subscribe(
    (s) => s.version,
    () => update(false),
  );

  const bar: StatusBar = {
    getSelectionAggregates: read,
    getDisplay: () => display(read()),
    getAnnouncement: announcement,
    refresh: () => update(false),
    isEnabled: () => enabled,
    setEnabled(value) {
      enabled = value;
      update(true);
    },
    getAggregates: () => aggregates,
    setAggregates(value) {
      aggregates = checkAggregates(value);
      update(true);
    },
    getPosition: () => position,
    setPosition(value) {
      position = checkPosition(value);
      update(true);
    },
    isDedupe: () => dedupe,
    setDedupe(value) {
      dedupe = value;
      update(true);
    },
    render(container, renderOptions = {}) {
      const doc = container.ownerDocument;
      const wrap = doc.createElement('div');
      wrap.setAttribute('data-war-status-bar', '');
      const region = doc.createElement('div');
      region.setAttribute('role', 'status');
      region.setAttribute('aria-label', 'Selection aggregates');
      region.setAttribute('aria-live', 'off');
      if (renderOptions.className) region.className = renderOptions.className;
      const live = doc.createElement('div');
      live.setAttribute('aria-live', 'polite');
      live.style.cssText = hiddenCss;
      wrap.append(region, live);
      container.append(wrap);
      const sink = {
        paint() {
          wrap.hidden = !enabled;
          wrap.dataset.position = position;
          region.replaceChildren();
          const items = display(last);
          if (!enabled) return;
          if (!last.visible) {
            const hint = doc.createElement('span');
            if (renderOptions.itemClassName)
              hint.className = renderOptions.itemClassName;
            hint.textContent = 'Select 2 or more cells to see aggregates';
            region.append(hint);
            return;
          }
          for (const item of items) {
            const span = doc.createElement('span');
            if (renderOptions.itemClassName)
              span.className = renderOptions.itemClassName;
            span.dataset.aggregate = item.id;
            span.textContent = `${item.label}: ${item.text}`;
            region.append(span);
          }
        },
        live(text: string) {
          live.textContent = text;
        },
      };
      sinks.add(sink);
      sink.paint();
      return {
        element: wrap,
        release() {
          sinks.delete(sink);
          wrap.remove();
        },
      };
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      off();
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      sinks.clear();
    },
  };
  api.onDispose(() => bar.dispose());
  return bar;
}
