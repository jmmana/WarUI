import {
  LazyMount,
  PickerDisposer,
  cellKey,
  checkBudget,
  checkDependencies,
  checkTreeShakable,
  compareToBaseline,
  createAbortableLoader,
  createCellMemo,
  createDeferredCalendar,
  createLocaleLoader,
  createPerfRecorder,
  createPopupGroup,
  disabledForRange,
  leakLoop,
  manyPickersBenchmark,
  prefetchAdjacent,
  regionsToRender,
  resolveAnimation,
  reuseCount,
  schedulePreload,
  scrollToYear,
  styleEntries,
  virtualWindow,
} from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import { actions, matrix } from './datepicker-demos-batch16.js';

const j = (v: unknown) => JSON.stringify(v);
const tick = (() => {
  let t = 0;
  return () => (t += 4);
})();

export const batch19Demos: Record<string, Feature> = {
  'DATE-A24-F01': actions(
    'Lazy popup mounting',
    'Nothing is created until the first open; destroyOnClose releases the popup again.',
    [
      [
        'Closed',
        () => {
          const m = new LazyMount(() => ({}));
          return `mounted ${m.mounted}, created ${m.created}`;
        },
      ],
      [
        'Open twice',
        () => {
          const m = new LazyMount(() => ({}));
          m.open();
          m.open();
          return `mounted ${m.mounted}, created ${m.created}`;
        },
      ],
      [
        'Destroy on close',
        () => {
          const m = new LazyMount(() => ({}), true);
          m.open();
          m.close();
          return `mounted ${m.mounted}`;
        },
      ],
    ],
  ),
  'DATE-A24-F02': actions(
    'Local open-time measurement',
    'User Timing marks for open, first cell and ready; data stays local.',
    [
      [
        'Measure open',
        () => {
          const marks: string[] = [];
          const r = createPerfRecorder('picker', {
            mark: (n) => marks.push(n),
            measure: () => tick(),
          });
          r.mark('open');
          r.mark('first-cell');
          r.mark('ready');
          return `${marks.join(',')} ${j(r.finish())}`;
        },
      ],
    ],
  ),
  'DATE-A24-F03': actions(
    'Memoized day-cell computation',
    'Cells are computed once per month key; unrelated changes are cache hits.',
    [
      [
        'Render three times',
        () => {
          const m = createCellMemo((k) => k);
          m.get('2024-03');
          m.get('2024-03');
          m.get('2024-03');
          return j(m.stats);
        },
      ],
      [
        'New month',
        () => {
          const m = createCellMemo((k) => k);
          m.get('2024-03');
          m.get('2024-04');
          return j(m.stats);
        },
      ],
    ],
  ),
  'DATE-A24-F04': actions(
    'Minimal re-render on month navigation',
    'Month navigation touches only header and grid, never input, footer or toolbar.',
    [
      [
        'Navigate',
        () =>
          regionsToRender(
            { month: '2024-03', value: null, open: true },
            { month: '2024-04', value: null, open: true },
          ).join(', '),
      ],
      [
        'Select',
        () =>
          regionsToRender(
            { month: '2024-03', value: null, open: true },
            { month: '2024-03', value: '2024-03-02', open: true },
          ).join(', '),
      ],
    ],
  ),
  'DATE-A24-F05': actions(
    'Stable cell keys and DOM reuse',
    'Positional keys let all 42 cells be reused when the month changes.',
    [
      [
        'Next month',
        () => {
          const keys = Array.from({ length: 42 }, (_, i) =>
            cellKey(Math.floor(i / 7), i % 7),
          );
          return j(reuseCount(keys, keys));
        },
      ],
    ],
  ),
  'DATE-A24-F06': actions(
    'Virtualized year list',
    'Only visible rows plus overscan render for 1900 to 2100.',
    [
      ['Top', () => j(virtualWindow(201, 32, 0, 320, 3))],
      [
        'Around 2000',
        () =>
          j(virtualWindow(201, 32, scrollToYear(2000, 1900, 32, 320), 320, 3)),
      ],
    ],
  ),
  'DATE-A24-F07': actions(
    'Continuous-scroll calendar virtualization',
    'Only months near the viewport are mounted over 100 years.',
    [['Mid scroll', () => j(virtualWindow(1200, 280, 140000, 800, 1))]],
  ),
  'DATE-A24-F08': actions(
    'Configurable overscan',
    'More overscan keeps more rows mounted.',
    [
      ['Overscan 1', () => String(virtualWindow(201, 32, 3200, 320, 1).count)],
      ['Overscan 8', () => String(virtualWindow(201, 32, 3200, 320, 8).count)],
    ],
  ),
  'DATE-A24-F09': actions(
    'Batched synchronous disabled-date evaluation',
    'One range-level call returns the whole disabled set.',
    [
      [
        'One call for March',
        () => {
          let calls = 0;
          const s = disabledForRange(
            (a, b) => {
              calls++;
              return [a, b];
            },
            '2024-03-01',
            '2024-03-31',
          );
          return `${calls} call, ${s.size} disabled`;
        },
      ],
    ],
  ),
  'DATE-A24-F12': {
    title: 'Abortable requests on rapid navigation',
    behaviour:
      'Navigating again aborts the pending lookup and discards its result.',
    props: { defaultValue: '2024-03-15' },
    setup: (h) => {
      h.button('Navigate twice quickly', () => {
        const loader = createAbortableLoader(
          (m, signal) =>
            new Promise<string>((res, rej) => {
              signal.addEventListener('abort', () => rej(new Error('aborted')));
              setTimeout(() => res(m), m === '2024-04' ? 20 : 1);
            }),
        );
        void Promise.all([
          loader.navigate('2024-04'),
          loader.navigate('2024-05'),
        ]).then(([a, b]) =>
          h.log(`first: ${a ? a.month : 'discarded'}, second: ${b?.month}`),
        );
      });
    },
  },
  'DATE-A24-F13': {
    title: 'Adjacent-month prefetch',
    behaviour: 'After the current month loads, neighbours are prefetched.',
    props: { defaultValue: '2024-03-15' },
    setup: (h) => {
      h.button('Prefetch around March', () => {
        void prefetchAdjacent('2024-03', 1, () => Promise.resolve(1)).then(
          (d) => h.log(`prefetched ${d.join(', ')}`),
        );
      });
    },
  },
  'DATE-A24-F14': actions(
    'Tree-shakeable module entry points',
    'Each feature has its own side-effect-free entry.',
    [
      [
        'Check manifest',
        () =>
          j(
            checkTreeShakable(
              {
                sideEffects: false,
                exports: { './core': {}, './range': {}, './time': {} },
              },
              ['core', 'range', 'time'],
            ),
          ),
      ],
      [
        'Missing entry',
        () =>
          j(
            checkTreeShakable(
              { sideEffects: false, exports: { './core': {} } },
              ['core', 'scroll'],
            ),
          ),
      ],
    ],
  ),
  'DATE-A24-F15': {
    title: 'On-demand locale loading',
    behaviour:
      'Locale data loads once per locale even when requested twice at the same time.',
    props: { defaultValue: '2024-03-15' },
    setup: (h) => {
      h.button('Load es twice, then fr', () => {
        let loads = 0;
        const l = createLocaleLoader(() => {
          loads++;
          return Promise.resolve({});
        });
        void Promise.all([l.load('es'), l.load('es'), l.load('fr')]).then(() =>
          h.log(`${loads} loads for ${l.loaded.join(', ')}`),
        );
      });
    },
  },
  'DATE-A24-F16': actions(
    'Zero heavy runtime dependencies via date adapter',
    'The core manifest lists no date library; adapters are optional.',
    [
      [
        'Core manifest',
        () =>
          `heavy deps: ${j(checkDependencies({ dependencies: { lit: '3' } }))}`,
      ],
      [
        'Bad manifest',
        () =>
          `heavy deps: ${j(checkDependencies({ dependencies: { lit: '3', moment: '2' } }))}`,
      ],
    ],
  ),
  'DATE-A24-F17': actions(
    'Published bundle-size budget',
    'Entries over their gzip or brotli budget fail the check.',
    [
      [
        'Within budget',
        () =>
          j(
            checkBudget(
              { core: { gzip: 9, brotli: 8 } },
              { core: { gzip: 10, brotli: 9 } },
            ),
          ),
      ],
      [
        'Over budget',
        () =>
          j(
            checkBudget(
              { core: { gzip: 12, brotli: 8 } },
              { core: { gzip: 10, brotli: 9 } },
            ),
          ),
      ],
    ],
  ),
  'DATE-A24-F18': actions(
    'Split and scoped stylesheets',
    'Only the stylesheets for the features in use load; unstyled mode loads none.',
    [
      ['Range only', () => styleEntries(['range']).join(', ')],
      ['Unstyled', () => j(styleEntries(['range'], true))],
    ],
  ),
  'DATE-A24-F19': actions(
    'Many-pickers-on-one-page benchmark',
    'Mount time for N lazy pickers; closed pickers create no popups.',
    [
      [
        '500 lazy pickers',
        () => {
          const ms = Array.from(
            { length: 500 },
            () => new LazyMount(() => ({})),
          );
          const r = manyPickersBenchmark(500, (i) => void ms[i], tick);
          return `${r.count} pickers, popups created ${ms.reduce((n, m) => n + m.created, 0)}`;
        },
      ],
    ],
  ),
  'DATE-A24-F20': actions(
    'Shared popup instance',
    'Many inputs share one popup that re-targets.',
    [
      [
        'Open three inputs',
        () => {
          const retargets: string[] = [];
          const g = createPopupGroup<string>((from, to) =>
            retargets.push(`${from}>${to}`),
          );
          g.open('a');
          g.open('b');
          g.open('c');
          return `popups ${g.popupCount}, ${retargets.join(' ')}`;
        },
      ],
    ],
  ),
  'DATE-A24-F21': {
    title: 'Input-only light mode with deferred calendar chunk',
    behaviour: 'The calendar loader runs on first focus, once.',
    props: { defaultValue: '2024-03-15' },
    setup: (h) => {
      let loads = 0;
      const d = createDeferredCalendar(() => {
        loads++;
        return Promise.resolve('calendar chunk');
      });
      h.log('input rendered, calendar not loaded');
      h.button(
        'Focus input',
        () => void d.load().then(() => h.log(`loaded ${loads} time(s)`)),
      );
    },
  },
  'DATE-A24-F22': actions(
    'Idle-time preloading',
    'idle schedules the preload, visible waits for visibility, none never preloads.',
    [
      [
        'idle',
        () =>
          schedulePreload('idle', () => undefined, { idle: (cb) => void cb }),
      ],
      [
        'visible, hidden',
        () => schedulePreload('visible', () => undefined, { visible: false }),
      ],
      ['none', () => schedulePreload('none', () => undefined, {})],
    ],
  ),
  'DATE-A24-F23': actions(
    'Low-cost transitions and reduced motion',
    'Only transform and opacity animate; reduced motion disables animation.',
    [
      ['Auto', () => j(resolveAnimation('auto', false))],
      ['Reduced motion', () => j(resolveAnimation('auto', true))],
    ],
  ),
  'DATE-A24-F24': actions(
    'Memory cleanup and leak benchmark',
    'Destroying releases every registered resource; live count stays flat over a mount and destroy loop.',
    [
      [
        '100 rounds',
        () =>
          `live after each round: ${
            new Set(
              leakLoop(100, (d) => {
                d.add(() => undefined);
                d.add(() => undefined);
              }),
            ).size === 1
              ? 'always 0'
              : 'GROWING'
          }`,
      ],
      [
        'Destroy once',
        () => {
          const d = new PickerDisposer();
          let n = 0;
          d.add(() => n++);
          d.destroy();
          d.destroy();
          return `ran ${n} time`;
        },
      ],
    ],
  ),
  'DATE-A24-F25': actions(
    'Performance regression benchmark suite',
    'Runs are compared to stored baselines with a tolerance.',
    [
      [
        'Within 20 percent',
        () => j(compareToBaseline({ open: 110 }, { open: 100 })),
      ],
      [
        'Regression',
        () =>
          j(compareToBaseline({ open: 150, nav: 10 }, { open: 100, nav: 10 })),
      ],
    ],
  ),
  'DATE-A24-F26': matrix('Performance conformance matrix', [
    [
      'closed picker creates nothing',
      '0',
      () => String(new LazyMount(() => ({})).created),
    ],
    [
      'virtual window bounded',
      '14',
      () => String(virtualWindow(10000, 32, 3200, 320, 2).count),
    ],
  ]),
  'DATE-A24-F27': matrix('Performance budget matrix', [
    [
      'core budget',
      '[]',
      () =>
        j(
          checkBudget(
            { core: { gzip: 5, brotli: 4 } },
            { core: { gzip: 6, brotli: 5 } },
          ),
        ),
    ],
    ['no heavy deps', '[]', () => j(checkDependencies({ dependencies: {} }))],
  ]),
};
