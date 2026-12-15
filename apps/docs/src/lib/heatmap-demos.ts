import {
  check,
  chartExamples,
  choice,
  q,
  watch,
  type ChartDemo,
  type ChartElement,
} from './chart-demo.js';
import type { Example } from './examples.js';
import { titles } from './heatmap-titles.js';

const regions = ['North', 'South', 'East', 'West', 'Central', 'Online'];
const months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const make = (seed: number, h = 6, w = 12) =>
  Array.from({ length: h }, (_, y) =>
    Array.from(
      { length: w },
      (_, x) => 10 + ((x * 37 + y * 53 + seed * 29 + x * y * 7) % 90),
    ),
  );
const data = make(1);
const next = make(4);
const base = { data, rows: regions, columns: months };
const records = months.slice(0, 6).flatMap((month, x) =>
  regions.slice(0, 4).flatMap((region, y) =>
    [0, 1, 2].map((n) => ({
      month,
      region,
      channel: ['web', 'store', 'phone'][n]!,
      revenue: 10 + ((x * 31 + y * 17 + n * 13) % 60),
      orders: 1 + ((x * 11 + y * 29 + n * 5) % 40),
    })),
  ),
);
const pivot = {
  data: records,
  rows: undefined,
  columns: undefined,
  xField: 'month',
  yField: 'region',
  valueField: 'revenue',
};
const events = Array.from({ length: 700 }, (_, i) => ({
  time: new Date(
    Date.UTC(2026, 0, 1) +
      ((i * i * 7 + (i % 5) * 3) % 90) * 864e5 +
      ((i * 131) % 24) * 36e5,
  ).toISOString(),
}));
const points = Array.from({ length: 240 }, (_, i) => ({
  x: (i % 3 ? 30 : 70) + (((i * 73) % 41) - 20),
  y: (i % 3 ? 35 : 65) + (((i * 91) % 37) - 18),
  weight: i % 5,
}));
const time = {
  data: events,
  rows: undefined,
  columns: undefined,
  height: 220,
};
const gaps = data.map((row, y) =>
  row.map((v, x) => ((x * 5 + y * 3) % 7 === 0 ? null : (x + y) % 11 ? v : 0)),
);
const signed = data.map((row) => row.map((v) => v - 55));
const skewed = data.map((row) => row.map((v) => Math.round(1.09 ** v)));
const outlier = data.map((row, y) =>
  row.map((v, x) => (x === 7 && y === 2 ? 900 : v)),
);
const metrics = [
  [3, 5, 4, 8],
  [300, 520, 410, 790],
  [31000, 52000, 41000, 80000],
];
const status = {
  data: [
    ['ok', 'ok', 'slow', 'down'],
    ['ok', 'slow', 'ok', 'ok'],
    ['down', 'ok', 'ok', 'new'],
  ],
  rows: ['API', 'Web', 'Jobs'],
  columns: ['Mon', 'Tue', 'Wed', 'Thu'],
  categoryColors: {
    ok: 'var(--war-color-success)',
    slow: 'var(--war-color-warning)',
    down: 'var(--war-color-danger)',
  },
};
const variables = Array.from({ length: 30 }, (_, i) => ({
  size: i,
  price: i * 3 + ((i * 17) % 11),
  age: 60 - i + ((i * 7) % 9),
  rating: (i * 13) % 10,
  stock: 100 - i * 2 + ((i * 29) % 23),
}));
const groups = [
  { label: 'Q1', members: months.slice(0, 3) },
  { label: 'Q2', members: months.slice(3, 6) },
  { label: 'Q3', members: months.slice(6, 9) },
  { label: 'Q4', members: months.slice(9) },
];
const buckets = [
  { from: 0, color: 'var(--war-color-success)', label: 'Low' },
  { from: 40, color: 'var(--war-color-warning)', label: 'Medium' },
  { from: 75, color: 'var(--war-color-danger)', label: 'High' },
];
const wide = {
  data: make(3, 14, 30),
  rows: Array.from({ length: 14 }, (_, i) => `Team ${i + 1}`),
  columns: Array.from({ length: 30 }, (_, i) => `D${i + 1}`),
};
const plan = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" preserveAspectRatio="none" fill="none" stroke="black" stroke-width="3"><path d="M5 5h290v190H5zM120 5v90M120 135v60M120 95h175M200 95v100"/></svg>')}`;
const big = (n: number) => ({
  data: make(2, n, n),
  rows: Array.from({ length: n }, (_, i) => `R${i + 1}`),
  columns: Array.from({ length: n }, (_, i) => `C${i + 1}`),
});

const select = { selectionMode: 'multiple' };
type Setup = NonNullable<ChartDemo['setup']>;
const buttons =
  (list: Record<string, (e: ChartElement) => unknown>): Setup =>
  ({ element, button }) => {
    for (const [label, run] of Object.entries(list))
      button(label, () => run(element));
  };
const show =
  (label: string, value: (e: ChartElement) => unknown): Setup =>
  ({ element, panel }) =>
    void watch(element, panel(label), () => value(element), [
      'war-selection-change',
      'war-sort-change',
      'war-range-change',
      'war-drill',
    ]);
const update = buttons({
  'Update values': (e) => (e.data = e.data === next ? data : next),
});
const key = (element: ChartElement, selector: string, name: string) =>
  q(element, selector)[0]!.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true }),
  );

