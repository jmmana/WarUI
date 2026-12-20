import type {
  Block,
  VirtualScrollerSourceOptions,
  WarVirtualScrollerRangeResponse,
} from './virtual-scroller-source-types.js';

/** The private state of the block source that the request code uses. */
export interface SourceRequestHost {
  total: number | null;
  done: boolean;
  inFlight: number;
  peak: number;
  requests: number;
  size: number;
  tick: number;
  blocks: Map<number, Block>;
  cursors: Map<number, unknown>;
  options: () => VirtualScrollerSourceOptions;
  emit: (name: string, detail: unknown) => void;
  changed: () => void;
  load: (n: number) => void;
  evict: () => void;
  pump: () => void;
}

interface BlockRange {
  n: number;
  start: number;
  end: number;
  signal: AbortSignal;
}

/** Returns the block to fetch, creating an empty one when it is missing. */
function getRequestBlock(host: SourceRequestHost, n: number): Block {
  const block = host.blocks.get(n) ?? {
    status: 'empty' as const,
    items: [],
    lastAccessed: 0,
    attempts: 0,
  };
  const keep = block.status === 'stale';
  block.status = keep ? 'stale' : 'loading';
  block.abort = new AbortController();
  host.blocks.set(n, block);
  return block;
}

/** Stores the total and the next cursor that a response carries. */
function applyResponseMeta(
  host: SourceRequestHost,
  n: number,
  response: WarVirtualScrollerRangeResponse,
): void {
  if (Array.isArray(response)) return;
  if (typeof response.total === 'number') host.total = response.total;
  if (response.cursor !== undefined) host.cursors.set(n + 1, response.cursor);
}

/** Learns the total or warns when a block answered with fewer rows than asked. */
function checkShortBlock(
  host: SourceRequestHost,
  range: BlockRange,
  count: number,
): void {
  const { n, start, end } = range;
  if (count >= end - start) return;
  if (host.total === null || count === 0) host.total = start + count;
  else
    host.emit('warning', {
      code: 'short-block',
      message: `block ${n} returned ${count} of ${end - start} rows`,
    });
}

/** Stores a successful answer in its block and asks for more. */
function handleBlockResponse(
  host: SourceRequestHost,
  block: Block,
  range: BlockRange,
  response: WarVirtualScrollerRangeResponse,
): void {
  host.inFlight--;
  if (range.signal.aborted) return;
  const items = Array.isArray(response) ? response : response.items;
  applyResponseMeta(host, range.n, response);
  checkShortBlock(host, range, items.length);
  block.items = items;
  host.done = true;
  block.status = 'loaded';
  block.attempts = 0;
  block.lastAccessed = ++host.tick;
  host.emit('requestend', { start: range.start, end: range.end });
  host.evict();
  host.changed();
  host.pump();
}

/** Marks a block as failed and schedules a retry with a growing delay. */
function handleBlockFailure(
  host: SourceRequestHost,
  block: Block,
  range: BlockRange,
  error: unknown,
): void {
  const o = host.options();
  host.inFlight--;
  if (range.signal.aborted) return;
  block.status = 'error';
  block.attempts++;
  host.emit('rangefailed', {
    start: range.start,
    end: range.end,
    error,
    attempt: block.attempts,
  });
  if (block.attempts <= o.retryAttempts) {
    const delay = Math.min(
      o.retryMax,
      o.retryBase * 2 ** (block.attempts - 1) +
        Math.random() * o.retryBase * 0.25,
    );
    block.timer = setTimeout(() => host.load(range.n), delay);
  }
  host.changed();
  host.pump();
}

/** Starts the fetch of one block and wires its answer and its failure. */
export function requestSourceBlock(host: SourceRequestHost, n: number): void {
  const o = host.options();
  const start = n * host.size;
  const end =
    host.total === null
      ? start + host.size
      : Math.min(host.total, start + host.size);
  const block = getRequestBlock(host, n);
  host.inFlight++;
  host.peak = Math.max(host.peak, host.inFlight);
  host.requests++;
  const { signal } = block.abort as AbortController;
  const range: BlockRange = { n, start, end, signal };
  host.emit('requeststart', { start, end });
  void Promise.resolve()
    .then(() =>
      o.fetchRange({ start, end, signal, cursor: host.cursors.get(n) }),
    )
    .then((response) => handleBlockResponse(host, block, range, response))
    .catch((error: unknown) => handleBlockFailure(host, block, range, error));
  host.changed();
}
