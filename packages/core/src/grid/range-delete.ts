import { GridConfigError, type GridApi } from './create-grid.js';
import type { CellRange } from './range-selection.js';

/** What happens when a cleared cell belongs to a required column. */
export type RangeDeleteValidation = 'skip-required' | 'block-all' | 'allow';

export interface RangeDeleteColumn {
  readonly id: string;
  /** Value a cleared cell receives: null (default), empty text, or a default. */
  readonly emptyValue?: unknown;
  /** False makes the column read-only for range deletion. Defaults to true. */
  readonly editable?: boolean;
  /** A required column cannot be emptied when `emptyValue` is null, undefined or ''. */
  readonly required?: boolean;
  /** Computed columns are never cleared. Detected from valueGetter or expression when omitted. */
  readonly computed?: boolean;
}

export type RangeSkipReason = 'read-only' | 'computed' | 'required';

export interface RangeSkippedCell {
  readonly rowIndex: number;
  readonly columnIndex: number;
  readonly columnId: string;
  readonly reason: RangeSkipReason;
}

export interface RangeCellChange {
  readonly rowIndex: number;
  readonly columnIndex: number;
  readonly columnId: string;
  readonly value: unknown;
  readonly previous: unknown;
}

/** Payload of `range:beforeClear`. Return false from the callback to cancel. */
export interface RangeBeforeClear {
  readonly cells: readonly RangeCellChange[];
  readonly skipped: readonly RangeSkippedCell[];
}

/** Payload of `range:clear`. */
export interface RangeClear {
  readonly cells: readonly RangeCellChange[];
  readonly skipped: readonly RangeSkippedCell[];
  readonly message: string;
}

export type RangeClearStatus =
  | 'cleared'
  | 'unchanged'
  | 'empty'
  | 'blocked'
  | 'cancelled'
  | 'needs-confirmation';

export interface RangeClearResult {
  readonly status: RangeClearStatus;
  readonly cleared: number;
  readonly skipped: readonly RangeSkippedCell[];
  /** Polite live-region text. */
  readonly message: string;
}

export interface RangeDeleteOptions {
  /** Any object with `getSelectedRanges()`, such as a multi-range selection. */
  readonly selection: { getSelectedRanges(): readonly CellRange[] };
  readonly columns?: readonly RangeDeleteColumn[];
  readonly rangeDelete?: {
    /** Defaults to 'skip-required'. */
    readonly validation?: RangeDeleteValidation;
    /** Clears of more than this many cells need `confirmed: true`. Unset means never. */
    readonly confirmThreshold?: number;
  };
  /**
   * Writes all changes in one go, using visible row indices and column indices.
   * It is also called with the previous values on undo.
   */
  setValues(changes: readonly RangeCellChange[]): void;
  isCellEditable?: (rowIndex: number, columnIndex: number) => boolean;
  /** While true, Delete and Backspace edit text and do not clear the range. */
  isEditing?: () => boolean;
  /** `range:beforeClear`. Return false to cancel. */
  onBeforeClear?: (event: RangeBeforeClear) => void | false;
  /** `range:clear`. */
  onClear?: (event: RangeClear) => void;
  onAnnounce?: (text: string) => void;
}

export interface RangeDelete {
  /** Clears the selected ranges. The write is one grid batch and one undo step. */
  clearRange(options?: { readonly confirmed?: boolean }): RangeClearResult;
  /** Handles Delete and Backspace. Returns undefined when the key was not handled. */
  handleKeydown(event: {
    readonly key: string;
    readonly ctrlKey?: boolean;
    readonly metaKey?: boolean;
    readonly altKey?: boolean;
  }): RangeClearResult | undefined;
  setValidation(validation: RangeDeleteValidation): void;
  setConfirmThreshold(threshold: number | undefined): void;
  getShortcuts(): readonly {
    readonly keys: string;
    readonly description: string;
  }[];
}

const validations: readonly string[] = ['skip-required', 'block-all', 'allow'];
const noValue = (value: unknown) =>
  value === null || value === undefined || value === '';
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

function checkThreshold(value: number | undefined): void {
  if (value !== undefined && (!Number.isSafeInteger(value) || value < 0))
    throw new GridConfigError(
      'rangeDelete.confirmThreshold',
      'expected a non-negative safe integer',
    );
}

function skipSummary(skipped: readonly RangeSkippedCell[]): string {
  if (!skipped.length) return '';
  const parts: string[] = [];
  for (const reason of ['read-only', 'computed', 'required'] as const) {
    const n = skipped.filter((s) => s.reason === reason).length;
    if (n) parts.push(`${n} ${reason}`);
  }
  return `Skipped ${skipped.length} ${plural(skipped.length, 'cell', 'cells')} (${parts.join(', ')}).`;
}

