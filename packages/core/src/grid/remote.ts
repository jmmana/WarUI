/** A request for the half-open row range [startIndex, endIndex). */
export interface WindowRequest {
  readonly requestId: number;
  /** Inclusive start index. */
  readonly startIndex: number;
  /** Exclusive end index. Always greater than startIndex. */
  readonly endIndex: number;
  /** Aborted when the grid is reset or disposed. */
  readonly signal: AbortSignal;
}

export interface WindowResult<TRow extends object> {
  /** Rows for startIndex, startIndex + 1, and so on. */
  readonly rows: readonly TRow[];
  readonly totalCount?: number;
  /** How to read totalCount. Defaults to 'exact'. 'unknown' ignores totalCount. */
  readonly countKind?: CountKind;
}

export type CountKind = 'exact' | 'estimate' | 'unknown';

export interface TotalCountChanged {
  readonly previous: number | undefined;
  readonly next: number;
  readonly kind: CountKind;
}

export interface RemoteSource<TRow extends object> {
  fetchWindow(
    request: WindowRequest,
  ): WindowResult<TRow> | PromiseLike<WindowResult<TRow>>;
}

export interface RemoteWindowLoaded {
  readonly requestId: number;
  readonly startIndex: number;
  readonly endIndex: number;
  /** Number of rows stored, after ignoring over-delivered rows. */
  readonly rowCount: number;
  readonly totalCount?: number;
}

export interface RemoteWindowFailed {
  readonly requestId: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly error: unknown;
}

/** Returns the scroll height for a row count. The 'scale' strategy compresses it below maxHeight, 'clamp' cuts it. */
export function virtualHeight(
  count: number,
  rowHeight: number,
  maxHeight: number,
  strategy: 'scale' | 'clamp' = 'scale',
): { height: number; scale: number } {
  if (
    !Number.isFinite(count) ||
    count < 0 ||
    !Number.isFinite(rowHeight) ||
    rowHeight <= 0 ||
    !Number.isFinite(maxHeight) ||
    maxHeight <= 0
  )
    throw new RangeError('Invalid virtual height input');
  const logical = count * rowHeight;
  const height = Math.min(logical, maxHeight);
  return {
    height,
    scale: strategy === 'scale' && height > 0 ? logical / height : 1,
  };
}

/** Maps a physical scroll offset to the index of the first row in view. */
export function rowIndexAtScroll(
  scrollTop: number,
  viewportHeight: number,
  count: number,
  rowHeight: number,
  maxHeight: number,
  strategy: 'scale' | 'clamp' = 'scale',
): number {
  if (count <= 0) return 0;
  const { height } = virtualHeight(count, rowHeight, maxHeight, strategy);
  const physicalMax = Math.max(0, height - viewportHeight);
  const top = Math.max(0, Math.min(scrollTop, physicalMax));
  const logicalTop =
    strategy === 'scale' && physicalMax > 0
      ? (top / physicalMax) * Math.max(0, count * rowHeight - viewportHeight)
      : top;
  return Math.min(count - 1, Math.floor(logicalTop / rowHeight));
}

/** aria-rowcount value: total plus header rows when exact, otherwise -1. */
export function ariaRowCount(
  total: number | undefined,
  kind: CountKind,
  headerRows = 1,
): number {
  return kind === 'exact' && total !== undefined ? total + headerRows : -1;
}

/** Computes the window for a visible index range plus a buffer on both sides. */
export function computeWindow(
  firstVisible: number,
  lastVisible: number,
  buffer: number,
  totalCount?: number,
): { startIndex: number; endIndex: number } {
  if (
    !Number.isSafeInteger(firstVisible) ||
    !Number.isSafeInteger(lastVisible) ||
    !Number.isSafeInteger(buffer) ||
    firstVisible < 0 ||
    lastVisible < firstVisible ||
    buffer < 0
  )
    throw new RangeError('Invalid visible range or buffer');
  const startIndex = Math.max(0, firstVisible - buffer);
  let endIndex = lastVisible + 1 + buffer;
  if (totalCount !== undefined) endIndex = Math.min(endIndex, totalCount);
  return { startIndex, endIndex };
}

