import type {
  VirtualScrollerBlock,
  VirtualScrollerSourceOptions,
  WarVirtualScrollerBlockStatus,
} from './virtual-scroller-source-types.js';

/** One block as reported by getCacheState. */
export interface VirtualScrollerCacheEntry {
  block: number;
  start: number;
  end: number;
  status: WarVirtualScrollerBlockStatus;
  lastAccessed: number;
}

/** Picks the block to drop: the least recent, or the farthest from the centre. */
export function pickEvictedBlock(
  loaded: [number, VirtualScrollerBlock][],
  policy: VirtualScrollerSourceOptions['policy'],
  centre: number,
): [number, VirtualScrollerBlock] {
  return loaded.reduce((best, now) =>
    policy === 'lru'
      ? now[1].lastAccessed < best[1].lastAccessed
        ? now
        : best
      : Math.abs(now[0] - centre) > Math.abs(best[0] - centre)
        ? now
        : best,
  );
}

/** The wait before a failed block is requested again (exponential, jittered). */
export function computeRetryDelay(
  options: VirtualScrollerSourceOptions,
  attempts: number,
): number {
  return Math.min(
    options.retryMax,
    options.retryBase * 2 ** (attempts - 1) +
      Math.random() * options.retryBase * 0.25,
  );
}

/** Lists every block with its range, status and last access, in order. */
export function listCacheState(
  blocks: Map<number, VirtualScrollerBlock>,
  size: number,
): VirtualScrollerCacheEntry[] {
  return [...blocks]
    .sort((a, b) => a[0] - b[0])
    .map(([n, b]) => ({
      block: n,
      start: n * size,
      end: (n + 1) * size,
      status: b.status,
      lastAccessed: b.lastAccessed,
    }));
}

/** The visible blocks first, then the prefetched ones on both sides. */
export function computeWantedBlocks(
  visible: Set<number>,
  prefetch: number,
  first: number,
  lastVisible: number,
  last: number,
): number[] {
  const wanted = [...visible];
  for (let i = 1; i <= prefetch; i++) {
    if (first - i >= 0) wanted.push(first - i);
    if (lastVisible + i <= last) wanted.push(lastVisible + i);
  }
  return wanted;
}

/** The start and end row of each block number. */
export function listBlockRanges(blocks: number[], size: number): number[][] {
  return blocks.map((n) => [n * size, (n + 1) * size]);
}

/** One past the last row that is loaded. */
export function computeLoadedExtent(
  blocks: Map<number, VirtualScrollerBlock>,
  size: number,
): number {
  let end = 0;
  for (const [n, b] of blocks)
    if (b.items.length) end = Math.max(end, n * size + b.items.length);
  return end;
}

/** A block that was never requested. */
export function createEmptyBlock(): VirtualScrollerBlock {
  return { status: 'empty', items: [], lastAccessed: 0, attempts: 0 };
}

/** The wanted blocks, those in view first. */
export function orderWantedBlocks(
  wanted: number[],
  visible: Set<number>,
): number[] {
  return [
    ...wanted.filter((n) => visible.has(n)),
    ...wanted.filter((n) => !visible.has(n)),
  ];
}
