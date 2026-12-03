import { GridConfigError, type GridApi } from './create-grid.js';
import type { CellPosition, CellRange } from './range-selection.js';
import {
  detectSeries,
  seriesTypes,
  type Series,
  type SeriesType,
} from './series-detection.js';

export type FillAxis = 'x' | 'y' | 'xy';

export interface FillChange {
  readonly rowIndex: number;
  readonly columnIndex: number;
  readonly previous: unknown;
  readonly next: unknown;
}

export interface FillSkipped {
  readonly rowIndex: number;
  readonly columnIndex: number;
  readonly reason: 'read-only';
}

/** Payload of `fill:start`. */
export interface FillStart {
  readonly source: CellRange;
}

/** Payload of `fill:end`. `target` is the whole outline, source included. */
export interface FillEnd {
  readonly source: CellRange;
  readonly target: CellRange;
  readonly changes: readonly FillChange[];
  readonly skipped: readonly FillSkipped[];
  /** Series detected per lane (column for vertical fills, row for horizontal). */
  readonly series: readonly FillSeries[];
  /** Polite live-region text such as "Filled 12 cells, monthly date series". */
  readonly announcement: string;
}

/** A series continued by a fill. */
export interface FillSeries {
  readonly type: SeriesType;
  readonly description: string;
  readonly lane: number;
}

export interface FillHandleOptions {
  readonly fillHandle?: {
    /** Defaults to false. */
    readonly enabled?: boolean;
    /** Allowed drag axis. Defaults to 'xy' (dominant direction wins). */
    readonly axis?: FillAxis;
    /** Continue detected patterns instead of copying. Defaults to true. */
    readonly seriesDetection?: boolean;
    /** Enabled detectors. Defaults to all. */
    readonly detectors?: readonly SeriesType[];
    /** Locale for weekday and month names. */
    readonly locale?: string;
  };
  /** Current selected ranges, for example from createRangeSelection. */
  readonly getRanges: () => readonly CellRange[];
  /** Writes a value. Called inside one grid batch per fill. */
  readonly setValue: (
    rowIndex: number,
    columnIndex: number,
    value: unknown,
  ) => void;
  /** Reads a value. Defaults to the grid cell value of the visible row. */
  readonly getValue?: (rowIndex: number, columnIndex: number) => unknown;
  /** Cells for which this returns false are skipped and reported. */
  readonly isCellEditable?: (rowIndex: number, columnIndex: number) => boolean;
  readonly onFillStart?: (event: FillStart) => void;
  readonly onFillEnd?: (event: FillEnd) => void;
  /** Fires once per detected series, before `onFillEnd`. */
  readonly onSeriesDetected?: (event: FillSeries) => void;
}

export interface FillHandle {
  isEnabled(): boolean;
  setEnabled(enabled: boolean): void;
  getAxis(): FillAxis;
  isSeriesDetectionEnabled(): boolean;
  setSeriesDetection(enabled: boolean): void;
  setDetectors(detectors: readonly SeriesType[] | undefined): void;
  setLocale(locale: string | undefined): void;
  setAxis(axis: FillAxis): void;
  /** True when enabled and exactly one range is selected. */
  isHandleVisible(): boolean;
  /** Bottom-right cell of the selection, where the handle sits. */
  getHandleCell(): CellPosition | undefined;
  /** Begins a drag. Returns false when the handle is not visible. */
  start(): boolean;
  /** Updates the preview for the pointer cell. Undefined inside the source range. */
  move(cell: CellPosition): CellRange | undefined;
  getPreview(): CellRange | undefined;
  /** Applies the fill as one transaction. Undefined when nothing was filled. */
  end(): FillEnd | undefined;
  cancel(): void;
  /** Reverts the last fill in one batch. */
  undo(): boolean;
  dispose(): void;
}

