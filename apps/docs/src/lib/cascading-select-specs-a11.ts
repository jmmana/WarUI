import { cascadingLoader, cascadingTree } from './cascading-select-kit.js';
import type { CascadingSpec } from './cascading-select-specs.js';

const open = [['open', true]] as const;
const big = Array.from({ length: 5000 }, (_, i) => ({
  value: i,
  label: `Row ${i}`,
  children: [{ value: `${i}-c`, label: `Child ${i}` }],
}));
const call = (e: unknown, m: string, ...a: unknown[]) =>
  (e as Record<string, (...x: unknown[]) => unknown>)[m]!(...a);
const stats = (e: Record<string, unknown>) =>
  JSON.stringify(call(e, 'getMetrics'));

export const cascadingSpecsA11: Record<string, CascadingSpec> = {
  'CASC-A11-F01': [
    'Rendering cost for large trees',
    'Only the visible columns render; updates are batched.',
    {
      options: big,
      attributes: [...open],
      state: (e) =>
        `renders: ${String((e['renderStats'] as { renders: number }).renders)}`,
    },
  ],
  'CASC-A11-F02': [
    'Virtualised columns',
    'Only the options in view are drawn.',
    {
      options: big,
      attributes: [...open, ['virtualize', true]],
      actions: { 'Scroll to 4999': (e) => call(e, 'scrollToOption', [4999]) },
    },
  ],
  'CASC-A11-F03': [
    'Indexed search',
    'The search index is built once and reused.',
    {
      options: big,
      attributes: [...open, ['show-search', true]],
      actions: {
        'Build index': (e) => call(e, 'buildIndex'),
        'Search “row 49”': (e) => e.search('row 49'),
      },
      state: (e) => `index: ${JSON.stringify(e['indexStats'])}`,
    },
  ],
  'CASC-A11-F04': [
    'Lazy tree building',
    'Nodes are built only as branches load.',
    {
      options: [{ value: 'a', label: 'A', isLeaf: false }],
      props: { loadData: cascadingLoader(100) },
      attributes: [...open],
      state: (e) => `nodes: ${JSON.stringify(call(e, 'nodeStats'))}`,
    },
  ],
  'CASC-A11-F05': [
    'Memoised path resolution',
    'Paths are resolved once and cached.',
    {
      options: cascadingTree(3, 3),
      actions: {
        'Resolve a path': (e) =>
          call(e, 'pathValues', (e['tree'] as { roots: unknown[] }).roots[0]),
        'Clear cache': (e) => call(e, 'clearPathCache'),
      },
      state: (e) => `cached paths: ${String(e['pathCacheSize'])}`,
    },
  ],
  'CASC-A11-F06': [
    'Memory management and disposal',
    'dispose() frees the tree and memoryStats() reports what is held.',
    {
      options: cascadingTree(3, 4),
      actions: { Dispose: (e) => call(e, 'dispose') },
      state: (e) => JSON.stringify(call(e, 'memoryStats')),
    },
  ],
  'CASC-A11-F07': [
    'Request debouncing and cancellation',
    'Typing is debounced, concurrency is limited and pending work can be cancelled.',
    {
      attributes: [
        ...open,
        ['show-search', true],
        ['search-delay', '400'],
        ['max-concurrent', '2'],
      ],
      props: { remoteSearch: () => Promise.resolve([]) },
      actions: { Cancel: (e) => call(e, 'cancelPending') },
    },
  ],
  'CASC-A11-F08': [
    'Worker-based search and sorting',
    'Search runs in time slices with progress and can be cancelled.',
    {
      options: big,
      actions: {
        'Search “child 4999”': (e) =>
          void (call(e, 'searchAsync', 'child 4999', {
            onProgress: (d: number) => {
              e.title = `searched ${d}`;
            },
          }) as Promise<unknown>),
        Cancel: (e) => call(e, 'cancel'),
      },
    },
  ],
  'CASC-A11-F09': [
    'Lazy-loaded optional modules',
    'Optional modules load on demand and announce themselves.',
    {
      events: ['war-moduleloaded'],
      actions: {
        'Load search': (e) =>
          void (call(e, 'loadModule', 'search') as Promise<unknown>),
      },
    },
  ],
  'CASC-A11-F10': [
    'Stable test hooks and deterministic mode',
    'Test mode adds data-testid hooks; expandTo and whenIdle make tests deterministic.',
    {
      attributes: [...open, ['test-mode', true]],
      actions: { 'Expand Colombia': (e) => void e.expandTo(['co']) },
    },
  ],
  'CASC-A11-F11': [
    'Error and empty states',
    'Empty and error states can use templates.',
    {
      options: [],
      attributes: [...open],
      props: { emptyTemplate: () => 'Nothing to show yet' },
      actions: {
        Fail: (e) => {
          e['error'] = new Error('x');
          e['errorTemplate'] = () => 'Something broke';
        },
      },
    },
  ],
  'CASC-A11-F12': [
    'Performance metrics API',
    'getMetrics() reports renders, nodes and index time; marks can be enabled.',
    {
      options: big,
      attributes: [['metrics-marks', true]],
      actions: { Refresh: () => undefined },
      state: stats,
    },
  ],
};
