import { cascadingLazy, cascadingLoader } from './cascading-select-kit.js';
import type { CascadingSpec } from './cascading-select-specs.js';

const lazy = { options: cascadingLazy, props: { loadData: cascadingLoader() } };
const open = [['open', true]] as const;
const call = (e: unknown, m: string, ...a: unknown[]) =>
  (e as Record<string, (...x: unknown[]) => unknown>)[m]!(...a);

export const cascadingSpecsA06: Record<string, CascadingSpec> = {
  'CASC-A06-F01': [
    'Lazy loading of children',
    'Children are fetched the first time a branch opens.',
    { ...lazy, attributes: [...open] },
  ],
  'CASC-A06-F02': [
    'Error handling and retry',
    'A failed load shows a message with a retry button.',
    {
      options: cascadingLazy,
      attributes: [...open],
      props: { loadData: () => Promise.reject(new Error('Server down')) },
      actions: {
        'Fix server': (e) => {
          e['loadData'] = cascadingLoader(100);
        },
        Retry: (e) => call(e, 'retry'),
      },
    },
  ],
  'CASC-A06-F03': [
    'Caching of loaded branches',
    'Opened branches are not fetched again until invalidated.',
    {
      ...lazy,
      attributes: [...open],
      actions: { Invalidate: (e) => call(e, 'clearCache') },
      state: (e) => `cached branches: ${String(e['loadedCount'])}`,
    },
  ],
  'CASC-A06-F04': [
    'Prefetch on intent',
    'Resting on a branch loads it ahead of the click, up to a limit.',
    {
      ...lazy,
      attributes: [
        ...open,
        ['prefetch', true],
        ['prefetch-delay', '150'],
        ['prefetch-limit', '1'],
      ],
      state: (e) => `cached branches: ${String(e['loadedCount'])}`,
    },
  ],
  'CASC-A06-F05': [
    'Server-side search',
    'Search is debounced and answered by the server.',
    {
      attributes: [...open, ['show-search', true], ['search-delay', '300']],
      props: {
        remoteSearch: (text: string) =>
          new Promise((r) =>
            setTimeout(
              () =>
                r([
                  {
                    value: text,
                    label: `Server hit for ${text}`,
                    children: [],
                  },
                ]),
              200,
            ),
          ),
      },
    },
  ],
  'CASC-A06-F06': [
    'Stepped select-per-level mode',
    'The popup starts at the first level each time and can reset after a change.',
    { attributes: [...open, ['mode', 'stepped'], ['reset-on-change', true]] },
  ],
  'CASC-A06-F07': [
    'Paging within a column',
    'A long branch loads in pages with a load-more button.',
    {
      options: cascadingLazy,
      attributes: [...open, ['page-size', '2']],
      props: {
        loadData: (
          node: { label: string },
          _s: unknown,
          page: { offset: number; limit: number },
        ) =>
          Promise.resolve({
            items: Array.from(
              { length: Math.min(page.limit, 5 - page.offset) },
              (_, i) => ({
                value: `${node.label}${page.offset + i}`,
                label: `Item ${page.offset + i + 1}`,
              }),
            ),
            total: 5,
          }),
      },
    },
  ],
  'CASC-A06-F08': [
    'Reload and invalidation',
    'Reload fetches a branch again; invalidate forgets it.',
    {
      ...lazy,
      attributes: [...open],
      actions: {
        'Reload A': (e) => call(e, 'reload', ['a']),
        'Invalidate A': (e) => call(e, 'invalidate', ['a']),
      },
      state: (e) => `cached branches: ${String(e['loadedCount'])}`,
    },
  ],
  'CASC-A06-F09': [
    'Async initial value',
    'A stored leaf value is resolved to its path through the loader.',
    {
      options: cascadingLazy,
      props: {
        loadData: cascadingLoader(100),
        valueMode: 'leaf',
        value: 'Branch A-2',
        resolveValue: () => Promise.resolve(['a', 'Branch A-2']),
      },
      events: ['war-valueresolved', 'war-change'],
    },
  ],
  'CASC-A06-F10': [
    'Form association',
    'The value takes part in forms, resets and tracks dirty state.',
    {
      form: true,
      props: { defaultValue: ['co', 'ant', 'med'] },
      state: (e) => `dirty: ${String(e['dirty'])}`,
    },
  ],
  'CASC-A06-F11': [
    'Events and change detail',
    'Change, expand, openchange and searchtext events carry their details.',
    {
      attributes: [['show-search', true]],
      events: ['war-change', 'war-expand', 'war-openchange', 'war-searchtext'],
      actions: { Open: (e) => e.show() },
    },
  ],
  'CASC-A06-F12': [
    'Imperative API',
    'Open, expand to a path, scroll to an option and focus from code.',
    {
      actions: {
        Open: (e) => e.show(),
        'Expand Mexico › Jalisco': (e) => void e.expandTo(['mx', 'jal']),
        Focus: (e) => call(e, 'focus'),
      },
    },
  ],
};
