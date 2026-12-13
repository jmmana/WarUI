import {
  transferGenerate,
  transferPeople,
  transferWords,
  type TransferElement,
} from './transfer-list-kit.js';
import type { TransferSpec } from './transfer-list-specs.js';

void [transferGenerate, transferPeople, transferWords];
export type { TransferElement };

export const transferSpecsA06: Record<string, TransferSpec> = {
  'TRAN-A06-F01': [
    'Virtualized lists with 100k fixed-height items',
    'The mounted row count stays near the number of visible rows plus overscan, whatever the dataset size. Dragging the scrollbar to the end shows the last item immediately with no blank flash longer than one frame. The total scroll height equal',
    {
      items: transferGenerate(100000),
      props: { virtualization: true, itemHeight: 36, listHeight: 220 },
    },
  ],
  'TRAN-A06-F02': [
    'Dynamic item heights with measurement cache',
    'Scrolling through variable rows causes no overlap and no gaps. When measured heights differ from the estimate, the row at the top of the viewport stays anchored. Changing the font size re-measures only the mounted rows and invalidates the c',
    {
      items: transferGenerate(100000),
      props: {
        virtualization: true,
        itemHeight: 'dynamic',
        estimatedItemHeight: 36,
        listHeight: 220,
      },
    },
  ],
  'TRAN-A06-F03': [
    'Overscan and scroll rendering tuning',
    'Raising overscan increases the mounted row count by exactly 2 \u00d7 overscan. With placeholders enabled, fast scrolling shows lightweight rows that are replaced by full rows once scrolling settles.',
    {
      items: transferGenerate(100000),
      props: {
        virtualization: true,
        itemHeight: 36,
        listHeight: 220,
        overscan: 5,
        scrollingPlaceholder: true,
      },
    },
  ],
  'TRAN-A06-F04': [
    'Keyboard navigation and range selection in virtualized panes',
    'Pressing End scrolls to the last item and focuses it. Shift+Home selects every item from the focused row to the first with no input lag, and the selection count reads the correct total immediately.',
    {
      items: transferGenerate(100000),
      props: { virtualization: true, itemHeight: 36, listHeight: 220 },
    },
  ],
  'TRAN-A06-F05': [
    'Batch moves without re-rendering untouched rows',
    'After a move, only the moved rows and the rows whose visible index shifted flash. Rows that stay where they were do not flash. onTransfer fires exactly once per move, with the moved keys and the direction.',
    { items: transferGenerate(2000), props: { searchable: true } },
  ],
  'TRAN-A06-F06': [
    'Chunked move-all with progress for huge selections',
    'The progress bar advances while scrolling stays smooth. In atomic mode the panes update once at the end. In streaming mode the target count grows per chunk. Cancel stops the move: atomic mode leaves state untouched, and streaming mode keeps',
    {
      items: transferGenerate(100000),
      props: { transferChunkSize: 5000, showMoveAll: true },
    },
  ],
  'TRAN-A06-F07': [
    'Memoized client-side filtering',
    "Typing 'lon' and then 'lond' shows a shorter time for the second step when incremental filtering is on. The unrelated re-render button shows 0 ms of filter time, because the cached result is reused. The match count updates immediately.",
    {
      items: transferGenerate(50000),
      props: {
        searchable: true,
        incrementalFilter: true,
        filterFn: (i: { label: string }, q: string) => i.label.includes(q),
      },
    },
  ],
  'TRAN-A06-F08': [
    'Web worker filtering option',
    "In main mode, fast typing shows input lag spikes. In worker mode, input latency stays flat while results arrive asynchronously with a subtle 'filtering\u2026' indicator. When the worker is unavailable, filtering falls back to main mode and a con",
    {
      items: transferGenerate(2000),
      props: { searchable: true, filterStrategy: 'worker' },
    },
  ],
  'TRAN-A06-F09': [
    'Asynchronous data source with loading state',
    'A loading indicator appears in the source pane only. Once data resolves, the list renders. An empty result shows emptyContent. Reload re-runs the request and keeps the current list visible beneath a loading overlay.',
    {
      props: {
        dataSource: () =>
          new Promise((r) => setTimeout(() => r(transferGenerate(40)), 600)),
        loadingDelay: 150,
      },
    },
  ],
  'TRAN-A06-F10': [
    'Skeleton rows for pending data',
    'Skeleton rows appear at the exact row height. When data resolves, each skeleton is replaced in place with no change in scroll height. Under reduced motion the shimmer animation is disabled.',
    {
      props: {
        dataSource: () =>
          new Promise((r) => setTimeout(() => r(transferGenerate(40)), 600)),
        skeleton: true,
        skeletonCount: 6,
      },
    },
  ],
  'TRAN-A06-F11': [
    'Infinite scroll loading',
    'Approaching the end of loaded items triggers exactly one in-flight request. Skeletons appear at the tail. When the request completes, items are appended and the scroll position is preserved. At the end of the data, endContent is shown and n',
    {
      props: {
        loadMode: 'infinite',
        batchSize: 20,
        virtualization: true,
        itemHeight: 36,
        listHeight: 220,
        dataSource: (r: { offset: number; limit: number }) =>
          Promise.resolve({
            items: transferGenerate(r.offset + r.limit).slice(r.offset),
            hasMore: r.offset < 100,
          }),
      },
    },
  ],
  'TRAN-A06-F12': [
    'Paged loading with pager controls',
    'Changing page fetches and renders only that page, with skeletons. When prefetching is on, the next page appears instantly. Items selected on page 1 stay selected after visiting page 3 and returning.',
    {
      props: {
        loadMode: 'paged',
        pageSize: 5,
        prefetchAdjacentPages: true,
        dataSource: (r: { offset: number; limit: number }) =>
          Promise.resolve({
            items: transferGenerate(r.offset + r.limit).slice(r.offset),
            total: 50,
          }),
      },
    },
  ],
  'TRAN-A06-F13': [
    'Request cancellation with AbortSignal',
    'With cancellation on, superseded requests show as aborted in the log and never update the list. With it off, the log shows late responses arriving, and the list still shows only the latest query because results are tagged with request ids.',
    {
      props: {
        searchable: true,
        filterMode: 'server',
        filterDebounceMs: 200,
        dataSource: (r: { filter: string }) =>
          Promise.resolve(
            transferGenerate(30).filter((x) => x.label.includes(r.filter)),
          ),
      },
    },
  ],
  'TRAN-A06-F14': [
    'Error states and retry',
    'A failure on the first load replaces the pane body with an error message and a Retry button. A failure on a later load shows an error row at the tail while loaded rows remain. In backoff mode, retries happen automatically up to maxRetries b',
    {
      props: {
        retryPolicy: 'none',
        dataSource: () => Promise.reject(new Error('Server unavailable')),
      },
    },
  ],
  'TRAN-A06-F15': [
    'Server-side filtering with debounce',
    'Typing sends one request after the pause, with the filter param visible in the request log. The list resets to the top and shows skeletons, and results replace the list. Queries shorter than minFilterLength show a hint and send no request.',
    {
      props: {
        searchable: true,
        filterMode: 'server',
        filterDebounceMs: 300,
        minFilterLength: 2,
        dataSource: (r: { filter: string }) =>
          Promise.resolve(
            transferGenerate(30).filter((x) => x.label.includes(r.filter)),
          ),
      },
    },
  ],
  'TRAN-A06-F16': [
    'Select-all across unloaded items',
    "In all-matching mode, Select all shows 'All 2,300,000 selected'. Deselecting rows updates the excludedKeys list and the count. Move emits a compact descriptor of the query and exclusions, and the payload view shows it.",
    { items: transferGenerate(5000), props: { selectAllMode: 'all-matching' } },
  ],
  'TRAN-A06-F17': [
    'Scroll-to-item and anchor preservation on data changes',
    'Entering a key scrolls to that row, loading it first if necessary, and briefly highlights it. With the stream on and preservation enabled, the visible rows do not move while the total count grows.',
    {
      items: transferGenerate(100000),
      props: { virtualization: true, itemHeight: 36, listHeight: 220 },
    },
  ],
  'TRAN-A06-F18': [
    'Render instrumentation and profiler overlay',
    'Switching to the inefficient renderItem visibly raises render counts on scroll and move. The exported JSON contains the documented metrics. Turning instrumentation off removes all measurement overhead.',
    {
      items: transferGenerate(2000),
      props: { perfOverlay: true, onPerfSample: () => undefined },
    },
  ],
  'TRAN-A06-F19': [
    'Documented performance budgets with live benchmark runner',
    'Running the benchmarks shows median and p95 per scenario with pass/fail markers against the budget. The table notes the reference hardware used for the CI baselines.',
    { items: transferGenerate(5000), props: { perfOverlay: true } },
  ],
  'TRAN-A06-F20': [
    'Bounded memory and clean teardown',
    'During auto-scroll the cached page count plateaus at maxCachedPages, and evicted pages reload as skeletons when revisited. After the unmount loop, the active observer and worker counts return to zero.',
    {
      props: {
        loadMode: 'paged',
        pageSize: 5,
        maxCachedPages: 2,
        dataSource: (r: { offset: number; limit: number }) =>
          Promise.resolve(transferGenerate(r.offset + r.limit).slice(r.offset)),
      },
    },
  ],
};