/** @internal */
export function createRemote<TRow extends object>(
  source: RemoteSource<TRow>,
  hooks: {
    loaded: (payload: RemoteWindowLoaded) => void;
    failed: (payload: RemoteWindowFailed) => void;
    warn: (message: string) => void;
    countChanged: (payload: TotalCountChanged) => void;
  },
) {
  const cache = new Map<number, TRow>();
  const inflight = new Set<number>();
  const failedIdx = new Set<number>();
  const controllers = new Set<AbortController>();
  let total: number | undefined;
  let countKind: CountKind = 'unknown';
  let countRequest = 0;
  let generation = 0;
  let nextId = 0;
  let pending = 0;

  function load(start: number, end: number): void {
    const gen = generation;
    const requestId = ++nextId;
    const controller = new AbortController();
    controllers.add(controller);
    for (let i = start; i < end; i++) {
      inflight.add(i);
      failedIdx.delete(i);
    }
    pending++;
    const release = (): boolean => {
      controllers.delete(controller);
      if (gen !== generation) return false;
      for (let i = start; i < end; i++) inflight.delete(i);
      pending--;
      return true;
    };
    const fail = (error: unknown) => {
      if (!release()) return;
      for (let i = start; i < end; i++) failedIdx.add(i);
      hooks.failed({ requestId, startIndex: start, endIndex: end, error });
    };
    const succeed = (result: WindowResult<TRow>) => {
      try {
        if (!result || !Array.isArray(result.rows))
          throw new TypeError(
            'fetchWindow must resolve to an object with rows.',
          );
        if (!release()) return;
        const requested = end - start;
        let rows = result.rows as readonly TRow[];
        if (rows.length > requested) {
          hooks.warn(
            `fetchWindow returned ${rows.length} rows for a window of ${requested}. Extra rows were ignored.`,
          );
          rows = rows.slice(0, requested);
        }
        const count = result.totalCount;
        const reported = result.countKind ?? 'exact';
        const valid =
          reported !== 'unknown' &&
          typeof count === 'number' &&
          Number.isSafeInteger(count) &&
          count >= 0;
        let now = total;
        let nowKind = countKind;
        if (valid && requestId > countRequest) {
          now = count;
          nowKind = reported;
          countRequest = requestId;
        }
        if (rows.length < requested && (!valid || reported !== 'exact')) {
          now = start + rows.length;
          nowKind = 'exact';
        } else if (
          nowKind === 'estimate' &&
          now !== undefined &&
          start + rows.length > now
        )
          now = start + rows.length;
        const before = total;
        total = now;
        countKind = nowKind;
        if (before !== undefined && now !== undefined && now < before)
          for (const key of [...cache.keys()])
            if (key >= now) cache.delete(key);
        if (now !== undefined && now !== before)
          hooks.countChanged({ previous: before, next: now, kind: nowKind });
        let stored = 0;
        rows.forEach((row, i) => {
          if (total !== undefined && start + i >= total) return;
          cache.set(start + i, row);
          stored++;
        });
        hooks.loaded({
          requestId,
          startIndex: start,
          endIndex: end,
          rowCount: stored,
          ...(total !== undefined && { totalCount: total }),
        });
      } catch (error) {
        if (gen === generation && inflight.has(start)) fail(error);
        else if (gen === generation)
          hooks.failed({
            requestId,
            startIndex: start,
            endIndex: end,
            error,
          });
      }
    };
    let outcome: PromiseLike<WindowResult<TRow>>;
    try {
      outcome = Promise.resolve(
        source.fetchWindow({
          requestId,
          startIndex: start,
          endIndex: end,
          signal: controller.signal,
        }),
      );
    } catch (error) {
      fail(error);
      return;
    }
    void outcome.then(succeed, fail);
  }

  return {
    request(start: number, end: number): void {
      const limit =
        total === undefined || countKind === 'estimate'
          ? end
          : Math.min(end, total);
      const runs: [number, number][] = [];
      let run: number | undefined;
      for (let i = start; i < limit; i++) {
        if (!cache.has(i) && !inflight.has(i)) {
          run ??= i;
        } else if (run !== undefined) {
          runs.push([run, i]);
          run = undefined;
        }
      }
      if (run !== undefined) runs.push([run, limit]);
      for (const [s, e] of runs) load(s, e);
    },
    getRow: (index: number): TRow | undefined => cache.get(index),
    total: (): number | undefined => total,
    kind: (): CountKind => countKind,
    loading: (): boolean => pending > 0,
    loadState: (index: number): 'loading' | 'loaded' | 'error' =>
      cache.has(index) ? 'loaded' : failedIdx.has(index) ? 'error' : 'loading',
    reset(): void {
      generation++;
      for (const controller of controllers) controller.abort();
      controllers.clear();
      cache.clear();
      inflight.clear();
      failedIdx.clear();
      total = undefined;
      countKind = 'unknown';
      countRequest = 0;
      pending = 0;
    },
  };
}
