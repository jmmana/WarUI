import {
  check,
  choice,
  releases,
  scaled,
  timeline,
  watch,
} from './timeline-example.js';

const links = [
  { from: 'plan', to: 'design' },
  { from: 'design', to: 'build' },
  { from: 'build', to: 'beta' },
  { from: 'beta', to: 'launch' },
];

export const f01 = timeline({
  id: 'TIMEL-A05-F01',
  title: 'Dependencies and arrows',
  expected: 'Arrows join linked events by the chosen rule.',
  props: scaled,
  controls: [
    choice('type', 'Link type', 'finish-start', [
      'finish-start',
      'start-start',
      'finish-finish',
    ]),
  ],
  from: (v) => ({
    links: links.map((link) => ({ ...link, type: v.type })),
  }),
});

export const f02 = timeline({
  id: 'TIMEL-A05-F02',
  title: 'Milestones and deadlines',
  expected: 'Badges mark them; a past unfinished deadline is overdue.',
  controls: [
    choice('now', 'Today is', '2026-06-01', ['2026-03-15', '2026-06-01']),
  ],
  from: (v) => ({ now: v.now }),
  setup: (c) =>
    void watch(
      c,
      'Overdue',
      () =>
        [...c.element.shadowRoot!.querySelectorAll('[data-state~="overdue"]')]
          .map((n) => (n as HTMLElement).dataset['id'])
          .join(', ') || 'none',
    ),
});

export const f03 = timeline({
  id: 'TIMEL-A05-F03',
  title: 'Progress and completion',
  expected: 'A bar shows how far each event is.',
  controls: [
    choice('progress', 'Build progress', '60', ['10', '60', '100']),
    check('scale', 'Time scale', false),
  ],
  from: (v) => ({
    ...(v.scale ? scaled : {}),
    events: releases.map((e) =>
      e.id === 'build' ? { ...e, progress: Number(v.progress) } : e,
    ),
  }),
});

export const f04 = timeline({
  id: 'TIMEL-A05-F04',
  title: 'Baseline and actual comparison',
  expected: 'A thin line under each event shows the original plan.',
  props: scaled,
  controls: [check('baseline', 'Baselines', true)],
  from: (v) => ({
    events: releases.map((e) =>
      v.baseline && e.id === 'build'
        ? { ...e, baseline: { start: '2026-02-02', end: '2026-03-20' } }
        : e,
    ),
  }),
});

export const f05 = timeline({
  id: 'TIMEL-A05-F05',
  title: 'Critical path highlighting',
  expected: 'The longest linked chain is outlined in red.',
  props: {
    ...scaled,
    links: [...links, { from: 'plan', to: 'launch' }],
  },
  controls: [check('critical', 'Critical path', true)],
  from: (v) => ({ criticalPath: v.critical }),
});

export const f06 = timeline({
  id: 'TIMEL-A05-F06',
  title: 'Overlaps and conflicts',
  expected: 'Ranges of one group that overlap are flagged.',
  props: scaled,
  controls: [check('conflicts', 'Show conflicts', true)],
  from: (v) => ({
    conflicts: v.conflicts,
    events: [
      {
        id: 'a',
        title: 'Room A',
        start: '2026-03-01',
        end: '2026-03-20',
        group: 'A',
      },
      {
        id: 'b',
        title: 'Overlap',
        start: '2026-03-10',
        end: '2026-04-02',
        group: 'A',
      },
      {
        id: 'c',
        title: 'Free',
        start: '2026-04-10',
        end: '2026-04-30',
        group: 'A',
      },
    ],
  }),
  setup: (c) =>
    void watch(
      c,
      'Stats',
      () => `conflicting events: ${c.element.getStats().conflicts}`,
    ),
});

export const f07 = timeline({
  id: 'TIMEL-A05-F07',
  title: 'Filters and search',
  expected: 'Type to search, or filter to releases.',
  props: { toolbar: true },
  controls: [
    check('releases', 'Releases only', false),
    choice('search', 'Search', '', ['', 'beta', 'screens']),
  ],
  from: (v) => ({
    search: v.search,
    filter: v.releases
      ? (e: { type?: string }) => e.type === 'release'
      : undefined,
  }),
});

export const f08 = timeline({
  id: 'TIMEL-A05-F08',
  title: 'Density and clustering',
  expected: 'Close events merge into one with a +n badge.',
  props: {
    ...scaled,
    events: Array.from({ length: 40 }, (_, i) => ({
      id: `e${i}`,
      title: `Deploy ${i + 1}`,
      start: Date.UTC(2026, 0, 1 + i * 2),
    })),
  },
  controls: [choice('cluster', 'Cluster within px', '60', ['0', '60', '160'])],
  from: (v) => ({ cluster: Number(v.cluster) }),
});

export const f09 = timeline({
  id: 'TIMEL-A05-F09',
  title: 'Summary statistics',
  expected: 'A line counts events by type.',
  controls: [check('stats', 'Show statistics', true)],
  from: (v) => ({ showStats: v.stats }),
  setup: (c) =>
    void watch(c, 'getStats()', () => JSON.stringify(c.element.getStats())),
});

export const f10 = timeline({
  id: 'TIMEL-A05-F10',
  title: 'Compare two timelines',
  expected: 'A second set shows below the first.',
  controls: [check('compare', 'Compare with plan', true)],
  from: (v) => ({
    compareLabel: 'Original plan',
    compare: v.compare
      ? [
          { id: 'p1', title: 'Beta (planned)', start: '2026-04-01' },
          { id: 'p2', title: 'Launch (planned)', start: '2026-05-01' },
        ]
      : undefined,
  }),
});

export const f11 = timeline({
  id: 'TIMEL-A05-F11',
  title: 'Historical and era bands',
  expected: 'Shaded bands mark periods behind the events.',
  props: scaled,
  controls: [check('bands', 'Bands', true)],
  from: (v) => ({
    bands: v.bands
      ? [
          { from: '2026-01-05', to: '2026-02-15', label: 'Discovery' },
          {
            from: '2026-04-15',
            to: '2026-05-18',
            label: 'Stabilisation',
            color: 'var(--war-color-info)',
          },
        ]
      : undefined,
  }),
});

export const f12 = timeline({
  id: 'TIMEL-A05-F12',
  title: 'Feed and activity mode',
  expected: 'Newest first with no date column.',
  props: { relative: true },
  controls: [choice('pattern', 'Pattern', 'feed', ['timeline', 'feed'])],
  from: (v) => ({ pattern: v.pattern }),
});
