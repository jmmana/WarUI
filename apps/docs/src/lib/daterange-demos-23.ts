import {
  changedPreviewCells,
  createCellRenderer,
  createDeferredMount,
  createDisabledCache,
  createFormatterPool,
  createFrameCoalescer,
  createLocaleState,
  createRangeDisposer,
  createRangeMetrics,
  createWindowLoader,
  firstOverBudget,
  hydrationTargets,
  isPureRenderer,
  monthOffset,
  prewarmRange,
  rangeBundleCost,
  rangePackChunk,
  rangeSizeBadge,
  renderStaticMonth,
  runRangeBenchmark,
  scrollAnchorDelta,
  transitionProps,
  visibleMonthWindow,
} from '@warlockcode/warui';
import { toolDemos } from './daterange-tool-demo.js';

const sizes = { core: 6200, presets: 2100, zones: 3900, locales: 1500 };
const days = [
  '2024-03-10',
  '2024-03-11',
  '2024-03-12',
  '2024-03-13',
  '2024-03-14',
  '2024-03-15',
];

export const rows23 = {
  'DATE-A24-F01': [
    'Zero-dependency core with size badge',
    'Core size against a budget.',
    () => rangeSizeBadge(sizes.core, 8192),
  ],
  'DATE-A24-F02': [
    'Tree-shakable feature modules',
    'Cost of just the modules you import.',
    () => rangeBundleCost(sizes, ['core', 'presets']),
  ],
  'DATE-A24-F03': [
    'Lazy locale packs',
    'Each locale is its own chunk.',
    () => ['de-DE', 'ja-JP'].map((l) => rangePackChunk('locale', l)),
  ],
  'DATE-A24-F04': [
    'Locale loading state with fallback',
    'The fallback stays active while loading and on failure.',
    async () => {
      const ok = createLocaleState('en-US', async () => undefined);
      const bad = createLocaleState('en-US', async () => {
        throw new Error('x');
      });
      const p = ok.request('de-DE');
      const during = ok.state.loading;
      await p;
      await bad.request('xx');
      return { during, ok: ok.state, bad: bad.state };
    },
  ],
  'DATE-A24-F05': [
    'Lazy calendar systems',
    'Chunk per calendar system.',
    () => ['buddhist', 'hebrew'].map((c) => rangePackChunk('calendar', c)),
  ],
  'DATE-A24-F06': [
    'Memoized cell rendering with counter',
    'Focus moves re-render two cells; reset shows the counter.',
    () => {
      const r = createCellRenderer((d, k) => `${d}:${k}`);
      days.forEach((d) => r.update(d, { focused: d === '2024-03-11' }));
      r.reset();
      r.update('2024-03-11', { focused: false });
      r.update('2024-03-12', { focused: true });
      r.update('2024-03-12', { focused: true });
      return { renders: r.total() };
    },
  ],
  'DATE-A24-F07': [
    'Custom renderer memoization contract',
    'A pure renderer passes; a random one fails.',
    () => [
      isPureRenderer((d, k) => d + k),
      isPureRenderer(() => String(Math.random())),
    ],
  ],
  'DATE-A24-F08': [
    'Thrash-free hover preview',
    'Moving the hover by one day changes one cell.',
    () => changedPreviewCells(days, '2024-03-11', '2024-03-13', '2024-03-14'),
  ],
  'DATE-A24-F09': [
    'Frame-coalesced pointer handling',
    'Five moves, one handler call.',
    () => {
      const calls: number[] = [];
      let flush: () => void = () => undefined;
      const move = createFrameCoalescer<number>(
        (v) => calls.push(v),
        (cb) => (flush = cb),
      );
      [1, 2, 3, 4, 5].forEach(move);
      flush();
      return calls;
    },
  ],
  'DATE-A24-F10': [
    'Virtualised infinite month list',
    'Only a window of months mounts.',
    () => visibleMonthWindow(2400, 600, 300, 1, 1200),
  ],
  'DATE-A24-F11': [
    'Variable-height estimation',
    'Measured heights replace estimates and the scroll is corrected.',
    () => ({
      offset: monthOffset(3, { 0: 280, 1: 340 }, 300),
      delta: scrollAnchorDelta(300, 340),
    }),
  ],
  'DATE-A24-F12': [
    'Jump to date in virtual list',
    'Offset of a distant month without mounting the ones between.',
    () => monthOffset(600, {}, 300),
  ],
  'DATE-A24-F13': [
    'Configurable overscan',
    'Larger overscan mounts more months.',
    () =>
      [0, 2, 5].map(
        (o) =>
          visibleMonthWindow(900, 600, 300, o, 100).last -
          visibleMonthWindow(900, 600, 300, o, 100).first +
          1,
      ),
  ],
  'DATE-A24-F14': [
    'Cached disabled-date evaluation',
    'The predicate runs once per date.',
    () => {
      const c = createDisabledCache((d) => d.endsWith('5'));
      days.forEach((d) => c.check(d));
      days.forEach((d) => c.check(d));
      return { evaluations: c.evaluations };
    },
  ],
  'DATE-A24-F15': [
    'Visible-window async loading with abort',
    'A newer window cancels the older request.',
    async () => {
      const l = createWindowLoader((k, s) =>
        new Promise<string>((res) =>
          setTimeout(() => res(k), k === 'old' ? 20 : 1),
        ).then((v) => (s.aborted ? 'late' : v)),
      );
      const old = l.load('old');
      const fresh = l.load('new');
      return { old: (await old) ?? 'aborted', fresh: await fresh };
    },
  ],
  'DATE-A24-F16': [
    'Shared Intl formatter pool',
    'Equal options share one formatter.',
    () => {
      const p = createFormatterPool();
      const same =
        p.get('en-US', { month: 'long' }) === p.get('en-US', { month: 'long' });
      p.get('de-DE');
      return { same, size: p.size };
    },
  ],
  'DATE-A24-F17': [
    'Deferred popup mounting and keep-alive',
    'Created on first open, kept afterwards.',
    () => {
      const m = createDeferredMount(() => ({}));
      const before = m.mounted;
      m.open();
      m.open();
      return { before, creations: m.creations };
    },
  ],
  'DATE-A24-F18': [
    'Idle-time prewarming',
    'Tasks run only while idle time remains.',
    () => {
      let budget = 3;
      const ran: number[] = [];
      const done = prewarmRange(
        [() => ran.push(1), () => ran.push(2), () => ran.push(3)],
        () => budget--,
        2,
      );
      return { done, ran };
    },
  ],
  'DATE-A24-F19': [
    'Compositor-only transitions',
    'No animated properties under reduced motion.',
    () => [transitionProps(false), transitionProps(true)],
  ],
  'DATE-A24-F20': [
    'Many instances on one page',
    'Fifty pickers share a single formatter.',
    () => {
      const p = createFormatterPool();
      for (let i = 0; i < 50; i++) p.get('en-US', { dateStyle: 'medium' });
      return { formatters: p.size };
    },
  ],
  'DATE-A24-F21': [
    'Performance marks and metrics',
    'Named measures from a clock.',
    () => {
      let t = 0;
      const m = createRangeMetrics(() => (t += 4));
      m.mark('open');
      m.measure('open-to-paint', 'open');
      return m.measures;
    },
  ],
  'DATE-A24-F22': [
    'Reproducible benchmark runner',
    'A fixed clock yields fixed statistics.',
    () => {
      let t = 0;
      return runRangeBenchmark(
        () => undefined,
        5,
        () => (t += 2),
      );
    },
  ],
  'DATE-A24-F23': [
    'Bundle composition and budget history',
    'Shares per module and the first release over budget.',
    () => ({
      composition: rangeBundleCost(sizes, [
        'core',
        'zones',
        'presets',
        'locales',
      ]).parts,
      over: firstOverBudget(
        [
          { version: '1.0', bytes: 7000 },
          { version: '1.1', bytes: 9000 },
        ],
        8192,
      ),
    }),
  ],
  'DATE-A24-F24': [
    'Static markup and light hydration',
    'Hydration attaches to every day button.',
    () => hydrationTargets(renderStaticMonth('2024-02-01')).length,
  ],
  'DATE-A24-F25': [
    'Leak-free teardown',
    'No listeners remain after dispose.',
    () => {
      const d = createRangeDisposer();
      const t = new EventTarget();
      d.add(t, 'x', () => undefined);
      d.add(t, 'y', () => undefined);
      const before = d.leaked;
      d.disposeAll();
      return { before, after: d.leaked };
    },
  ],
} satisfies Record<string, [string, string, () => unknown]>;

const built = toolDemos(rows23);
export const rangeDemos23 = built.demos;
export const rangeRuns23 = built.runs;
