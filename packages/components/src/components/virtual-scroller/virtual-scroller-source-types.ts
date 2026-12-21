export type WarVirtualScrollerBlockStatus =
  'empty' | 'loading' | 'loaded' | 'error' | 'stale';

/** What a range provider is asked for. */
export interface WarVirtualScrollerRangeRequest {
  start: number;
  end: number;
  signal: AbortSignal;
  /** The cursor that ended the block before this one, in cursor mode. */
  cursor?: unknown;
}

/** What a range provider can answer: rows, or rows with the total and a cursor. */
export type WarVirtualScrollerRangeResponse =
  unknown[] | { items: unknown[]; total?: number; cursor?: unknown };

export type WarVirtualScrollerFetchRange = (
  request: WarVirtualScrollerRangeRequest,
) => Promise<WarVirtualScrollerRangeResponse>;

/** One cached block of rows and its loading state. */
export interface VirtualScrollerBlock {
  status: WarVirtualScrollerBlockStatus;
  items: unknown[];
  lastAccessed: number;
  attempts: number;
  abort?: AbortController;
  timer?: ReturnType<typeof setTimeout>;
}

/** The options a block source reads from its owner on every use. */
export interface VirtualScrollerSourceOptions {
  fetchRange: WarVirtualScrollerFetchRange;
  blockSize: number;
  maxCachedBlocks: number;
  policy: 'lru' | 'distance';
  maxConcurrent: number;
  prefetch: number;
  debounce: number;
  debounceMode: 'time' | 'velocity';
  velocityThreshold: number;
  retryAttempts: number;
  retryBase: number;
  retryMax: number;
  paused: boolean;
  cursor: boolean;
}