const axes: readonly string[] = ['x', 'y', 'xy'];
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Copy fill from a drag handle at the corner of a single selected range. */
export function createFillHandle<TRow extends object>(
  api: GridApi<TRow>,
  options: FillHandleOptions,
): FillHandle {
  let enabled = options.fillHandle?.enabled === true;
  let axis: FillAxis = options.fillHandle?.axis ?? 'xy';
  const checkAxis = (value: string) => {
    if (!axes.includes(value))
      throw new GridConfigError('fillHandle.axis', 'expected "x", "y" or "xy"');
  };
  checkAxis(axis);
  let seriesOn = options.fillHandle?.seriesDetection !== false;
  let detectors = options.fillHandle?.detectors;
  let locale = options.fillHandle?.locale;
  const checkDetectors = (value: readonly string[] | undefined) => {
    if (
      value !== undefined &&
      (!Array.isArray(value) ||
        (value as readonly unknown[]).some(
          (d) => !(seriesTypes as readonly unknown[]).includes(d),
        ))
    )
      throw new GridConfigError(
        'fillHandle.detectors',
        `expected an array of ${seriesTypes.join(', ')}`,
      );
  };
  checkDetectors(detectors);
  let source: CellRange | undefined;
  let preview: CellRange | undefined;
  let last: readonly FillChange[] = [];
  let disposed = false;

  const single = (): CellRange | undefined => {
    const ranges = options.getRanges();
    return ranges.length === 1 ? ranges[0] : undefined;
  };
  const read = (r: number, c: number): unknown => {
    if (options.getValue) return options.getValue(r, c);
    const row = api.getVisibleRows()[r];
    const column = api.getColumns()[c];
    return row === undefined || !column
      ? undefined
      : api.getCellValue(row, column.id);
  };
  const visible = () => enabled && !disposed && single() !== undefined;

  const controller: FillHandle = {
    isEnabled: () => enabled,
    setEnabled(value) {
      enabled = value;
      if (!value) controller.cancel();
    },
    getAxis: () => axis,
    isSeriesDetectionEnabled: () => seriesOn,
    setSeriesDetection(value) {
      seriesOn = value;
    },
    setDetectors(value) {
      checkDetectors(value);
      detectors = value;
    },
    setLocale(value) {
      locale = value;
    },
    setAxis(value) {
      checkAxis(value);
      axis = value;
    },
    isHandleVisible: visible,
    getHandleCell() {
      const range = visible() ? single() : undefined;
      return range && { rowIndex: range.endRow, columnIndex: range.endColumn };
    },
    start() {
      if (!visible()) return false;
      source = { ...(single() as CellRange) };
      preview = undefined;
      options.onFillStart?.({ source: { ...source } });
      return true;
    },
    move(cell) {
      if (!source) return undefined;
      const rows = api.getVisibleRows().length;
      const cols = api.getColumns().length;
      if (!rows || !cols) return undefined;
      const row = Math.max(0, Math.min(rows - 1, cell.rowIndex));
      const col = Math.max(0, Math.min(cols - 1, cell.columnIndex));
      const dr =
        row > source.endRow
          ? row - source.endRow
          : row < source.startRow
            ? row - source.startRow
            : 0;
      const dc =
        col > source.endColumn
          ? col - source.endColumn
          : col < source.startColumn
            ? col - source.startColumn
            : 0;
      let dir: 'x' | 'y' | undefined;
      if (axis === 'x') dir = dc ? 'x' : undefined;
      else if (axis === 'y') dir = dr ? 'y' : undefined;
      else dir = Math.abs(dc) > Math.abs(dr) ? 'x' : dr ? 'y' : undefined;
      preview =
        dir === 'y'
          ? {
              ...source,
              startRow: Math.min(source.startRow, row),
              endRow: Math.max(source.endRow, row),
            }
          : dir === 'x'
            ? {
                ...source,
                startColumn: Math.min(source.startColumn, col),
                endColumn: Math.max(source.endColumn, col),
              }
            : undefined;
      return preview && { ...preview };
    },
    getPreview: () => preview && { ...preview },
    end() {
      const from = source;
      const target = preview;
      source = undefined;
      preview = undefined;
      if (!from || !target || disposed) return undefined;
      const height = from.endRow - from.startRow + 1;
      const width = from.endColumn - from.startColumn + 1;
      const changes: FillChange[] = [];
      const skipped: FillSkipped[] = [];
      const writes: [number, number, unknown][] = [];
      const down = target.endRow > from.endRow;
      const up = target.startRow < from.startRow;
      const right = target.endColumn > from.endColumn;
      const left = target.startColumn < from.startColumn;
      const lanes = new Map<number, Series | undefined>();
      const found: FillSeries[] = [];
      const copyAt = (r: number, c: number): unknown =>
        read(
          from.startRow + mod(r - from.startRow, height),
          from.startColumn + mod(c - from.startColumn, width),
        );
      const pick = (r: number, c: number): unknown => {
        if (!seriesOn || !(down || up || left || right)) return copyAt(r, c);
        const vertical = down || up;
        const lane = vertical ? c : r;
        if (!lanes.has(lane)) {
          const src: unknown[] = [];
          if (vertical)
            for (let i = from.startRow; i <= from.endRow; i++)
              src.push(read(i, lane));
          else
            for (let i = from.startColumn; i <= from.endColumn; i++)
              src.push(read(lane, i));
          if (up || left) src.reverse();
          const s = detectSeries(src, {
            ...(locale !== undefined && { locale }),
            ...(detectors !== undefined && { detectors }),
          });
          lanes.set(lane, s);
          if (s) found.push({ type: s.type, description: s.description, lane });
        }
        const s = lanes.get(lane);
        if (!s) return copyAt(r, c);
        const k = vertical
          ? down
            ? r - from.endRow
            : from.startRow - r
          : right
            ? c - from.endColumn
            : from.startColumn - c;
        return s.at(k);
      };
      for (let r = target.startRow; r <= target.endRow; r++)
        for (let c = target.startColumn; c <= target.endColumn; c++) {
          if (
            r >= from.startRow &&
            r <= from.endRow &&
            c >= from.startColumn &&
            c <= from.endColumn
          )
            continue;
          if (options.isCellEditable?.(r, c) === false) {
            skipped.push({ rowIndex: r, columnIndex: c, reason: 'read-only' });
            continue;
          }
          const next = pick(r, c);
          changes.push({
            rowIndex: r,
            columnIndex: c,
            previous: read(r, c),
            next,
          });
          writes.push([r, c, next]);
        }
      if (writes.length)
        api.batch(() => {
          for (const [r, c, v] of writes) options.setValue(r, c, v);
        });
      last = changes;
      const event: FillEnd = {
        source: { ...from },
        target: { ...target },
        changes,
        skipped,
        series: found,
        announcement: `Filled ${changes.length} cells${
          new Set(found.map((f) => f.description)).size === 1
            ? `, ${found[0]?.description ?? ''}`
            : ''
        }`,
      };
      for (const s of found) options.onSeriesDetected?.(s);
      options.onFillEnd?.(event);
      return event;
    },
    cancel() {
      source = undefined;
      preview = undefined;
    },
    undo() {
      const changes = last;
      if (!changes.length) return false;
      last = [];
      api.batch(() => {
        for (const ch of changes)
          options.setValue(ch.rowIndex, ch.columnIndex, ch.previous);
      });
      return true;
    },
    dispose() {
      disposed = true;
      source = undefined;
      preview = undefined;
      last = [];
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
