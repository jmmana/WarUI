import {
  check,
  choice,
  mirror,
  mixed,
  sample,
  spark,
} from './sparkline-example.js';

const lists = {
  rising: sample,
  mixed,
  'single point': [7],
  identical: [5, 5, 5, 5],
  'huge range': [1, 1_000_000, 20, 500_000],
  empty: [],
};

export const f01 = spark({
  id: 'SPAR-A01-F01',
  title: 'Single numeric series binding',
  expected:
    'The line follows the chosen array; an empty array shows the empty state.',
  controls: [choice('list', 'Data', 'rising', Object.keys(lists))],
  from: (v) => ({ data: lists[v.list as keyof typeof lists] }),
});

export const f02 = spark({
  id: 'SPAR-A01-F02',
  title: 'Object and coordinate data points',
  expected:
    'Horizontal spacing follows the day field, not the position in the array.',
  controls: [choice('shape', 'Shape', 'objects', ['objects', 'pairs'])],
  from: (v) => ({
    showEnd: true,
    type: 'line',
    xField: 'day',
    yField: 'temp',
    data:
      v.shape === 'pairs'
        ? [
            [1, 12],
            [2, 16],
            [3, 11],
            [20, 19],
            [30, 15],
          ]
        : [1, 2, 3, 20, 30].map((day, i) => ({
            day,
            temp: [12, 16, 11, 19, 15][i],
          })),
  }),
});

export const f03 = spark({
  id: 'SPAR-A01-F03',
  title: 'Multiple series support',
  expected: 'Two named series share one scale; each can be hidden on its own.',
  controls: [check('price', 'Price', true), check('volume', 'Volume', true)],
  from: (v) => ({
    series: [
      { name: 'Price', data: sample, hidden: !v.price },
      {
        name: 'Volume',
        data: [20, 14, 25, 16, 30],
        type: 'line',
        color: 'var(--war-color-danger)',
        hidden: !v.volume,
      },
    ],
  }),
});

export const f04 = spark({
  id: 'SPAR-A01-F04',
  title: 'Null and missing value handling',
  expected:
    'gap breaks the line, interpolate joins it and zero drops it to the baseline.',
  controls: [
    choice('nullHandling', 'Missing values', 'gap', [
      'gap',
      'interpolate',
      'zero',
    ]),
  ],
  from: (v) => ({
    nullHandling: v.nullHandling,
    data: [null, 8, 12, null, 15, 11, null, null, 18, 14, null],
  }),
});

export const f05 = spark({
  id: 'SPAR-A01-F05',
  title: 'Automatic and fixed value domains',
  expected:
    'With fixed limits the small series looks flat next to the large one.',
  controls: [
    check('fixed', 'Share 0 to 100'),
    check('padding', 'Add 20% padding'),
  ],
  from: (v) => ({
    data: [40, 44, 42, 48],
    min: v.fixed ? 0 : undefined,
    max: v.fixed ? 100 : undefined,
    domainPadding: v.padding ? 0.2 : 0,
  }),
  setup({ add, element }) {
    add({ data: [5, 90, 10, 80], min: element.min, max: element.max });
  },
});

export const f06 = spark({
  id: 'SPAR-A01-F06',
  title: 'Baseline value',
  expected: 'Bars grow up or down from the baseline, which has its own line.',
  controls: [choice('baseline', 'Baseline', '0', ['-4', '0', '3', '10'])],
  from: (v) => ({
    type: 'bar',
    data: mixed,
    baseline: Number(v.baseline),
    positiveColor: 'var(--war-color-success)',
    negativeColor: 'var(--war-color-danger)',
  }),
});

export const f07 = spark({
  id: 'SPAR-A01-F07',
  title: 'Data window and slicing',
  expected:
    'Only the trailing points are drawn; appending pushes the oldest out.',
  controls: [choice('windowSize', 'Window', '5', ['0', '5', '8'])],
  from: (v) => ({ windowSize: Number(v.windowSize) }),
  setup({ element, button, panel }) {
    const refresh = mirror([element], panel('Shown values'), () =>
      element.shownPoints.map((p) => p.y).join(', '),
    );
    button('Append', async () => {
      element.append(Math.round(10 + Math.random() * 30));
      await element.whenIdle();
      refresh();
    });
  },
});

export const f08 = spark({
  id: 'SPAR-A01-F08',
  title: 'Streaming and incremental updates',
  expected: 'A burst of appends is drawn in one frame and the window scrolls.',
  props: { streaming: true, windowSize: 20 },
  setup({ element, button, panel }) {
    const out = panel('Renders');
    button('Append 50 points', async () => {
      const before = element.getMetrics().renders;
      for (let i = 0; i < 50; i++) element.append(20 + Math.sin(i / 3) * 10);
      await element.whenIdle();
      out.textContent = `50 appends caused ${element.getMetrics().renders - before} render(s)`;
    });
  },
  code: 'element.append(21);\nelement.push(23, 25);',
});

export const f09 = spark({
  id: 'SPAR-A01-F09',
  title: 'Categorical and ordinal x-axis',
  expected:
    'Category mode spaces points evenly; linear mode uses the numeric x.',
  controls: [choice('xType', 'x type', 'category', ['category', 'linear'])],
  from: (v) => ({
    xType: v.xType,
    showEnd: true,
    data: [
      [1, 3],
      [2, 8],
      [3, 5],
      [40, 9],
    ],
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
  }),
});

export const f10 = spark({
  id: 'SPAR-A01-F10',
  title: 'Data normalisation and percentage scale',
  expected:
    'Normalising draws both series over the full height; the tooltip keeps real values.',
  controls: [
    check('normalise', 'Normalise', true),
    choice('normaliseMode', 'Mode', 'unit', ['unit', 'percent']),
  ],
  from: (v) => ({
    normalise: v.normalise,
    normaliseMode: v.normaliseMode,
    series: [
      { name: 'Users', data: [1200, 1800, 1500, 2400] },
      { name: 'Rate', data: [2, 3, 5, 4], color: 'var(--war-color-primary)' },
    ],
  }),
});

const long = Array.from(
  { length: 5000 },
  (_, i) => Math.sin(i / 200) * 20 + (i === 2500 ? 60 : i % 7),
);

export const f11 = spark({
  id: 'SPAR-A01-F11',
  title: 'Downsampling for large series',
  expected: 'Far fewer points are drawn and the spike stays visible.',
  controls: [
    check('downsample', 'Downsample', true),
    choice('maxPoints', 'Max points', '200', ['50', '200', '1000']),
  ],
  from: (v) => ({
    data: long,
    downsample: v.downsample,
    maxPoints: Number(v.maxPoints),
  }),
  setup({ element, panel }) {
    mirror([element], panel('Points'), () => {
      const m = element.getMetrics();
      return `${m.drawn} drawn of ${m.points}`;
    });
  },
});

export const f12 = spark({
  id: 'SPAR-A01-F12',
  title: 'Empty and insufficient-data states',
  expected:
    'Fewer points than required show your own empty text; adding points draws the line.',
  props: { data: [], minPoints: 3, empty: 'Waiting for 3 readings' },
  setup({ element, button }) {
    button('Add reading', () => element.append(Math.round(Math.random() * 20)));
    button('Clear', () => (element.data = []));
  },
});
