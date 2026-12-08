/** A request for the half-open row range [startIndex, endIndex). */
export interface WindowRequest {
  readonly requestId: number;
  /** Inclusive start index. */
  readonly startIndex: number;
  /** Exclusive end index. Always greater than startIndex. */
  readonly endIndex: number;
  /** Aborted when the grid is reset or disposed. */
  readonly signal: AbortSignal;
  /** Cursor returned as nextCursor by the previous block. Absent for the first block. */
  readonly cursor?: unknown;
  /** `visible` for rows in view, `prefetch` for blocks fetched ahead of the viewport. */
  readonly priority?: 'visible' | 'prefetch';
}

export interface WindowResult<TRow extends object> {
  /** Rows for startIndex, startIndex + 1, and so on. */
  readonly rows: readonly TRow[];
  readonly totalCount?: number;
  /** How to read totalCount. Defaults to 'exact'. 'unknown' ignores totalCount. */
  readonly countKind?: CountKind;
  /** Marks this block as the last one, which fixes the total count. */
  readonly isLastBlock?: boolean;
  /** Cursor to pass in the request of the following block. */
  readonly nextCursor?: unknown;
}

export type CountKind = 'exact' | 'estimate' | 'unknown';

export interface TotalCountChanged {
  readonly previous: number | undefined;
  readonly next: number;
  readonly kind: CountKind;
}

export interface EndOfDataReached {
  readonly totalCount: number;
}

export type EvictionPolicy = 'lru' | 'distance';

/** Why a request was aborted. */
export type CancelReason =
  | 'outOfRange'
  | 'modelChanged'
  | 'evicted'
  | 'destroyed'
  | 'manual'
  | 'superseded';

export interface RequestCancelled {
  readonly requestId: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly reason: CancelReason;
}

/** `visible` refetches the viewport and marks the rest stale, `all` refetches every loaded block, `purge` clears the cache. */
export type RefreshMode = 'visible' | 'all' | 'purge';

/** What a refreshing row shows: its old values or a placeholder. */
export type RefreshDisplay = 'staleWhileRevalidate' | 'placeholders';

export interface RefreshOptions {
  /** Defaults to 'visible'. */
  readonly mode?: RefreshMode;
  /** Defaults to the `refreshDisplay` grid option. */
  readonly display?: RefreshDisplay;
}

export interface InvalidateOptions {
  readonly display?: RefreshDisplay;
}

export interface RemoteRefreshed {
  readonly mode: RefreshMode;
  readonly display: RefreshDisplay;
  /** Number of coalesced refreshRemote calls. */
  readonly calls: number;
}

/** Where a remembered focus position resolves to after a reload. */
export interface RemoteFocusRestore {
  readonly index: number;
  readonly columnId: string;
  readonly id: string | undefined;
  /** `id` when the row is loaded again, otherwise `index`. */
  readonly by: 'id' | 'index';
}

export interface BlockInfo {
  readonly index: number;
  readonly startIndex: number;
  readonly endIndex: number;
}

export interface BlockFailed extends BlockInfo {
  readonly blockIndex: number;
  readonly error: unknown;
}

export interface BlockEvicted extends BlockInfo {
  readonly policy: EvictionPolicy;
}

export interface CacheBlockInfo extends BlockInfo {
  readonly state: 'loaded' | 'loading';
  /** Logical access counter. Larger means more recent. */
  readonly lastAccess: number;
  readonly protected: boolean;
  /** True when the block was invalidated and has not been refetched yet. */
  readonly stale: boolean;
}

export interface CacheState {
  readonly blockSize: number | undefined;
  readonly maxCachedBlocks: number | undefined;
  readonly evictionPolicy: EvictionPolicy;
  readonly blocks: readonly CacheBlockInfo[];
}

