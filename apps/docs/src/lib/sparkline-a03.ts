import { check, choice, mixed, spark } from './sparkline-example.js';

const shapes = ['circle', 'square', 'diamond', 'triangle'];

export const f01 = spark({
  id: 'SPAR-A03-F01',
  title: 'Start and end point markers',
  expected:
    'Markers appear on the first and last points with the chosen shape.',
  controls: [
    check('showStart', 'Start', true),
    check('showEnd', 'End', true),
    choice('endMarker', 'End shape', 'diamond', shapes),
  ],
  from: (v) => ({
    showStart: v.showStart,
    showEnd: v.showEnd,
    endMarker: v.endMarker,
  }),
});

export const f02 = spark({
  id: 'SPAR-A03-F02',
  title: 'Min and max markers',
  expected: 'The lowest and highest values are marked; ties can all be marked.',
  controls: [
    check('showMin', 'Min', true),
    check('showMax', 'Max', true),
    check('allTies', 'All ties'),
  ],
  from: (v) => ({
    data: [3, 9, 1, 6, 9, 1, 5],
    showMin: v.showMin,
    showMax: v.showMax,
    allTies: v.allTies,
  }),
});

export const f03 = spark({
  id: 'SPAR-A03-F03',
  title: 'Custom point markers',
  expected: 'Markers appear by index, by value or by condition.',
  controls: [
    choice('by', 'Place by', 'condition', ['index', 'value', 'condition']),
  ],
  from: (v) => ({
    markers:
      v.by === 'index'
        ? [{ index: 2, shape: 'square', size: 4 }]
        : v.by === 'value'
          ? [{ value: 27, shape: 'triangle', size: 4 }]
          : [{ when: (p: { y: number | null }) => (p.y ?? 0) > 25 }],
  }),
});

export const f04 = spark({
  id: 'SPAR-A03-F04',
  title: 'Horizontal threshold line',
  expected: 'A line sits at each threshold value.',
  controls: [
    choice('threshold', 'Threshold', '25', ['15', '25', '32']),
    check('second', 'Second line'),
  ],
  from: (v) => ({
    threshold: Number(v.threshold),
    thresholds: v.second
      ? [{ value: 18, color: 'var(--war-color-danger)', dash: '1 3' }]
      : [],
  }),
});

export const f05 = spark({
  id: 'SPAR-A03-F05',
  title: 'Vertical reference markers',
  expected: 'Vertical lines mark the chosen positions, full or partial height.',
  controls: [
    choice('index', 'Index', '4', ['2', '4', '7']),
    check('half', 'Lower half only'),
  ],
  from: (v) => ({
    verticalMarkers: [{ index: Number(v.index), from: v.half ? 0.5 : 0 }],
    xMarkers: [8],
  }),
});

const bands = [
  { from: 0, to: 15, color: 'var(--war-color-danger)', label: 'Low' },
  { from: 15, to: 25, color: 'var(--war-color-warning)', label: 'Fair' },
  { from: 25, to: 36, color: 'var(--war-color-success)', label: 'Good' },
];

export const f06 = spark({
  id: 'SPAR-A03-F06',
  title: 'Coloured range bands',
  expected: 'Colored zones are painted behind the line at their value ranges.',
  controls: [check('on', 'Bands', true)],
  from: (v) => ({ bands: v.on ? bands : [], min: 0, max: 36 }),
});

export const f07 = spark({
  id: 'SPAR-A03-F07',
  title: 'Spot highlights for first, last, min and max',
  expected: 'Four special points get their own colors.',
  controls: [check('highlightSpots', 'Highlight', true)],
  from: (v) => ({
    highlightSpots: v.highlightSpots,
    data: mixed,
    spotColors: {
      first: 'var(--war-color-info)',
      last: 'var(--war-color-primary)',
      min: 'var(--war-color-danger)',
      max: 'var(--war-color-success)',
    },
  }),
});

export const f08 = spark({
  id: 'SPAR-A03-F08',
  title: 'Target and comparative bullet markers',
  expected: 'The target tick and comparative bar appear only when set.',
  controls: [
    choice('target', 'Target', '80', ['none', '60', '80']),
    choice('comparative', 'Comparative', '55', ['none', '40', '55']),
  ],
  from: (v) => ({
    type: 'bullet',
    data: [70],
    max: 100,
    target: v.target === 'none' ? undefined : Number(v.target),
    comparative: v.comparative === 'none' ? undefined : Number(v.comparative),
  }),
});

export const f09 = spark({
  id: 'SPAR-A03-F09',
  title: 'Trend arrow or delta indicator',
  expected: 'The arrow and delta follow the direction of the data.',
  controls: [
    choice('direction', 'Data', 'up', ['up', 'down', 'flat']),
    choice('trendDisplay', 'Show', 'both', ['arrow', 'delta', 'both']),
    choice('trendFrom', 'Compare with', 'first', ['first', 'previous']),
  ],
  from: (v) => ({
    showTrend: true,
    trendDisplay: v.trendDisplay,
    trendFrom: v.trendFrom,
    data:
      v.direction === 'up'
        ? [10, 14, 13, 19]
        : v.direction === 'down'
          ? [19, 13, 14, 10]
          : [12, 15, 9, 12],
  }),
});

export const f10 = spark({
  id: 'SPAR-A03-F10',
  title: 'Clip markers to the plot area',
  expected: 'With protection on the plot is padded so edge markers stay whole.',
  controls: [check('clipMarkers', 'Protect markers', true)],
  from: (v) => ({ clipMarkers: v.clipMarkers, highlightSpots: true }),
  setup({ element }) {
    element.style.cssText +=
      ';border:1px solid;--war-sparkline-overflow:hidden';
  },
});

export const f11 = spark({
  id: 'SPAR-A03-F11',
  title: 'Band and threshold legend hints',
  expected: 'Swatches name each labeled band and threshold.',
  controls: [check('showBandLegend', 'Legend', true)],
  from: (v) => ({
    showBandLegend: v.showBandLegend,
    bands,
    thresholds: [{ value: 30, label: 'Goal' }],
    min: 0,
    max: 36,
  }),
});

export const f12 = spark({
  id: 'SPAR-A03-F12',
  title: 'Conditional formatting rules',
  expected: 'Matching points are restyled; stop ends evaluation for a point.',
  controls: [
    check('stop', 'First rule stops', true),
    choice('type', 'Type', 'bar', ['bar', 'line']),
  ],
  from: (v) => ({
    type: v.type,
    rules: [
      { above: 30, color: 'var(--war-color-success)', stop: v.stop },
      { position: 'last', color: 'var(--war-color-primary)' },
      { below: 15, color: 'var(--war-color-danger)' },
    ],
  }),
});