/** Clears every editable cell of the selected ranges to the column's empty value. */
export function createRangeDelete<TRow extends object>(
  api: GridApi<TRow>,
  options: RangeDeleteOptions,
): RangeDelete {
  if (typeof options?.setValues !== 'function')
    throw new GridConfigError('setValues', 'expected a function');
  let validation = options.rangeDelete?.validation ?? 'skip-required';
  if (!validations.includes(validation))
    throw new GridConfigError(
      'rangeDelete.validation',
      'expected "skip-required", "block-all" or "allow"',
    );
  let threshold = options.rangeDelete?.confirmThreshold;
  checkThreshold(threshold);
  const config = new Map((options.columns ?? []).map((c) => [c.id, c]));
  for (const id of config.keys())
    if (!api.getColumns().some((c) => c.id === id))
      throw new GridConfigError('columns', `unknown column "${id}"`);

  if (api.hasCapability('history')) {
    api.registerHistoryHandler<{ changes: readonly RangeCellChange[] }>(
      'range:clear',
      {
        undo: (p) => {
          options.setValues(
            p.changes.map((c) => ({ ...c, value: c.previous })),
          );
        },
        redo: (p) => {
          options.setValues(p.changes);
        },
      },
    );
  }

  const finish = (
    status: RangeClearStatus,
    cleared: number,
    skipped: readonly RangeSkippedCell[],
    message: string,
  ): RangeClearResult => {
    try {
      options.onAnnounce?.(message);
    } catch (error) {
      console.error(error);
    }
    return { status, cleared, skipped, message };
  };

  function clearRange(
    run: { readonly confirmed?: boolean } = {},
  ): RangeClearResult {
    const ranges = options.selection.getSelectedRanges();
    const rows = api.getVisibleRows();
    const columns = api.getColumns();
    const seen = new Set<string>();
    const writes: RangeCellChange[] = [];
    const skipped: RangeSkippedCell[] = [];
    const violations: RangeSkippedCell[] = [];
    let considered = 0;
    for (const range of ranges) {
      const lastRow = Math.min(range.endRow, rows.length - 1);
      const lastColumn = Math.min(range.endColumn, columns.length - 1);
      for (let r = Math.max(0, range.startRow); r <= lastRow; r++) {
        for (let c = Math.max(0, range.startColumn); c <= lastColumn; c++) {
          const key = `${r}:${c}`;
          if (seen.has(key)) continue;
          seen.add(key);
          considered++;
          const column = columns[c];
          const row = rows[r];
          if (!column || row === undefined) continue;
          const cfg = config.get(column.id);
          const at = { rowIndex: r, columnIndex: c, columnId: column.id };
          const computed =
            cfg?.computed ??
            ((column.valueGetter !== undefined ||
              column.expression !== undefined) &&
              column.field === undefined);
          if (computed) {
            skipped.push({ ...at, reason: 'computed' });
            continue;
          }
          if (
            column.utility !== undefined ||
            cfg?.editable === false ||
            options.isCellEditable?.(r, c) === false
          ) {
            skipped.push({ ...at, reason: 'read-only' });
            continue;
          }
          const empty = cfg?.emptyValue ?? null;
          const previous = api.getCellValue(row, column.id);
          if (Object.is(previous, empty)) continue;
          if (cfg?.required && noValue(empty) && validation !== 'allow') {
            const entry = { ...at, reason: 'required' as const };
            violations.push(entry);
            skipped.push(entry);
            continue;
          }
          writes.push({ ...at, value: empty, previous });
        }
      }
    }
    if (!considered) return finish('empty', 0, [], 'No cells selected');
    if (validation === 'block-all' && violations.length) {
      const n = violations.length;
      return finish(
        'blocked',
        0,
        violations,
        `Nothing cleared: ${n} required ${plural(n, 'cell cannot', 'cells cannot')} be emptied.`,
      );
    }
    const summary = skipSummary(skipped);
    if (!writes.length)
      return finish(
        'unchanged',
        0,
        skipped,
        ['Nothing to clear.', summary].filter(Boolean).join(' '),
      );
    if (
      threshold !== undefined &&
      writes.length > threshold &&
      run.confirmed !== true
    )
      return finish(
        'needs-confirmation',
        0,
        skipped,
        `Confirm clearing ${writes.length} cells.`,
      );
    try {
      if (options.onBeforeClear?.({ cells: writes, skipped }) === false)
        return finish('cancelled', 0, skipped, 'Clear cancelled.');
    } catch (error) {
      console.error(error);
    }
    api.batch(() => {
      options.setValues(writes);
      api.recordHistory('range:clear', { changes: writes });
    });
    const message = [
      `Cleared ${writes.length} ${plural(writes.length, 'cell', 'cells')}.`,
      summary,
    ]
      .filter(Boolean)
      .join(' ');
    try {
      options.onClear?.({ cells: writes, skipped, message });
    } catch (error) {
      console.error(error);
    }
    return finish('cleared', writes.length, skipped, message);
  }

  return {
    clearRange,
    handleKeydown(event) {
      if (event.key !== 'Delete' && event.key !== 'Backspace') return undefined;
      if (event.ctrlKey || event.metaKey || event.altKey) return undefined;
      if (options.isEditing?.()) return undefined;
      if (!options.selection.getSelectedRanges().length) return undefined;
      return clearRange();
    },
    setValidation(next) {
      if (!validations.includes(next))
        throw new GridConfigError(
          'rangeDelete.validation',
          'expected "skip-required", "block-all" or "allow"',
        );
      validation = next;
    },
    setConfirmThreshold(next) {
      checkThreshold(next);
      threshold = next;
    },
    getShortcuts: () => [
      {
        keys: 'Delete or Backspace',
        description: 'Clear the editable cells of the selected ranges',
      },
    ],
  };
}