export interface RemoteSource<TRow extends object> {
  /** Optional: maps a group path to the row range [startIndex, endIndex) it covers. */
  groupRange?(
    path: readonly string[],
  ): { startIndex: number; endIndex: number } | undefined;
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

export type PrefetchDirection = 'down' | 'up';

export interface PrefetchIssued {
  readonly requestId: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly blockIndex: number;
  readonly direction: PrefetchDirection;
}

export interface RetryOptions {
  /** Retries after the first attempt. 0 disables retry. Defaults to 0. */
  readonly maxAttempts?: number;
  /** Defaults to 200. */
  readonly baseDelayMs?: number;
  /** Defaults to 5000. */
  readonly maxDelayMs?: number;
  /** Equal jitter: the delay becomes a random value in [delay/2, delay]. Defaults to true. */
  readonly jitter?: boolean;
  /** Decides whether an error is retried. Defaults to `defaultIsRetryable`. */
  readonly isRetryable?: (error: unknown) => boolean;
  /** Random source in [0, 1) for jitter, for deterministic tests. */
  readonly random?: () => number;
}

export interface RequestRetry {
  readonly requestId: number;
  readonly startIndex: number;
  readonly endIndex: number;
  /** Number of the attempt that is about to run. The first retry is attempt 2. */
  readonly attempt: number;
  readonly delayMs: number;
  readonly error: unknown;
}

/** Abort errors and HTTP 4xx (except 408 and 429) are not retried; everything else is. */
export function defaultIsRetryable(error: unknown): boolean {
  const e = error as { name?: unknown; status?: unknown } | null | undefined;
  if (e?.name === 'AbortError') return false;
  const status = e?.status;
  if (typeof status === 'number') {
    if (status === 408 || status === 429) return true;
    if (status >= 400 && status < 500) return false;
  }
  return true;
}

/**
 * Delay before attempt n: min(maxDelayMs, baseDelayMs * 2^(n-1)), then jitter.
 * A finite non-negative `retryAfterMs` on the error takes precedence.
 */
export function retryDelay(
  attempt: number,
  baseDelayMs = 200,
  maxDelayMs = 5000,
  jitter = true,
  random: () => number = Math.random,
  error?: unknown,
): number {
  const hinted = (error as { retryAfterMs?: unknown } | null | undefined)
    ?.retryAfterMs;
  if (typeof hinted === 'number' && Number.isFinite(hinted) && hinted >= 0)
    return hinted;
  const raw = Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
  return jitter ? raw / 2 + (random() * raw) / 2 : raw;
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
    ended: (payload: EndOfDataReached) => void;
    blockSize?: number;
    maxCachedBlocks?: number;
    evictionPolicy?: EvictionPolicy;
    protectBlock?: (info: BlockInfo) => boolean;
    evicted?: (payload: BlockEvicted) => void;
    getId?: (row: TRow, index: number) => string | undefined;
    cancelled?: (payload: RequestCancelled) => void;
    cancelOutOfRange?: boolean;
    prefetchBlocks?: number;
    prefetchDirectionAware?: boolean;
    prefetchIssued?: (payload: PrefetchIssued) => void;
    retry?: RetryOptions;
    retried?: (payload: RequestRetry) => void;
    blockFailed?: (payload: BlockFailed) => void;
  },
) {
  const cache = new Map<number, TRow>();
  const ids = new Map<string, number>();
  const idAt = new Map<number, string>();
  function dropId(i: number): void {
    const id = idAt.get(i);
    if (id === undefined) return;
    idAt.delete(i);
    if (ids.get(id) === i) ids.delete(id);
  }
  function dropRow(i: number): void {
    cache.delete(i);
    dropId(i);
  }
  function store(i: number, row: TRow): void {
    dropId(i);
    cache.set(i, row);
    let id: string | undefined;
    try {
      id = hooks.getId?.(row, i);
    } catch {
      id = undefined;
    }
    if (hooks.getId && id === undefined)
      hooks.warn(
        `invalidRowId: getRowId returned no id for the row at index ${i}. Index identity is used for it.`,
      );
    id ??= String(i);
    const first = ids.get(id);
    if (first !== undefined && first !== i) {
      hooks.warn(
        `duplicateRowId: id "${id}" at index ${i} duplicates index ${first}. The first occurrence is kept.`,
      );
      return;
    }
    ids.set(id, i);
    idAt.set(i, id);
  }
  const inflight = new Set<number>();
  const failedIdx = new Set<number>();
  const failedErr = new Map<number, unknown>();
  interface Pending {
    readonly requestId: number;
    readonly start: number;
    readonly end: number;
    readonly block: number | undefined;
    readonly priority: 'visible' | 'prefetch';
    cancel(reason: CancelReason): void;
  }
  const active = new Set<Pending>();
  let suppressCancel = false;
  const prefetchQueue: number[] = [];
  let lastStart = -1;
  let prefetchDir: PrefetchDirection = 'down';
  function cancelActive(reason: CancelReason): void {
    for (const p of [...active]) p.cancel(reason);
  }
  let total: number | undefined;
  let countKind: CountKind = 'unknown';
  let countRequest = 0;
  let generation = 0;
  let nextId = 0;
  let pending = 0;
  const blockSize = hooks.blockSize;
  const blocksDone = new Set<number>();
  const blockInflight = new Set<number>();
  const cursors = new Map<number, unknown>();
  let cursorMode = false;
  let nextBlock = 0;
  let wanted = -1;
  let ended = false;
  let highest = 0;
  let deferred: [number, number] | undefined;
  const access = new Map<number, number>();
  let tick = 0;
  let modeKnown = false;
  let viewStart = -1;
  let viewEnd = -1;
  let warnedLimit = false;
  let staleRanges: [number, number][] = [];
  function staleIn(start: number, end: number): boolean {
    return staleRanges.some(([a, b]) => a < end && b > start);
  }
  function markStale(start: number, end: number): void {
    staleRanges.push([start, end]);
  }
  function clearStale(start: number, end: number): void {
    const next: [number, number][] = [];
    for (const [a, b] of staleRanges) {
      if (end <= a || start >= b) next.push([a, b]);
      else {
        if (a < start) next.push([a, start]);
        if (b > end) next.push([end, b]);
      }
    }
    staleRanges = next;
  }
  function supersede(): void {
    prefetchQueue.length = 0;
    cancelActive('superseded');
    generation++;
    inflight.clear();
    blockInflight.clear();
    pending = 0;
    deferred = undefined;
    wanted = -1;
  }
  function drop(start: number, end: number): void {
    let from = start;
    let to = end;
    if (blockSize !== undefined) {
      for (const b of [...blocksDone]) {
        const info = blockInfo(b);
        if (info.startIndex < end && info.endIndex > start) {
          blocksDone.delete(b);
          access.delete(b);
          from = Math.min(from, info.startIndex);
          to = Math.max(to, info.endIndex);
        }
      }
    }
    for (const i of [...cache.keys()]) if (i >= from && i < to) dropRow(i);
  }
  const policy: EvictionPolicy = hooks.evictionPolicy ?? 'lru';
  const blockInfo = (b: number): BlockInfo => {
    const size = blockSize as number;
    return { index: b, startIndex: b * size, endIndex: (b + 1) * size };
  };
  const isProtected = (b: number): boolean => {
    const info = blockInfo(b);
    if (info.startIndex < viewEnd && info.endIndex > viewStart) return true;
    if (hooks.protectBlock) {
      try {
        return !!hooks.protectBlock(info);
      } catch {
        return false;
      }
    }
    return false;
  };
  function enforce(): void {
    const max = hooks.maxCachedBlocks;
    const size = blockSize;
    if (max === undefined || size === undefined || cursorMode) return;
    for (;;) {
      const candidates = [...blocksDone].filter((b) => !isProtected(b));
      if (candidates.length <= max) return;
      const center = (viewStart + viewEnd) / 2 / size;
      let victim = candidates[0] as number;
      for (const b of candidates) {
        const better =
          policy === 'lru'
            ? (access.get(b) ?? 0) < (access.get(victim) ?? 0)
            : Math.abs(b + 0.5 - center) > Math.abs(victim + 0.5 - center) ||
              (Math.abs(b + 0.5 - center) === Math.abs(victim + 0.5 - center) &&
                (access.get(b) ?? 0) < (access.get(victim) ?? 0));
        if (better) victim = b;
      }
      const info = blockInfo(victim);
      for (let i = info.startIndex; i < info.endIndex; i++) {
        dropRow(i);
        failedIdx.delete(i);
      }
      blocksDone.delete(victim);
      access.delete(victim);
      hooks.evicted?.({ ...info, policy });
    }
  }

  function load(
    start: number,
    end: number,
    cursor?: unknown,
    priority: 'visible' | 'prefetch' = 'visible',
  ): void {
    const block = blockSize === undefined ? undefined : start / blockSize;
    const gen = generation;
    const requestId = ++nextId;
    const controller = new AbortController();
    let done = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const entry: Pending = {
      requestId,
      start,
      end,
      block,
      priority,
      cancel(reason) {
        if (done) return;
        done = true;
        if (retryTimer !== undefined) clearTimeout(retryTimer);
        retryTimer = undefined;
        active.delete(entry);
        controller.abort();
        for (let i = start; i < end; i++) inflight.delete(i);
        if (block !== undefined) blockInflight.delete(block);
        pending = Math.max(0, pending - 1);
        hooks.cancelled?.({
          requestId,
          startIndex: start,
          endIndex: end,
          reason,
        });
      },
    };
    active.add(entry);
    for (let i = start; i < end; i++) {
      inflight.add(i);
      failedIdx.delete(i);
    }
    pending++;
    if (block !== undefined) failedErr.delete(block);
    if (block !== undefined) blockInflight.add(block);
    if (priority === 'prefetch' && block !== undefined)
      hooks.prefetchIssued?.({
        requestId,
        startIndex: start,
        endIndex: end,
        blockIndex: block,
        direction: prefetchDir,
      });
    const release = (): boolean => {
      if (done) return false;
      done = true;
      active.delete(entry);
      if (gen !== generation) return false;
      if (block !== undefined) blockInflight.delete(block);
      for (let i = start; i < end; i++) inflight.delete(i);
      pending--;
      return true;
    };
    const fail = (error: unknown) => {
      if (done) return;
      if ((error as { name?: unknown } | null)?.name === 'AbortError') {
        release();
        return;
      }
      if (!release()) return;
      for (let i = start; i < end; i++) failedIdx.add(i);
      wanted = -1;
      deferred = undefined;
      if (block !== undefined) failedErr.set(block, error);
      hooks.failed({ requestId, startIndex: start, endIndex: end, error });
      if (block !== undefined)
        hooks.blockFailed?.({
          blockIndex: block,
          index: block,
          startIndex: start,
          endIndex: end,
          error,
        });
      drainPrefetch();
    };
    const succeed = (result: WindowResult<TRow>) => {
      if (done) return;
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
        const endHit =
          (rows.length < requested && (!valid || reported !== 'exact')) ||
          result.isLastBlock === true;
        if (endHit) {
          now =
            ended && total !== undefined
              ? Math.min(total, start + rows.length)
              : start + rows.length;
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
          for (const key of [...cache.keys()]) if (key >= now) dropRow(key);
        if (now !== undefined && now !== before)
          hooks.countChanged({ previous: before, next: now, kind: nowKind });
        clearStale(start, end);
        for (let i = start + rows.length; i < end; i++) dropRow(i);
        let stored = 0;
        rows.forEach((row, i) => {
          if (total !== undefined && start + i >= total) return;
          store(start + i, row);
          highest = Math.max(highest, start + i + 1);
          stored++;
        });
        if (block !== undefined) {
          // Mark the block as cached before listeners read getCacheState().
          blocksDone.add(block);
          modeKnown = true;
          access.set(block, ++tick);
        }
        hooks.loaded({
          requestId,
          startIndex: start,
          endIndex: end,
          rowCount: stored,
          ...(total !== undefined && { totalCount: total }),
        });
        if (endHit && !ended) {
          ended = true;
          hooks.ended({ totalCount: total ?? 0 });
        }
        if (block !== undefined) {
          blocksDone.add(block);
          modeKnown = true;
          access.set(block, ++tick);
          cursors.set(block, result.nextCursor);
          if (result.nextCursor !== undefined) cursorMode = true;
          while (blocksDone.has(nextBlock)) nextBlock++;
          enforce();
          const queued = deferred;
          if (queued && modeKnown) {
            deferred = undefined;
            requestBlocks(queued[0], queued[1]);
          } else pump();
          drainPrefetch();
        }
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
    const retryCfg = hooks.retry;
    const maxRetries = Math.max(0, retryCfg?.maxAttempts ?? 0);
    let attemptNo = 1;
    const handleFailure = (error: unknown) => {
      if (done) return;
      let retryable = false;
      if (
        gen === generation &&
        !controller.signal.aborted &&
        attemptNo <= maxRetries
      ) {
        try {
          retryable = (retryCfg?.isRetryable ?? defaultIsRetryable)(error);
        } catch {
          retryable = false;
        }
      }
      if (!retryable) {
        fail(error);
        return;
      }
      attemptNo++;
      const delayMs = retryDelay(
        attemptNo,
        retryCfg?.baseDelayMs,
        retryCfg?.maxDelayMs,
        retryCfg?.jitter,
        retryCfg?.random,
        error,
      );
      hooks.retried?.({
        requestId,
        startIndex: start,
        endIndex: end,
        attempt: attemptNo,
        delayMs,
        error,
      });
      retryTimer = setTimeout(() => {
        retryTimer = undefined;
        if (done || controller.signal.aborted || gen !== generation) return;
        run();
      }, delayMs);
    };
    const run = () => {
      let outcome: PromiseLike<WindowResult<TRow>>;
      try {
        outcome = Promise.resolve(
          source.fetchWindow({
            requestId,
            startIndex: start,
            endIndex: end,
            signal: controller.signal,
            ...(cursor !== undefined && { cursor }),
            priority,
          }),
        );
      } catch (error) {
        handleFailure(error);
        return;
      }
      void outcome.then(succeed, handleFailure);
    };
    run();
  }

  const prefetchDepth = (): number => {
    const n = hooks.prefetchBlocks ?? 0;
    const max = hooks.maxCachedBlocks;
    return max === undefined ? n : Math.min(n, max);
  };

  function canPrefetch(b: number): boolean {
    const size = blockSize as number;
    if (b < 0 || ended || !modeKnown || cursorMode) return false;
    if (blocksDone.has(b) || blockInflight.has(b)) return false;
    const stop = exactTotal();
    if (stop !== undefined && b * size >= stop) return false;
    const info = blockInfo(b);
    // A block in view is a visible request, never a prefetch.
    if (info.startIndex < viewEnd && info.endIndex > viewStart) return false;
    return true;
  }

  function drainPrefetch(): void {
    const size = blockSize;
    if (size === undefined || cursorMode) return;
    // Visible requests always go first: prefetch waits until none is in flight.
    if ([...active].some((p) => p.priority === 'visible')) return;
    while (prefetchQueue.length) {
      const b = prefetchQueue.shift() as number;
      if (!canPrefetch(b)) continue;
      load(b * size, (b + 1) * size, undefined, 'prefetch');
    }
  }

  function schedulePrefetch(start: number, end: number): void {
    const size = blockSize;
    if (size === undefined) return;
    prefetchQueue.length = 0;
    if (hooks.prefetchDirectionAware !== false) {
      if (lastStart >= 0) {
        if (start > lastStart) prefetchDir = 'down';
        else if (start < lastStart) prefetchDir = 'up';
      }
    } else prefetchDir = 'down';
    lastStart = start;
    const depth = prefetchDepth();
    if (depth > 0 && !cursorMode) {
      const first = Math.floor(start / size);
      const last = Math.ceil(end / size) - 1;
      for (let n = 1; n <= depth; n++)
        prefetchQueue.push(prefetchDir === 'down' ? last + n : first - n);
    }
    drainPrefetch();
  }

  function exactTotal(): number | undefined {
    return countKind === 'exact' ? total : undefined;
  }

  function pump(): void {
    const size = blockSize;
    if (size === undefined) return;
    if (nextBlock > wanted || blockInflight.has(nextBlock)) return;
    const stop = exactTotal();
    if (stop !== undefined && nextBlock * size >= stop) return;
    load(
      nextBlock * size,
      (nextBlock + 1) * size,
      nextBlock > 0 ? cursors.get(nextBlock - 1) : undefined,
    );
  }

  function requestBlocks(start: number, end: number): void {
    const size = blockSize as number;
    const stop = exactTotal();
    const limit = stop === undefined ? end : Math.min(end, stop);
    if (limit <= start) return;
    const first = Math.floor(start / size);
    const last = Math.ceil(limit / size) - 1;
    if (!cursorMode && !modeKnown && last > 0) {
      deferred = [start, limit];
      if (!blockInflight.has(0)) load(0, size);
      return;
    }
    if (cursorMode) {
      wanted = Math.max(wanted, last);
      pump();
      return;
    }
    for (let b = first; b <= last; b++) {
      if (
        (!blocksDone.has(b) || staleIn(b * size, (b + 1) * size)) &&
        !blockInflight.has(b)
      )
        load(b * size, (b + 1) * size);
    }
  }

  return {
    cancelAll(reason: CancelReason): void {
      prefetchQueue.length = 0;
      cancelActive(reason);
      deferred = undefined;
      wanted = -1;
    },
    request(start: number, end: number): void {
      if (hooks.cancelOutOfRange !== false && !suppressCancel && !cursorMode) {
        for (const p of [...active])
          if (
            p.priority === 'visible' &&
            (p.end <= start || p.start >= end) &&
            !(p.block === 0 && !modeKnown)
          )
            p.cancel('outOfRange');
      }
      viewStart = start;
      viewEnd = end;
      if (blockSize !== undefined) {
        viewStart = start;
        viewEnd = end;
        const first = Math.floor(start / blockSize);
        const last = Math.ceil(end / blockSize) - 1;
        const max = hooks.maxCachedBlocks;
        if (max !== undefined && last - first + 1 > max && !warnedLimit) {
          warnedLimit = true;
          hooks.warn(
            `maxCachedBlocks (${max}) is smaller than the ${last - first + 1} blocks in view. Viewport blocks are never evicted, so the limit is exceeded.`,
          );
        }
        for (let b = first; b <= last && b - first < 10_000; b++)
          if (blocksDone.has(b)) access.set(b, ++tick);
        requestBlocks(start, end);
        enforce();
        schedulePrefetch(start, end);
        return;
      }
      const limit =
        total === undefined || countKind === 'estimate'
          ? end
          : Math.min(end, total);
      const runs: [number, number][] = [];
      let run: number | undefined;
      for (let i = start; i < limit; i++) {
        if ((!cache.has(i) || staleIn(i, i + 1)) && !inflight.has(i)) {
          run ??= i;
        } else if (run !== undefined) {
          runs.push([run, i]);
          run = undefined;
        }
      }
      if (run !== undefined) runs.push([run, limit]);
      for (const [s, e] of runs) load(s, e);
    },
    getRow: (index: number): TRow | undefined => {
      if (blockSize !== undefined) {
        const b = Math.floor(index / blockSize);
        if (blocksDone.has(b)) access.set(b, ++tick);
      }
      return cache.get(index);
    },
    nodeById(
      id: string,
    ): { id: string; index: number; data: TRow } | undefined {
      const index = ids.get(id);
      if (index === undefined) return undefined;
      const data = cache.get(index);
      return data === undefined ? undefined : { id, index, data };
    },
    idAt: (index: number): string | undefined => idAt.get(index),
    purge(): void {
      const keptTotal = total;
      const keptKind = countKind;
      const vs = viewStart;
      const ve = viewEnd;
      this.reset('superseded');
      total = keptTotal;
      countKind = keptKind;
      if (vs >= 0) this.request(vs, ve);
    },
    refresh(mode: RefreshMode, display: RefreshDisplay): void {
      if (mode === 'purge' || cursorMode) {
        this.purge();
        return;
      }
      const vs = viewStart;
      const ve = viewEnd;
      const loaded: [number, number][] = [];
      if (mode === 'all') {
        if (blockSize !== undefined) {
          for (const b of blocksDone) {
            const info = blockInfo(b);
            loaded.push([info.startIndex, info.endIndex]);
          }
        } else {
          const keys = [...cache.keys()].sort((a, b) => a - b);
          let runStart: number | undefined;
          let previous = 0;
          for (const key of keys) {
            if (runStart === undefined) runStart = key;
            else if (key !== previous + 1) {
              loaded.push([runStart, previous + 1]);
              runStart = key;
            }
            previous = key;
          }
          if (runStart !== undefined) loaded.push([runStart, previous + 1]);
        }
      }
      supersede();
      suppressCancel = true;
      markStale(0, Infinity);
      if (display === 'placeholders') drop(0, Infinity);
      for (const [s, e] of loaded) {
        if (blockSize !== undefined) requestBlocks(s, e);
        else this.request(s, e);
      }
      viewStart = vs;
      viewEnd = ve;
      if (vs >= 0) this.request(vs, ve);
      suppressCancel = false;
    },
    invalidate(start: number, end: number, display: RefreshDisplay): void {
      if (end <= start) return;
      for (const i of inflight) {
        if (i >= start && i < end) {
          supersede();
          break;
        }
      }
      markStale(start, end);
      if (display === 'placeholders') drop(start, end);
      const vs = viewStart;
      const ve = viewEnd;
      if (vs >= 0) this.request(vs, ve);
    },
    total: (): number | undefined => total,
    kind: (): CountKind => countKind,
    loading: (): boolean => pending > 0,
    loadedEnd: (): number => highest,
    loadState: (index: number): 'loading' | 'loaded' | 'error' =>
      cache.has(index) ? 'loaded' : failedIdx.has(index) ? 'error' : 'loading',
    reset(reason: CancelReason = 'manual'): void {
      prefetchQueue.length = 0;
      lastStart = -1;
      prefetchDir = 'down';
      cancelActive(reason);
      suppressCancel = false;
      generation++;
      cache.clear();
      ids.clear();
      idAt.clear();
      inflight.clear();
      failedIdx.clear();
      failedErr.clear();
      total = undefined;
      countKind = 'unknown';
      countRequest = 0;
      pending = 0;
      blocksDone.clear();
      blockInflight.clear();
      cursors.clear();
      cursorMode = false;
      nextBlock = 0;
      wanted = -1;
      ended = false;
      highest = 0;
      deferred = undefined;
      access.clear();
      staleRanges = [];
      modeKnown = false;
      viewStart = -1;
      viewEnd = -1;
    },
    failedBlockList(): {
      index: number;
      startIndex: number;
      endIndex: number;
      error: unknown;
    }[] {
      if (blockSize === undefined) return [];
      return [...failedErr]
        .sort((a, b) => a[0] - b[0])
        .map(([index, error]) => ({ ...blockInfo(index), error }));
    },
    retryFailed(only?: number): number {
      const size = blockSize;
      if (size === undefined) return 0;
      const list = [...failedErr.keys()]
        .filter((b) => only === undefined || b === only)
        .sort((a, b) => a - b);
      if (!list.length) return 0;
      if (cursorMode) {
        wanted = Math.max(wanted, list[0] as number);
        pump();
        return 1;
      }
      let n = 0;
      for (const b of list) {
        if (blockInflight.has(b)) continue;
        load(b * size, (b + 1) * size);
        n++;
      }
      return n;
    },
    cacheState(): CacheState {
      const blocks: CacheBlockInfo[] = [];
      if (blockSize !== undefined) {
        const all = new Set([...blocksDone, ...blockInflight]);
        for (const b of [...all].sort((x, y) => x - y))
          blocks.push({
            ...blockInfo(b),
            state: blocksDone.has(b) ? 'loaded' : 'loading',
            lastAccess: access.get(b) ?? 0,
            protected: isProtected(b),
            stale: staleIn(b * blockSize, (b + 1) * blockSize),
          });
      }
      return {
        blockSize,
        maxCachedBlocks: hooks.maxCachedBlocks,
        evictionPolicy: policy,
        blocks,
      };
    },
  };
}
