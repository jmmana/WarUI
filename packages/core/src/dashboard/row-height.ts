/** Smallest row height, in CSS pixels, that ratio mode may produce. */
export const minRowHeight = 1;

/** Row height used in fixed mode when none is given. */
export const defaultRowHeight = 50;

export type RowHeightMode = 'fixed' | 'ratio';

export interface RowHeightConfig {
  /** Default `'fixed'`. */
  rowHeightMode?: RowHeightMode;
  /** Pixel height used in fixed mode. Ignored in ratio mode. */
  rowHeight?: number;
  /** Row height as a multiple of the base column width. Ignored in fixed mode. */
  rowRatio?: number;
}

export interface TrackWidthInput {
  containerWidth: number;
  columns: number;
  gapX: number;
  /** Optional fr weight for each column. Defaults to one fr per column. */
  tracks?: readonly number[];
}

/** Size in pixels of a span of tracks: `span * unit + (span - 1) * gap`. */
export function spanSize(span: number, unit: number, gap: number): number {
  return span * unit + Math.max(0, span - 1) * gap;
}

/**
 * Width of one fr (the base unit track): available width divided by the sum
 * of the fr weights, where available width is the container width minus the
 * horizontal gaps. A container width of 0 (or a non-finite one) gives 0.
 */
export function baseUnitWidth(input: TrackWidthInput): number {
  const { columns, tracks } = input;
  if (!Number.isInteger(columns) || columns < 1) {
    throw new RangeError('columns must be a positive integer');
  }
  let sum = columns;
  if (tracks) {
    if (tracks.length !== columns) {
      throw new RangeError('tracks must have one entry per column');
    }
    sum = 0;
    for (const fr of tracks) {
      if (!Number.isFinite(fr) || fr <= 0) {
        throw new RangeError('track fr values must be positive and finite');
      }
      sum += fr;
    }
  }
  const width = Number.isFinite(input.containerWidth)
    ? Math.max(0, input.containerWidth)
    : 0;
  const gap = Number.isFinite(input.gapX) && input.gapX > 0 ? input.gapX : 0;
  return Math.max(0, width - gap * (columns - 1)) / sum;
}

/**
 * Resolves the pixel row height. Ratio mode returns
 * `baseUnitWidth * rowRatio`, clamped to `minRowHeight`. Fixed mode returns
 * `rowHeight` (also clamped) and never reads `rowRatio`.
 */
export function resolveRowHeight(
  config: RowHeightConfig,
  input: TrackWidthInput,
): number {
  if ((config.rowHeightMode ?? 'fixed') === 'fixed') {
    const height = config.rowHeight ?? defaultRowHeight;
    if (!Number.isFinite(height) || height <= 0) {
      throw new RangeError('rowHeight must be positive and finite');
    }
    return Math.max(minRowHeight, height);
  }
  const ratio = config.rowRatio ?? 1;
  if (!Number.isFinite(ratio) || ratio <= 0) {
    throw new RangeError('rowRatio must be positive and finite');
  }
  return Math.max(minRowHeight, baseUnitWidth(input) * ratio);
}

export interface FrameScheduler<T> {
  /** Stores the latest value and ensures one pending frame callback. */
  schedule(value: T): void;
  cancel(): void;
  readonly pending: boolean;
}

type FrameGlobals = {
  requestAnimationFrame?: (callback: (time: number) => void) => number;
  cancelAnimationFrame?: (handle: number) => void;
};

/**
 * Coalesces calls so `apply` runs at most once per animation frame, with the
 * most recent value. Use it to recalculate geometry on container resize.
 * Without `requestAnimationFrame` (Node, workers), a 16 ms timer stands in.
 */
export function createFrameScheduler<T>(
  apply: (value: T) => void,
  request?: (callback: () => void) => unknown,
  cancelRequest?: (handle: unknown) => void,
): FrameScheduler<T> {
  const globals = globalThis as FrameGlobals;
  const raf = globals.requestAnimationFrame?.bind(globalThis);
  const caf = globals.cancelAnimationFrame?.bind(globalThis);
  const requestFrame =
    request ??
    (raf ? (callback) => raf(() => callback()) : (callback) => setTimeout(callback, 16));
  const cancelFrame =
    cancelRequest ??
    (raf && caf
      ? (handle) => caf(handle as number)
      : (handle) => clearTimeout(handle as Parameters<typeof clearTimeout>[0]));
  let pending = false;
  let handle: unknown;
  let latest: T;
  return {
    schedule(value) {
      latest = value;
      if (pending) return;
      pending = true;
      handle = requestFrame(() => {
        pending = false;
        handle = undefined;
        apply(latest);
      });
    },
    cancel() {
      if (!pending) return;
      pending = false;
      cancelFrame(handle);
      handle = undefined;
    },
    get pending() {
      return pending;
    },
  };
}