const demos: Record<string, ChartDemo> = {
  'A01-F01': {
    expected: 'A 6 by 12 matrix with row and column labels.',
    setup: update,
  },
  'A01-F02': {
    expected: 'Flat records are pivoted by the chosen fields.',
    props: pivot,
    controls: [
      choice('x', 'Columns', 'month', ['month', 'channel']),
      choice('value', 'Value', 'revenue', ['revenue', 'orders']),
    ],
    from: (v) => ({ xField: v.x, valueField: v.value }),
  },
  'A01-F03': {
    expected: 'Gaps are hatched or hidden; zero is drawn as a value.',
    props: { data: gaps, showValues: true },
    controls: [
      choice('noData', 'Missing', 'pattern', ['pattern', 'blank', 'hide']),
    ],
    from: (v) => ({ noData: v.noData }),
  },
  'A01-F04': {
    expected: 'Only the cells present in a list of records are filled.',
    props: {
      data: Array.from({ length: 40 }, (_, i) => ({
        x: `C${(i * 7) % 20}`,
        y: `R${(i * 3) % 10}`,
        value: i,
      })),
      rows: Array.from({ length: 10 }, (_, i) => `R${i}`),
      columns: Array.from({ length: 20 }, (_, i) => `C${i}`),
      noData: 'blank',
    },
  },
  'A01-F05': {
    expected: 'Colour follows revenue; the second channel follows orders.',
    props: { ...pivot, secondaryField: 'orders' },
    controls: [
      choice('encoding', 'Second measure as', 'size', [
        'size',
        'opacity',
        'label',
      ]),
    ],
    from: (v) => ({ secondaryEncoding: v.encoding }),
  },
  'A01-F06': {
    expected: 'Points are counted into bins.',
    props: {
      data: points,
      rows: undefined,
      columns: undefined,
      variant: 'bins',
      showValues: true,
    },
    controls: [
      choice('bins', 'Bins', '6', ['4', '6', '10']),
      check('uneven', 'Explicit edges', false),
    ],
    from: (v) => ({
      binsX: v.uneven ? [0, 25, 50, 75, 100] : Number(v.bins),
      binsY: v.uneven ? [0, 50, 100] : Number(v.bins),
    }),
  },
  'A01-F07': {
    expected: 'Timestamps are grouped by hour, day or month in a time zone.',
    props: time,
    controls: [
      choice('bucket', 'Bucket', 'weekhour', ['weekhour', 'calendar', 'month']),
      choice('zone', 'Time zone', 'America/Lima', [
        'UTC',
        'America/Lima',
        'Asia/Tokyo',
      ]),
    ],
    from: (v) => ({ variant: v.bucket, timeZone: v.zone }),
  },
  'A01-F08': {
    expected: 'Several records of one cell are combined.',
    props: { ...pivot, showValues: true, legendTitle: 'sum' },
    controls: [
      choice('combine', 'Combine', 'median', [
        'sum',
        'mean',
        'count',
        'min',
        'max',
        'median',
      ]),
    ],
    from: (v) => ({ combine: v.combine, legendTitle: v.combine }),
  },
  'A01-F09': {
    expected:
      'Only the changed cells are redrawn; nodes and selection are kept.',
    props: { ...select, selected: ['North · Jan'], showValues: true },
    setup({ element, button, panel }) {
      const out = panel('Update');
      let n = 0;
      button('Change three cells', async () => {
        const node = q(element, '.mark')[20];
        n++;
        element.updateCells(
          [1, 2, 3].map((i) => ({
            row: regions[i]!,
            column: months[(n + i) % 12]!,
            value: (n * 17 + i * 31) % 100,
          })),
        );
        await element.updateComplete;
        out.textContent = `node reused: ${node === q(element, '.mark')[20]}, selected: ${element.selected}`;
      });
    },
  },
  'A01-F10': {
    expected:
      'New columns arrive on the right and old ones leave; pause stops.',
    props: { windowSize: 8, columns: months.slice(0, 8), data: make(1, 6, 8) },
    setup({ element, button }) {
      let n = 8;
      const push = () => {
        if (!element.isConnected) return clearInterval(timer);
        element.appendColumn(
          `T${++n}`,
          regions.map((_, y) => (n * 37 + y * 11) % 100),
        );
      };
      let timer: ReturnType<typeof setInterval> | undefined;
      button('Append one', push);
      button('Stream', () => (timer ??= setInterval(push, 600)));
      button('Pause or resume', () => (element.paused = !element.paused));
    },
  },
  'A01-F12': {
    expected: 'Bad input is reported; empty and error states are shown.',
    controls: [
      choice('state', 'Input', 'invalid', ['invalid', 'empty', 'error']),
    ],
    from: (v) => ({
      data:
        v.state === 'invalid'
          ? [[1, 'x', 3], [4]]
          : v.state === 'empty'
            ? []
            : data,
      rows: undefined,
      columns: undefined,
      error: v.state === 'error' ? 'The query failed.' : '',
    }),
    setup: show('Warnings', (e) => e.getWarnings().join('\n') || 'none'),
  },
  'A02-F01': {
    expected: 'One ramp from low to high.',
    controls: [
      choice('palette', 'Colour', 'primary', ['primary', 'success']),
      check('reverse', 'Reverse', false),
    ],
    from: (v) => ({ palette: v.palette, reverse: v.reverse }),
  },
  'A02-F02': {
    expected: 'Two hues spread from the midpoint.',
    props: { data: signed, showValues: true },
    controls: [choice('mid', 'Midpoint', '0', ['-20', '0', '20'])],
    from: (v) => ({ midpoint: Number(v.mid) }),
  },
  'A02-F03': {
    expected: 'Your own colour stops with positions.',
    controls: [
      choice('middle', 'Middle stop at', '0.8', ['0.2', '0.5', '0.8']),
    ],
    from: (v) => ({
      stops: [
        { offset: 0, color: 'var(--war-color-surface)' },
        { offset: Number(v.middle), color: 'var(--war-color-info)' },
        { offset: 1, color: 'var(--war-color-on-surface)' },
      ],
    }),
  },
  'A02-F04': {
    expected: 'Values fall in named buckets.',
    props: { thresholds: buckets },
  },
  'A02-F05': {
    expected:
      'Equal classes split the range; quantile classes split the cells.',
    props: { data: skewed, classes: 5 },
    controls: [
      choice('classing', 'Classes', 'quantile', ['equal', 'quantile']),
    ],
    from: (v) => ({ classing: v.classing }),
  },
  'A02-F06': {
    expected: 'Log and power scales open up skewed data.',
    props: { data: skewed },
    controls: [choice('scale', 'Scale', 'log', ['linear', 'log', 'power'])],
    from: (v) => ({ scale: v.scale }),
  },
  'A02-F07': {
    expected: 'Fix the domain or trim outliers; values beyond it are clamped.',
    props: { data: outlier },
    controls: [choice('mode', 'Domain', 'trim', ['auto', 'fixed', 'trim'])],
    from: (v) => ({
      domain: v.mode === 'fixed' ? [0, 100] : undefined,
      trim: v.mode === 'trim' ? 2 : 0,
    }),
    setup: show('Domain', (e) => e.getDomain()),
  },
  'A02-F08': {
    expected:
      'Cells without data are hatched or blank, never coloured as zero.',
    props: { data: gaps },
    controls: [choice('noData', 'No data', 'pattern', ['pattern', 'blank'])],
    from: (v) => ({ noData: v.noData }),
  },
  'A02-F09': {
    expected: 'Built-in palettes made of theme colours.',
    controls: [
      choice('palette', 'Palette', 'heat', [
        'primary',
        'heat',
        'success',
        'cool',
      ]),
    ],
    from: (v) => ({ palette: v.palette }),
  },
  'A02-F10': {
    expected: 'Each category has its colour; unknown ones use a fallback.',
    props: status,
  },
  'A02-F11': {
    expected: 'Each row or column is coloured against its own range.',
    props: {
      data: metrics,
      rows: ['Tickets', 'Visits', 'Revenue'],
      columns: ['Q1', 'Q2', 'Q3', 'Q4'],
      showValues: true,
    },
    controls: [choice('by', 'Normalise', 'row', ['none', 'row', 'column'])],
    from: (v) => ({ normalizeBy: v.by }),
  },
  'A02-F12': {
    expected: 'Rules recolour or outline matching cells.',
    props: { showValues: true },
    controls: [choice('over', 'Alert above', '85', ['70', '85', '95'])],
    from: (v) => ({
      rules: [
        {
          min: Number(v.over),
          color: 'var(--war-color-danger)',
          outline: true,
          label: 'alert',
        },
      ],
    }),
  },
  'A03-F01': {
    expected: 'Cells as squares, circles, diamonds or hexagons.',
    controls: [
      choice('shape', 'Shape', 'hexagon', [
        'rect',
        'circle',
        'diamond',
        'hexagon',
      ]),
    ],
    from: (v) => ({ shape: v.shape }),
  },
  'A03-F02': {
    expected: 'Stretch to fit, keep squares or use a fixed size.',
    controls: [choice('mode', 'Sizing', 'square', ['fit', 'square', 'fixed'])],
    from: (v) => ({
      square: v.mode === 'square',
      cellSize: v.mode === 'fixed' ? 18 : 0,
    }),
  },
  'A03-F03': {
    expected: 'Gaps in both directions and corner radius.',
    controls: [
      choice('gap', 'Column gap', '6', ['0', '2', '6']),
      choice('gapY', 'Row gap', '10', ['0', '2', '10']),
      choice('radius', 'Radius', '8', ['0', '3', '8']),
    ],
    from: (v) => ({
      gap: Number(v.gap),
      gapY: Number(v.gapY),
      radius: Number(v.radius),
    }),
  },
  'A03-F04': {
    expected: 'Cell borders and outlines for matching cells.',
    controls: [choice('border', 'Border', '2', ['0', '1', '2'])],
    from: (v) => ({
      borderWidth: Number(v.border),
      rules: [{ min: 90, outline: true }],
    }),
  },
  'A03-F05': {
    expected: 'Values are written in cells that are large enough.',
    props: { showValues: true },
    controls: [choice('min', 'Hide below px', '20', ['10', '20', '60'])],
    from: (v) => ({ labelMinSize: Number(v.min) }),
  },
  'A03-F06': {
    expected: 'Text switches between light and dark with the cell.',
    props: { showValues: true },
    controls: [check('reverse', 'Reverse ramp', false)],
    from: (v) => ({ reverse: v.reverse }),
  },
  'A03-F07': {
    expected: 'One format drives labels, tooltip, legend and table.',
    props: { showValues: true, table: 'toggle' },
    controls: [choice('format', 'Format', 'unit', ['plain', 'unit', 'money'])],
    from: (v) => ({
      unit: v.format === 'unit' ? 'k' : '',
      valueFormat:
        v.format === 'money'
          ? { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }
          : undefined,
    }),
  },
  'A03-F08': {
    expected: 'The area of each cell also follows its value.',
    props: { shape: 'circle' },
    controls: [check('size', 'Size cells', true)],
    from: (v) => ({ sizeCells: v.size }),
  },
  'A03-F09': {
    expected: 'The upper half shows revenue and the lower half orders.',
    props: { ...pivot, secondaryField: 'orders', secondaryEncoding: 'split' },
  },
  'A03-F10': {
    expected: 'A function returns a glyph for each cell.',
    controls: [check('icons', 'Glyphs', true)],
    from: (v) => ({
      cellIcon: v.icons
        ? (value: number | null) =>
            (value ?? 0) > 70 ? '▲' : (value ?? 0) < 30 ? '▼' : ''
        : undefined,
    }),
  },
  'A03-F11': {
    expected: 'A function draws each cell as your own path.',
    props: {
      renderCell: (c: {
        x: number;
        y: number;
        width: number;
        height: number;
      }) => `M${c.x} ${c.y}h${c.width}v${c.height - 6}l-6 6h${6 - c.width}z`,
    },
  },
  'A04-F01': {
    expected: 'Labels go on either side or are hidden.',
    controls: [
      choice('x', 'Column labels', 'top', ['top', 'bottom', 'none']),
      choice('y', 'Row labels', 'end', ['start', 'end', 'none']),
    ],
    from: (v) => ({ xAxis: v.x, yAxis: v.y }),
  },
  'A04-F02': {
    expected: 'Rotate, shorten and skip labels; the full text is a title.',
    props: {
      columns: months.map((m) => `${m} campaign`),
    },
    controls: [
      choice('turn', 'Rotation', '45', ['0', '45', '90']),
      choice('length', 'Characters', '8', ['4', '8', '20']),
      choice('every', 'Every', '1', ['1', '2', '3']),
    ],
    from: (v) => ({
      labelRotation: Number(v.turn),
      labelLength: Number(v.length),
      labelEvery: Number(v.every),
    }),
  },
  'A04-F03': {
    expected: 'Axis titles and a formatter for the ticks.',
    props: {
      xTitle: 'Month of 2026',
      yTitle: 'Region',
      tickFormat: (label: string, axis: string) =>
        axis === 'x' ? `${label} ’26` : label.toUpperCase(),
    },
  },
  'A04-F04': {
    expected: 'Columns are grouped under quarter headings.',
    props: { columnGroups: groups },
  },
  'A04-F05': {
    expected: 'Click a quarter to fold its months into one summed column.',
    props: { columnGroups: groups, collapsedGroups: ['Q1'] },
    setup: buttons({ 'Toggle Q2': (e) => e.toggleGroup('Q2') }),
  },
  'A04-F06': {
    expected: 'Order rows and columns by label or total.',
    controls: [
      choice('rows', 'Rows', 'total', ['none', 'label', 'total']),
      choice('columns', 'Columns', 'none', ['none', 'label', 'total']),
    ],
    from: (v) => ({ sortRows: v.rows, sortColumns: v.columns }),
  },
  'A04-F07': {
    expected: 'Drag a row label onto another, or Alt with the arrows.',
    props: { reorderable: true },
    setup: buttons({ 'Move Online to the top': (e) => e.moveRow('Online', 0) }),
  },
  'A04-F08': {
    expected: 'Bars beside and above give row and column totals.',
    props: { marginals: true, height: 300 },
  },
  'A04-F09': {
    expected: 'A continuous gradient with ticks and a title.',
    props: { legendTitle: 'Units sold' },
    controls: [choice('ticks', 'Ticks', '5', ['2', '3', '5'])],
    from: (v) => ({ legendTicks: Number(v.ticks) }),
  },
  'A04-F10': {
    expected: 'Stepped keys for buckets or categories; click a step to filter.',
    controls: [
      choice('kind', 'Legend', 'steps', ['steps', 'categories', 'classes']),
    ],
    from: (v) =>
      v.kind === 'categories'
        ? status
        : v.kind === 'classes'
          ? { classes: 4 }
          : { thresholds: buckets },
  },
  'A04-F11': {
    expected: 'Place the legend above or below and set its title size.',
    controls: [
      choice('at', 'Position', 'top', ['top', 'bottom', 'none']),
      choice('size', 'Text size', '1.2em', ['0.8em', '1.2em']),
    ],
    from: (v) => ({ scaleLegend: v.at, legendTitle: 'Units' }),
    setup({ element, doc, target, values }) {
      element.classList.add('war-scale-demo');
      const style = doc.createElement('style');
      style.textContent = `.war-scale-demo::part(scale){font-size:${String(values['size'])}}`;
      target.append(style);
    },
  },
  'A04-F12': {
    expected: 'Labels stay in place while the cells scroll under them.',
    props: { ...wide, cellSize: 28 },
    setup: buttons({
      'Scroll right': (e) => (e.scrollX += 120),
      'Scroll down': (e) => (e.scrollY += 56),
      Reset: (e) => (e.scrollX = e.scrollY = 0),
    }),
  },
  'A05-F01': {
    expected: 'The tooltip shows on hover and on keyboard focus.',
    props: { pinTooltip: true },
    setup: buttons({ 'Focus a cell': (e) => e.focusItem('South · Mar') }),
  },
  'A05-F02': {
    expected: 'The row and column of the hovered cell stay bright.',
    props: { crosshair: true },
    setup: buttons({
      'Point at East · May': (e) => e.showTooltip('East · May'),
    }),
  },
  'A05-F03': {
    expected: 'Click, Enter or double click report the cell in the log.',
    setup({ element, log, button }) {
      element.addEventListener('war-item-activate', (e) =>
        log(`double click ${(e as CustomEvent).detail.key}`),
      );
      button('Press Enter on North · Jan', () =>
        key(element, '.mark', 'Enter'),
      );
    },
  },
  'A05-F04': {
    expected: 'Select one cell or several.',
    controls: [choice('mode', 'Mode', 'multiple', ['single', 'multiple'])],
    from: (v) => ({ selectionMode: v.mode }),
    setup: show('Selected', (e) => e.selected.join(', ') || 'none'),
  },
  'A05-F05': {
    expected: 'Drag across cells, or Shift with the arrows, for a rectangle.',
    props: { ...select, brush: true },
    setup(context) {
      buttons({
        'Select Feb to Apr, South to West': (e) =>
          e.selectRange('South · Feb', 'West · Apr'),
      })(context);
      show('Selected', (e) => `${e.selected.length} cells`)(context);
    },
  },
  'A05-F06': {
    expected: 'Click a label to select its whole row or column.',
    props: { ...select, headerSelect: true },
    setup: buttons({
      'Row East': (e) => e.selectLine('row', 'East'),
      'Column Jun': (e) => e.selectLine('column', 'Jun'),
    }),
  },
  'A05-F07': {
    expected: 'Zoom the cells and pan with the wheel or buttons.',
    setup: buttons({
      'Zoom in': (e) => (e.zoom *= 1.5),
      'Zoom out': (e) => (e.zoom = Math.max(1, e.zoom / 1.5)),
      'Pan right': (e) => (e.scrollX += 80),
    }),
  },
  'A05-F08': {
    expected: 'Arrows move in two directions, Home, End, PageUp, PageDown.',
    props: select,
    setup: buttons({
      'Focus the first cell': (e) => e.focusItem('North · Jan'),
    }),
  },
  'A05-F09': {
    expected: 'Cells outside the chosen range fade.',
    controls: [
      choice('from', 'From', '40', ['0', '40', '70']),
      choice('to', 'To', '80', ['60', '80', '100']),
    ],
    from: (v) => ({ valueRange: [Number(v.from), Number(v.to)] }),
  },
  'A05-F10': {
    expected: 'Right click or Shift+F10 asks the page for actions.',
    setup({ element, panel, button }) {
      const out = panel('Menu');
      element.addEventListener('war-item-menu', (e) => {
        e.preventDefault();
        out.textContent = `Actions for ${(e as CustomEvent).detail.key}: copy, drill, export`;
      });
      button('Open on the first cell', () =>
        q(element, '.mark')[0]!.dispatchEvent(
          new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
        ),
      );
    },
  },
  'A05-F11': {
    expected: 'Hovering or selecting in one map highlights the other.',
    props: { selectionMode: 'single', height: 200 },
    setup({ element, add, button }) {
      const other = add({ ...base, data: next, height: 200 });
      element.style.inlineSize = other.style.inlineSize = '24rem';
      const link = (e: Event) =>
        (other.highlightKeys = (e as CustomEvent).detail.key
          ? [(e as CustomEvent).detail.key]
          : [...element.selected]);
      element.addEventListener('war-item-hover', link);
      element.addEventListener('war-selection-change', link);
      button('Select South · Mar', () => element.select('South · Mar'));
    },
  },
  'A05-F12': {
    expected: 'Activating a cell opens the numbers behind it.',
    props: {
      detailData: (row: string, column: string) =>
        [1, 2, 3, 4].map((week) => ({
          x: `W${week}`,
          y: `${row} ${column}`,
          value: (week * 23 + row.length * 7) % 90,
        })),
      showValues: true,
    },
    setup: buttons({
      'Open North · Jan': (e) => e.drillDown('North · Jan'),
      Back: (e) => e.drillUp(),
    }),
  },
  'A06-F01': {
    expected: 'One column per week and one row per weekday.',
    props: { ...time, variant: 'calendar', square: true, labelLength: 6 },
  },
  'A06-F02': {
    expected: 'Seven weekdays by twenty-four hours.',
    props: { ...time, variant: 'weekhour', hour12: false },
  },
  'A06-F03': {
    expected: 'Correlations from -1 to 1, lower or upper triangle.',
    props: {
      data: variables,
      rows: undefined,
      columns: undefined,
      variant: 'correlation',
      midpoint: 0,
      showValues: true,
      valueFormat: { maximumFractionDigits: 2 },
    },
    controls: [
      choice('triangle', 'Triangle', 'lower', ['full', 'lower', 'upper']),
      check('diagonal', 'Hide diagonal', false),
    ],
    from: (v) => ({ triangle: v.triangle, hideDiagonal: v.diagonal }),
  },
  'A06-F04': {
    expected: 'Similar rows are placed together with their tree.',
    controls: [
      choice('linkage', 'Linkage', 'average', [
        'average',
        'single',
        'complete',
      ]),
      choice('distance', 'Distance', 'euclidean', ['euclidean', 'correlation']),
    ],
    from: (v) => ({
      cluster: v.linkage,
      distance: v.distance,
      // Two families of regions, given interleaved.
      data: regions.map((_, y) =>
        months.map((_, x) => (y % 2 ? 90 - x * 6 : 15 + x * 6) + ((x + y) % 4)),
      ),
    }),
  },
  'A06-F05': {
    expected: 'Points are smoothed into a density surface.',
    props: {
      data: points,
      rows: undefined,
      columns: undefined,
      variant: 'density',
      palette: 'heat',
      gap: 0,
      radius: 0,
      xAxis: 'none',
      yAxis: 'none',
      noData: 'blank',
    },
    controls: [choice('r', 'Radius', '6', ['3', '6', '12'])],
    from: (v) => ({ pointRadius: Number(v.r) }),
  },
  'A06-F06': {
    expected: 'The density is drawn over a floor plan.',
    props: {
      data: points,
      rows: undefined,
      columns: undefined,
      variant: 'density',
      palette: 'heat',
      gap: 0,
      radius: 0,
      xAxis: 'none',
      yAxis: 'none',
      noData: 'blank',
      backgroundImage: plan,
    },
    controls: [choice('opacity', 'Overlay', '0.6', ['0.3', '0.6', '0.9'])],
    from: (v) => ({ overlayOpacity: Number(v.opacity) }),
  },
  'A06-F07': {
    expected: 'Noted cells carry a dot and read their note.',
    props: {
      notes: [{ row: 'South', column: 'Mar', text: 'Price change' }],
      pinTooltip: true,
    },
    setup: buttons({
      'Read the note': (e) => e.showTooltip('South · Mar', true),
    }),
  },
  'A06-F08': {
    expected: 'Show the current period, the baseline or the difference.',
    props: { compareData: next, showValues: true },
    controls: [
      choice('mode', 'Show', 'difference', [
        'current',
        'baseline',
        'difference',
      ]),
    ],
    from: (v) => ({
      compareMode: v.mode,
      midpoint: v.mode === 'difference' ? 0 : undefined,
    }),
  },
  'A06-F09': {
    expected: 'Play or drag through the periods.',
    props: {
      frames: [1, 2, 3, 4].map((n) => ({
        label: `Week ${n}`,
        data: make(n),
      })),
      frameDuration: 700,
    },
  },
  'A06-F10': {
    expected: 'Cells far from the mean are outlined and named unusual.',
    props: { data: outlier, trim: 2, showValues: true },
    controls: [choice('z', 'Deviations', '3', ['2', '3', '5'])],
    from: (v) => ({ anomaly: Number(v.z) }),
  },
  'A06-F11': {
    expected: 'Download the drawing as SVG or PNG.',
    props: { heading: 'Sales' },
    setup({ element, button, panel }) {
      const out = panel('Export');
      button('Download SVG', () => element.download('svg'));
      button('Download PNG', () =>
        element
          .download('png')
          .catch(() => (out.textContent = 'PNG needs a browser canvas')),
      );
    },
  },
  'A06-F12': {
    expected: 'The grid leaves as CSV; the view state can be restored.',
    props: select,
    setup({ element, button, panel }) {
      const out = panel('Data');
      let saved: unknown;
      button(
        'Show CSV',
        async () =>
          (out.textContent = (await element.toCSV())
            .split('\n')
            .slice(0, 4)
            .join('\n')),
      );
      button('Save state', () => {
        saved = element.getState();
        out.textContent = JSON.stringify(saved);
      });
      button('Zoom and select', () => {
        element.zoom = 2;
        element.select('East · Feb');
      });
      button('Restore', () => saved && element.setState(saved));
    },
  },
  'A07-F01': {
    expected:
      'The drawing is a group described as a heat map grid; a real table gives row and column headers.',
    setup: show('Semantics', (e) =>
      [
        q(e, 'svg')[0]!.getAttribute('aria-roledescription'),
        q(e, 'svg')[0]!.getAttribute('aria-label'),
        `table: ${q(e, 'th[scope="col"]').length} column headers, ${q(e, 'th[scope="row"]').length} row headers`,
      ].join('\n'),
    ),
  },
  'A07-F04': {
    expected: 'The built-in keys are listed and others can be mapped to them.',
    props: {
      keymap: {
        h: 'ArrowLeft',
        j: 'ArrowDown',
        k: 'ArrowUp',
        l: 'ArrowRight',
      },
    },
    setup({ element, panel, button }) {
      panel('Keys').textContent =
        'Arrows, Home, End, PageUp, PageDown, Enter, Space, Escape. Mapped here: h j k l.';
      button('Focus a cell', () => element.focusItem('North · Jan'));
    },
  },
  'A07-F07': {
    expected: 'The focused cell has a visible ring.',
    setup: buttons({ 'Focus a cell': (e) => e.focusItem('East · Apr') }),
  },
  'A07-F10': {
    expected: 'Values, size and patterns carry the data without colour.',
    controls: [
      check('values', 'Numbers', true),
      check('size', 'Size', true),
      check('patterns', 'Patterns', false),
    ],
    from: (v) => ({
      showValues: v.values,
      sizeCells: v.size,
      patterns: v.patterns,
    }),
  },
  'A07-F11': {
    expected: 'A written summary of extremes and gaps sits under the chart.',
    props: { summary: true, data: gaps, description: 'Sales by region.' },
  },
  'A07-F12': {
    expected: 'A row is played as tones; higher values sound higher.',
    setup({ element, button, panel }) {
      const out = panel('Tones');
      out.textContent = 'Press a button to listen';
      for (const row of ['North', 'South'])
        button(`Play ${row}`, () => {
          out.textContent = `${row}: ${element.sonify(row).join(' ')} Hz`;
        });
    },
  },
  'A08-F01': {
    expected: 'CSS custom properties restyle the ramp, spacing and border.',
    setup({ element }) {
      element.style.setProperty(
        '--war-heatmap-high',
        'var(--war-color-danger)',
      );
      element.style.setProperty('--war-chart-padding', '1rem');
      element.style.setProperty(
        '--war-chart-border',
        '1px dashed var(--war-color-border)',
      );
    },
  },
  'A08-F05': {
    expected: 'Page CSS reaches axis labels, cells and legend by ::part().',
    setup({ element, doc, target }) {
      element.classList.add('war-parts-demo');
      const style = doc.createElement('style');
      style.textContent =
        '.war-parts-demo::part(axis){font-weight:700}.war-parts-demo::part(scale){border:2px solid var(--war-color-primary);padding:4px}';
      target.append(style);
    },
  },
  'A08-F06': {
    expected: 'Two properties set the ends of the ramp.',
    controls: [
      choice('low', 'Low', 'surface', ['surface', 'info']),
      choice('high', 'High', 'danger', ['danger', 'success', 'on-surface']),
    ],
    setup({ element, values }) {
      for (const end of ['low', 'high'])
        element.style.setProperty(
          `--war-heatmap-${end}`,
          `var(--war-color-${String(values[end])})`,
        );
    },
  },
  'A08-F07': {
    expected: 'One seed colour drives the whole ramp.',
    controls: [choice('seed', 'Seed', '#7c3aed', ['#7c3aed', '#0f766e'])],
    setup({ element, values }) {
      element.style.setProperty('--war-heatmap-high', String(values['seed']));
    },
  },
  'A08-F08': {
    expected:
      'Switching the theme restyles the same element with a transition.',
    props: { theme: 'light' },
    setup(context) {
      context.element.style.transition = 'background-color 0.3s, color 0.3s';
      buttons({
        Light: (e) => (e.theme = 'light'),
        Dark: (e) => (e.theme = 'dark'),
        'High contrast': (e) => (e.theme = 'high-contrast'),
      })(context);
    },
  },
  'A08-F09': {
    expected: 'Labels follow the font of the element.',
    controls: [
      choice('size', 'Size', '1rem', ['0.7rem', '0.85rem', '1rem']),
      choice('family', 'Family', 'monospace', ['serif', 'monospace']),
    ],
    setup({ element, values }) {
      element.style.fontSize = String(values['size']);
      element.style.fontFamily = String(values['family']);
    },
  },
  'A08-F10': {
    expected: 'Two maps on one page keep their own theme and ramp.',
    props: { theme: 'dark', height: 200 },
    setup({ element, add }) {
      const other = add({ ...base, height: 200, theme: 'light' });
      other.style.setProperty('--war-heatmap-high', 'var(--war-color-danger)');
      element.style.inlineSize = other.style.inlineSize = '24rem';
    },
  },
  'A08-F11': {
    expected: 'Palettes are theme colours, so each theme gets its own ramp.',
    props: { palette: 'heat' },
    controls: [
      choice('theme', 'Theme', 'dark', ['light', 'dark', 'high-contrast']),
    ],
    from: (v) => ({ theme: v.theme }),
  },
  'A09-F02': {
    expected: 'In right-to-left the legend gradient and controls mirror.',
    controls: [check('rtl', 'Right to left', true)],
    setup({ element, values }) {
      element.setAttribute('dir', values['rtl'] ? 'rtl' : 'ltr');
      element.requestUpdate();
    },
  },
  'A09-F04': {
    expected: 'Weekday and month names follow the locale.',
    props: { ...time, variant: 'calendar', labelLength: 8 },
    controls: [choice('locale', 'Locale', 'fr', ['en', 'es', 'fr', 'ja'])],
    from: (v) => ({ locale: v.locale }),
  },
  'A09-F10': {
    expected: 'First weekday and 12 or 24 hour labels are chosen.',
    props: { ...time, variant: 'weekhour' },
    controls: [
      choice('start', 'Week starts', '0', ['0', '1', '6']),
      check('h12', '12 hour clock', true),
    ],
    from: (v) => ({ weekStart: Number(v.start), hour12: v.h12 }),
  },
  'A09-F11': {
    expected: 'Rows are sorted by the collation of the locale.',
    props: {
      data: make(1, 4, 6),
      rows: ['Zürich', 'Århus', 'Oslo', 'Ankara'],
      columns: months.slice(0, 6),
      sortRows: 'label',
    },
    controls: [choice('locale', 'Locale', 'da', ['en', 'de', 'da'])],
    from: (v) => ({ locale: v.locale }),
  },
  'A10-F11': {
    expected:
      'Selection is internal by default, or owned by the page when it sets it.',
    props: select,
    setup(context) {
      buttons({
        'Page sets selection': (e) => (e.selected = ['West · Dec']),
        'Page clears it': (e) => (e.selected = []),
      })(context);
      show('selected', (e) => e.selected.join(', ') || 'none')(context);
    },
  },
  'A11-F02': {
    expected: 'Ten thousand cells in one grid.',
    props: {
      ...big(100),
      height: 420,
      gap: 0,
      radius: 0,
      xAxis: 'none',
      yAxis: 'none',
      noAnimation: true,
    },
    setup: show('Cells', (e) => `${q(e, '.mark').length} cells drawn`),
  },
  'A11-F03': {
    expected: 'Only the cells inside the viewport are created.',
    props: { ...big(120), cellSize: 24, height: 300, noAnimation: true },
    setup(context) {
      const out = context.panel('Culling');
      const read = async () => {
        await context.element.updateComplete;
        const m = context.element.getMetrics();
        out.textContent = `${m.drawn} of ${m.cells} cells exist`;
      };
      buttons({
        'Scroll to the middle': async (e) => {
          e.scrollX = e.scrollY = 1200;
          await read();
        },
      })(context);
      void read();
    },
  },
  'A11-F11': {
    expected: 'getMetrics() reports cells, drawn cells and preparation time.',
    setup: show('Metrics', (e) => e.getMetrics()),
  },

  'A01-F11': {
    expected:
      'Only tiles near the visible region are requested; failed tiles can be retried.',
    props: {
      data: [],
      rows: Array.from({ length: 300 }, (_, i) => `R${i + 1}`),
      columns: Array.from({ length: 40 }, (_, i) => `C${i + 1}`),
      cellSize: 22,
      height: 260,
      tileSize: 8,
      xAxis: 'none',
      yAxis: 'none',
      noAnimation: true,
    },
    controls: [
      choice('latency', 'Latency (ms)', '150', ['0', '150', '800']),
      choice('failure', 'Failure rate', '0', ['0', '0.3', '1']),
    ],
    from: (v) => ({
      tileLoader: async (tile: {
        row0: number;
        row1: number;
        column0: number;
        column1: number;
        signal: AbortSignal;
      }) => {
        await new Promise((done) => setTimeout(done, Number(v['latency'])));
        if (tile.signal.aborted) throw new Error('cancelled');
        if (Math.random() < Number(v['failure'])) throw new Error('offline');
        return Array.from({ length: tile.row1 - tile.row0 + 1 }, (_, r) =>
          Array.from(
            { length: tile.column1 - tile.column0 + 1 },
            (_, c) => ((r + tile.row0) * (c + tile.column0 + 1)) % 97,
          ),
        );
      },
    }),
    setup(context) {
      const { element, button, panel } = context;
      const out = panel('Tiles');
      const refresh = () =>
        void element.updateComplete.then(() => {
          out.textContent = JSON.stringify(element.getTileStatus());
        });
      for (const name of ['war-tile-loaded', 'war-tile-failed'])
        element.addEventListener(name, refresh);
      button('Scroll down', () => {
        element.scrollY += 1200;
        refresh();
      });
      button('Retry failed tiles', () => {
        element.retryTiles();
        refresh();
      });
      refresh();
    },
  },
  'A03-F12': {
    expected:
      'The picture and the cells stay the same when the backend switches between SVG and canvas.',
    props: { ...big(30), height: 300, gap: 0, radius: 0, noAnimation: true },
    controls: [
      choice('renderer', 'Renderer', 'auto', ['auto', 'svg', 'canvas']),
      choice('cells', 'Cell count', '900', ['100', '900', '2500']),
    ],
    from: (v) => ({
      renderer: v['renderer'],
      autoThreshold: 500,
      ...big(Math.round(Math.sqrt(Number(v['cells'])))),
    }),
    setup: show(
      'Backend',
      (e) => `${e.getRenderer()}, ${q(e, '.mark').length} focusable cells`,
    ),
  },
  'A08-F12': {
    expected:
      'Export gives a JSON theme; pasting it applies it; a broken or future version is rejected and announced.',
    props: { palette: 'heat', reverse: true },
    setup({ element, doc, target, button, panel }) {
      const box = doc.createElement('textarea');
      box.setAttribute('aria-label', 'Theme JSON');
      box.rows = 6;
      box.style.inlineSize = '100%';
      target.append(box);
      const out = panel('Result');
      button('Export theme', () => {
        box.value = element.exportTheme();
        out.textContent = `exported, version ${element.themeVersion}`;
      });
      button('Import theme', () => {
        const result = element.importTheme(box.value);
        out.textContent = result.ok ? 'applied' : `rejected: ${result.error}`;
      });
      button('Use a cool theme', () => {
        box.value = JSON.stringify({
          version: 1,
          options: { palette: 'cool', reverse: false },
          tokens: {},
        });
      });
      button('Use a future version', () => {
        box.value = JSON.stringify({ version: 99 });
      });
    },
  },
  'A09-F08': {
    expected:
      'Months and years re-lay out in the chosen calendar; the data keeps its absolute dates.',
    props: { ...time, variant: 'month' },
    controls: [
      choice('calendar', 'Calendar system', 'gregory', [
        'gregory',
        'islamic',
        'persian',
        'buddhist',
        'japanese',
      ]),
    ],
    from: (v) => ({ calendarSystem: v['calendar'] }),
    setup: show(
      'Rows (years and eras)',
      (e) => e.getGrid().rows.join(' | ') || 'none',
    ),
  },
  'A10-F02': {
    expected:
      'Props flow in, events flow out: the state panel follows the selection and a state change selects in the grid.',
    props: select,
    setup({ element, button, panel }) {
      const out = panel('state.selected');
      let state: string[] = [];
      const paint = () => (out.textContent = JSON.stringify(state));
      element.addEventListener('war-selection-change', () => {
        state = [...element.selected];
        paint();
      });
      button('setState(["West · Dec"])', () => {
        state = ['West · Dec'];
        element.selected = state;
        paint();
      });
      paint();
    },
    code: "element.addEventListener('war-selection-change', (e) => setSelected(e.detail.selected));",
  },
  'A10-F03': {
    expected:
      'Outputs and inputs bind like an Angular component: the output counter counts selection changes.',
    props: select,
    setup({ element, button, panel }) {
      const out = panel('(selectionChange) calls');
      let calls = 0;
      element.addEventListener('war-selection-change', () => {
        calls += 1;
        out.textContent = String(calls);
      });
      button(
        '[selected] = ["East · Jan"]',
        () => (element.selected = ['East · Jan']),
      );
      out.textContent = '0';
    },
    code: "element.addEventListener('war-selection-change', (e) => this.selectionChange.emit(e.detail));",
  },
  'A10-F04': {
    expected:
      'v-model style binding: setting the same value again does not fire an update, so there is no loop.',
    props: select,
    setup({ element, button, panel }) {
      const out = panel('update:modelValue events');
      let events = 0;
      element.addEventListener('war-selection-change', () => {
        events += 1;
        out.textContent = String(events);
      });
      button('model = ["West · Dec"] twice', () => {
        element.selected = ['West · Dec'];
        element.selected = ['West · Dec'];
      });
      out.textContent = '0';
    },
    code: 'watch(model, (value) => (element.selected = value));',
  },
  'A10-F05': {
    expected:
      'Parameters bind from a C# model and callbacks return without manual interop.',
    props: select,
    setup({ element, button, panel }) {
      const out = panel('Model.Selected');
      element.addEventListener('war-selection-change', () => {
        out.textContent = element.selected.join(', ') || '(none)';
      });
      button(
        '@bind-Selected = "North · Jan"',
        () => (element.selected = ['North · Jan']),
      );
      out.textContent = '(none)';
    },
    code: "element.addEventListener('war-selection-change', () => dotNetRef.invokeMethodAsync('OnSelect', element.selected));",
  },
  'A10-F07': {
    expected:
      'Each DOM event has the same detail in every framework; the log shows the names used in each one.',
    props: select,
    setup({ element, button, log }) {
      const names: Record<string, string[]> = {
        'war-selection-change': [
          'onSelectionChange',
          '(selectionChange)',
          '@selection-change',
          'OnSelectionChange',
        ],
        'war-item-click': [
          'onItemClick',
          '(itemClick)',
          '@item-click',
          'OnItemClick',
        ],
      };
      for (const [event, mapped] of Object.entries(names))
        element.addEventListener(event, () =>
          log(
            `${event} -> React ${mapped[0]}, Angular ${mapped[1]}, Vue ${mapped[2]}, Blazor ${mapped[3]}`,
          ),
        );
      button('Select a cell', () => (element.selected = ['West · Dec']));
    },
  },
  'A10-F09': {
    expected:
      'The static table is valid without scripts and the same data becomes the interactive grid after hydration.',
    setup({ element, doc, target, button, panel }) {
      const holder = doc.createElement('div');
      target.append(holder);
      const out = panel('Layout');
      holder.innerHTML = element.staticFallback();
      const before = holder.getBoundingClientRect().height;
      out.textContent = `static table, height ${before.toFixed(0)} px, cells ${holder.querySelectorAll('td').length}`;
      button('Hydrate', () => {
        const cells = holder.querySelectorAll('td').length;
        holder.replaceChildren(element);
        out.textContent = `hydrated; the table had ${cells} cells and the grid has ${q(element, '.mark').length}`;
      });
    },
  },
  'A10-F10': {
    expected:
      'A tooltip template and a cell renderer receive the same context in every wrapper; removing them restores the defaults.',
    props: { showValues: true },
    controls: [check('template', 'Custom tooltip', true)],
    from: (v) => ({
      tooltipTemplate: v['template']
        ? (c: { row: string; column: string; value: number | null }) =>
            `${c.row} in ${c.column}: ${c.value ?? 'n/a'} units`
        : undefined,
    }),
    setup({ element, button }) {
      button('Show the first tooltip', () => {
        const key = q(element, '.mark')[0]?.dataset['key'];
        if (key) element.showTooltip(key, true);
      });
    },
  },
  'A10-F12': {
    expected:
      'Importing the component module registers only the heatmap; optional features stay out until they are used.',
    setup({ element, button, panel }) {
      const out = panel('Imports');
      const paint = () =>
        (out.textContent = `import '@warlockcode/warui/components/heatmap/war-heatmap' (sideEffects list in package.json)\noptional modules loaded: ${JSON.stringify(element.getLoadedModules())}`);
      button('Use the worker module', async () => {
        await element.loadModule('crunch');
        paint();
      });
      paint();
    },
  },
  'A11-F04': {
    expected:
      'A heavy binning job runs off the main thread; progress advances and the job can be cancelled.',
    props: { ...big(1), height: 260 },
    controls: [
      choice('size', 'Job size', '400000', ['100000', '400000', '1000000']),
      check('worker', 'Use a worker', true),
    ],
    from: (v) => ({ worker: Boolean(v['worker']) }),
    setup({ element, values, button, panel }) {
      const out = panel('Job');
      element.addEventListener('war-progress', (event: Event) => {
        const { fraction } = (event as CustomEvent<{ fraction: number }>)
          .detail;
        out.textContent = `progress ${(fraction * 100).toFixed(0)} %`;
      });
      button('Run the job', async () => {
        const n = Number(values['size']);
        const xs = Array.from({ length: n }, (_, i) => i % 997);
        const ys = Array.from(
          { length: n },
          (_, i) => Math.floor(i / 311) % 997,
        );
        const start = performance.now();
        try {
          const result = await element.runJob({
            xs,
            ys,
            binsX: 24,
            binsY: 12,
            combine: 'count',
          });
          out.textContent = `done in ${(performance.now() - start).toFixed(0)} ms, ${result.inWorker ? 'worker' : 'main thread'}`;
        } catch {
          out.textContent = 'cancelled';
        }
      });
      button('Cancel', () => element.cancelJob());
    },
  },
  'A11-F06': {
    expected:
      'A coarse picture appears at once and sharpens in steps; new input restarts the refinement.',
    props: { ...big(32), height: 300, gap: 0, radius: 0, noAnimation: true },
    controls: [
      choice('steps', 'Steps', '3', ['1', '2', '3', '4']),
      choice('delay', 'Delay (ms)', '400', ['150', '400', '800']),
    ],
    from: (v) => ({
      refinementSteps: Number(v['steps']),
      refineDelay: Number(v['delay']),
    }),
    setup({ element, button, panel }) {
      const out = panel('Rows drawn');
      const refresh = () =>
        void element.updateComplete.then(() => {
          out.textContent = `${element.getGrid().rows.length} rows`;
        });
      element.addEventListener('war-refined', refresh);
      const timer = setInterval(refresh, 150);
      element.addEventListener('war-selection-change', refresh);
      button('Change the data', () => {
        element.data = element.data.map((row: number[]) =>
          row.map((v) => v + 1),
        );
        refresh();
      });
      void timer;
      refresh();
    },
  },
  'A11-F12': {
    expected:
      'A module loads on first use and later calls reuse it; a failed load is reported and can be retried.',
    setup({ element, button, panel, log }) {
      const out = panel('Modules');
      const paint = () =>
        (out.textContent = JSON.stringify(element.getLoadedModules()));
      for (const name of ['war-module-loaded', 'war-module-failed'])
        element.addEventListener(name, (event: Event) => {
          log(`${name} ${JSON.stringify((event as CustomEvent).detail)}`);
          paint();
        });
      button(
        'Load worker module',
        () => void element.loadModule('crunch').catch(() => {}),
      );
      button(
        'Load tiles module',
        () => void element.loadModule('tiles').catch(() => {}),
      );
      button('Preload both', () => element.preload('crunch', 'tiles'));
      paint();
    },
  },
};

/** Features shown by the examples every chart shares, by their shared id. */
const shared: Record<string, string> = {
  'A07-F02': 'A07-F01',
  'A07-F03': 'A07-F03',
  'A07-F05': 'A07-F04',
  'A07-F06': 'A07-F05',
  'A07-F08': 'A07-F09',
  'A07-F09': 'A07-F10',
  'A08-F02': 'A08-F02',
  'A08-F03': 'A08-F03',
  'A08-F04': 'A08-F04',
  'A09-F01': 'A09-F01',
  'A09-F03': 'A09-F03',
  'A09-F05': 'A09-F02',
  'A09-F06': 'A09-F07',
  'A09-F07': 'A09-F05',
  'A09-F09': 'A09-F06',
  'A09-F12': 'A09-F11',
  'A10-F01': 'A10-F01',
  'A10-F06': 'A10-F08',
  'A10-F08': 'A10-F06',
  'A11-F01': 'A11-F01',
  'A11-F05': 'A11-F04',
  'A11-F07': 'A11-F09',
  'A11-F08': 'A11-F10',
  'A11-F09': 'A11-F11',
  'A11-F10': 'A11-F07',
};

const profile = {
  prefix: 'HEAT',
  tag: 'war-heatmap',
  name: 'WarHeatmap',
  load: () => import('@warlockcode/warui/components/heatmap/war-heatmap'),
  base,
  next: { data: next },
  labelled: (words: string[]) => ({
    data: make(1, words.length, 4),
    rows: words,
    columns: months.slice(0, 4),
  }),
  large: (count: number) => big(Math.ceil(Math.sqrt(count))),
};

const common = chartExamples(
  {
    ...profile,
    titles: Object.fromEntries(
      Object.entries(shared).map(([id, from]) => [from, titles[id]!]),
    ),
  },
  {},
);
const own = chartExamples({ ...profile, titles }, demos);

export const heatmapExamples: Record<string, Example> = Object.fromEntries(
  Object.keys(titles).flatMap((id) => {
    const from = shared[id];
    const example = from
      ? { ...common[from]!, featureId: `HEAT-${id}`, title: titles[id]! }
      : demos[id] && own[id];
    return example ? [[id, example]] : [];
  }),
);
