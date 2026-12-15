import {
  chartExamples,
  check,
  choice,
  firstKey,
  q,
  watch,
  type ChartDemo,
  type ChartElement,
} from './chart-demo.js';
import { titles } from './scatter-chart-titles.js';

const names = [
  'Ada',
  'Bo',
  'Cy',
  'Dee',
  'Eli',
  'Fay',
  'Gus',
  'Hal',
  'Ivy',
  'Jo',
  'Kim',
  'Lee',
];
/** Repeatable cloud: hours studied and score, with one outlier. */
const data = names.map((label, i) => ({
  label,
  x: i + 1,
  y: i === 8 ? 25 : 35 + i * 4 + ((i * 7) % 11),
  size: 5 + ((i * 13) % 40),
  err: 3 + (i % 4),
  team: i % 2 ? 'Blue' : 'Green',
}));
const next = data.map((d, i) => ({ ...d, y: d.y + ((i % 3) - 1) * 12 }));
const two = [
  { name: 'Plan A', data: data.slice(0, 6) },
  {
    name: 'Plan B',
    data: data.map((d) => ({ ...d, label: `${d.label} B`, y: 95 - d.y / 2 })),
  },
];
const cloud = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    label: `P${i + 1}`,
    x: ((i * 37) % 101) + Math.sin(i) * 4,
    y: ((i * 53) % 97) * 0.5 + ((i * 37) % 101) * 0.5,
  }));
const select = { selectionMode: 'multiple' };
type Button = (label: string, run: () => unknown) => unknown;
const update = (element: ChartElement, button: Button) => {
  let flip = false;
  button('Update values', () => {
    flip = !flip;
    element.data = flip ? next : data;
  });
};
const days = data.map((d, i) => ({
  ...d,
  x: `2026-0${1 + Math.floor(i / 4)}-${String(1 + (i % 4) * 7).padStart(2, '0')}`,
}));
const log = data.map((d, i) => ({ ...d, x: 10 ** (i / 3) }));

const panelFor =
  (
    label: string,
    value: (element: ChartElement) => unknown,
    events: string[] = ['war-selection-change', 'war-legend-toggle'],
  ): ChartDemo['setup'] =>
  ({ element, panel }) =>
    void watch(element, panel(label), () => value(element), events);

const demos: Record<string, ChartDemo> = {
  'A08-F05': {
    expected: 'Page CSS reaches the title and legend through ::part().',
    props: { heading: 'Styled through parts', seriesField: 'team' },
    setup({ element, doc, target }) {
      element.classList.add('war-parts-demo');
      const style = doc.createElement('style');
      style.textContent =
        '.war-parts-demo::part(title){text-transform:uppercase}.war-parts-demo::part(legend){border:2px solid var(--war-color-primary);padding:4px}';
      target.append(style);
    },
  },
  'A08-F07': {
    expected: 'One brand colour drives the series colours.',
    props: { seriesField: 'team' },
    controls: [
      choice('brand', 'Brand token', 'primary', [
        'primary',
        'success',
        'danger',
      ]),
    ],
    setup({ element, values }) {
      for (let i = 1; i <= 4; i++)
        element.style.setProperty(
          `--war-chart-color-${i}`,
          `color-mix(in srgb, var(--war-color-${String(values['brand'])}) ${135 - i * 35}%, var(--war-color-on-surface))`,
        );
    },
  },
  'A08-F08': {
    expected:
      'The default categorical tokens or a custom list, one colour per group.',
    props: { seriesField: 'team' },
    controls: [choice('palette', 'Palette', 'list', ['tokens', 'list'])],
    from: (v) => ({
      colors:
        v.palette === 'list'
          ? ['var(--war-color-warning)', 'var(--war-color-danger)']
          : undefined,
    }),
  },
  'A08-F10': {
    expected:
      'header and footer slots take your own markup; tooltip and legend text take functions.',
    props: {
      seriesField: 'team',
      tooltipFormat: (m: { label: string }) => `Student ${m.label}`,
      legendFormat: (label: string) => `Team ${label}`,
    },
    markup:
      '<strong slot="header">Custom header</strong><small slot="footer">Source: school records</small>',
  },
  'A10-F02': {
    expected:
      'The React wrapper takes data as a prop and exposes the element through ref; the same chart renders here.',
    props: { table: 'visible' },
  },
  'A10-F09': {
    expected:
      'Field paths map any record shape without copying it into another.',
    props: {
      data: data.map((d) => ({
        who: { name: d.label },
        metrics: { hours: d.x, score: d.y },
      })),
      keyField: 'who.name',
      xField: 'metrics.hours',
      yField: 'metrics.score',
      table: 'visible',
    },
  },
  'A01-F01': {
    expected: 'Records and [x, y] pairs plot the same points.',
    controls: [
      choice('shape', 'Data shape', 'records', [
        'records',
        'pairs',
        'mapped fields',
      ]),
    ],
    from: (v) => ({
      data:
        v.shape === 'pairs'
          ? data.map((d) => [d.x, d.y])
          : v.shape === 'mapped fields'
            ? data.map((d) => ({ label: d.label, hours: d.x, score: d.y }))
            : data,
      xField: v.shape === 'mapped fields' ? 'hours' : 'x',
      yField: v.shape === 'mapped fields' ? 'score' : 'y',
    }),
  },
  'A01-F02': {
    expected: 'Each series has a colour, a symbol and a legend toggle.',
    props: { series: two },
  },
  'A01-F03': {
    expected: 'The area of each bubble follows the size field.',
    props: { sizeField: 'size', pointOpacity: 0.6, table: 'toggle' },
    controls: [choice('max', 'Largest radius', '22', ['12', '22', '34'])],
    from: (v) => ({ maxRadius: Number(v.max) }),
  },
  'A01-F04': {
    expected: 'A category field colours and shapes the points.',
    props: { seriesField: 'team' },
  },
  'A01-F05': {
    expected: 'Dates sit on a time axis with localised ticks.',
    props: { data: days, xType: 'time' },
    controls: [choice('locale', 'Locale', 'en', ['en', 'de', 'ja'])],
    from: (v) => ({ locale: v.locale }),
  },
  'A01-F06': {
    expected: 'Points without usable coordinates are skipped and counted.',
    props: {
      data: [
        ...data.slice(0, 8),
        { label: 'No x', y: 4 },
        { label: 'Text', x: 3, y: 'n/a' },
      ],
    },
    setup: panelFor('Skipped', (e) => `${e.skippedCount} points skipped`),
  },
  'A01-F07': {
    expected:
      'Jitter separates identical points without moving them on the axes.',
    props: {
      data: Array.from({ length: 24 }, (_, i) => ({
        label: `R${i}`,
        x: 1 + (i % 3),
        y: 5 + (i % 2),
      })),
      pointOpacity: 0.6,
    },
    controls: [choice('jitter', 'Jitter (px)', '12', ['0', '6', '12', '20'])],
    from: (v) => ({ jitter: Number(v.jitter) }),
  },
  'A01-F08': {
    expected: 'Error bars come from fields, in one or both directions.',
    controls: [check('y', 'Vertical', true), check('x', 'Horizontal', false)],
    from: (v) => ({
      errorYField: v.y ? 'err' : '',
      errorXField: v.x ? 'err' : '',
    }),
  },
  'A01-F09': {
    expected: 'Extra fields travel with each point into tooltips and events.',
    props: {
      tooltipFormat: (m: {
        label: string;
        raw: { team: string; size: number };
      }) => `${m.label}, team ${m.raw.team}, ${m.raw.size} sessions`,
    },
    setup({ element, log }) {
      element.addEventListener('war-item-hover', (e) =>
        log(JSON.stringify((e as CustomEvent).detail.raw)),
      );
    },
  },
  'A01-F10': {
    expected:
      'A pasted CSV is parsed in the page and its columns mapped to the axes.',
    props: { xField: 'width', yField: 'mass', keyField: 'name' },
    from: () => ({
      data: 'name,width,mass\nbolt,4,11\nnut,6,9\nscrew,3,5\nwasher,9,3'
        .split('\n')
        .slice(1)
        .map((line) => {
          const [name, width, mass] = line.split(',');
          return { name, width, mass };
        }),
    }),
  },
  'A01-F11': {
    expected: 'Points are added and removed from code.',
    setup({ element, button }) {
      let n = 0;
      button('Add a point', () =>
        element.addPoints({ label: `New ${++n}`, x: 2 + n, y: 80 - n * 4 }),
      );
      button('Remove the first', () => element.removePoint(firstKey(element)));
    },
  },
  'A01-F12': {
    expected: 'Units and number formats apply to axes, tooltips and table.',
    props: {
      xTitle: 'Distance (km)',
      yTitle: 'Cost',
      valueFormat: { style: 'currency', currency: 'EUR' },
      xFormat: { style: 'unit', unit: 'kilometer' },
      table: 'toggle',
    },
  },
  'A02-F01': {
    expected: 'Nice ticks follow the data or a fixed domain.',
    props: { xTitle: 'Hours', yTitle: 'Score' },
    controls: [check('fixed', 'Fixed 0 to 100', false)],
    from: (v) => ({ yDomain: v.fixed ? [0, 100] : undefined }),
  },
  'A02-F02': {
    expected: 'A log or square-root scale spreads wide values.',
    props: { data: log },
    controls: [choice('scale', 'X scale', 'log', ['linear', 'log', 'sqrt'])],
    from: (v) => ({ xType: v.scale }),
  },
  'A02-F03': {
    expected: 'Names or dates along the horizontal axis.',
    controls: [choice('kind', 'X axis', 'category', ['category', 'time'])],
    from: (v) => ({
      xType: v.kind,
      data:
        v.kind === 'time'
          ? days
          : data.map((d, i) => ({
              ...d,
              x: ['North', 'South', 'East', 'West'][i % 4],
            })),
    }),
  },
  'A02-F04': {
    expected: 'Grid lines and alternating bands can be switched.',
    controls: [check('grid', 'Grid', true), check('bands', 'Bands', true)],
    from: (v) => ({ noGrid: !v.grid, bands: v.bands }),
  },
  'A02-F05': {
    expected: 'Mean, median and target lines are drawn with their values.',
    props: {
      references: [
        { axis: 'y', value: 'mean', label: 'Mean' },
        { axis: 'x', value: 'median', label: 'Median' },
        { axis: 'y', value: 75, label: 'Target' },
      ],
    },
    setup: ({ element, button }) => update(element, button),
  },
  'A02-F06': {
    expected: 'Two split values make four named zones.',
    props: {
      quadrants: {
        x: 6,
        y: 55,
        labels: ['Quick wins', 'Stars', 'Low', 'Slow'],
      },
    },
  },
  'A02-F07': {
    expected: 'The fitted curve shows its equation and R squared.',
    controls: [
      choice('trend', 'Trend', 'linear', [
        'linear',
        'polynomial',
        'exponential',
        'loess',
      ]),
    ],
    from: (v) => ({ trend: v.trend }),
  },
  'A02-F08': {
    expected: 'Each group is enclosed by its hull or 95% ellipse.',
    props: { series: two },
    controls: [choice('kind', 'Enclosure', 'ellipse', ['ellipse', 'hull'])],
    from: (v) => ({ enclosure: v.kind }),
  },
  'A02-F09': {
    expected: 'The second series is read on the right axis.',
    props: {
      yTitle: 'Score',
      y2Title: 'Revenue',
      series: [
        two[0],
        {
          name: 'Revenue',
          secondAxis: true,
          data: data.map((d) => ({
            label: `r${d.label}`,
            x: d.x,
            y: d.x * 1000,
          })),
        },
      ],
    },
  },
  'A02-F11': {
    expected: 'Axis titles with units, localised ticks.',
    props: { xTitle: 'Study time (hours)', yTitle: 'Exam score (points)' },
  },
  'A02-F12': {
    expected: 'Histograms on the top and right show how the points spread.',
    props: { data: cloud(120), marginals: true, radius: 3 },
  },
  'A03-F01': {
    expected: 'Shapes tell groups apart without colour.',
    controls: [
      choice('shape', 'Shape', 'auto', [
        'auto',
        'circle',
        'square',
        'diamond',
        'triangle',
        'cross',
      ]),
    ],
    props: { series: two, radius: 7 },
    from: (v) => ({ shape: v.shape }),
  },
  'A03-F02': {
    expected: 'Radius and opacity are adjustable.',
    controls: [
      choice('radius', 'Radius', '8', ['3', '5', '8', '12']),
      choice('opacity', 'Opacity', '0.5', ['0.25', '0.5', '1']),
    ],
    from: (v) => ({
      radius: Number(v.radius),
      pointOpacity: Number(v.opacity),
    }),
  },
  'A03-F03': {
    expected:
      'Points are coloured by threshold on their value, or by a palette per group.',
    props: { seriesField: 'team' },
    controls: [choice('mode', 'Colour', 'scale', ['scale', 'palette'])],
    from: (v) =>
      v.mode === 'scale'
        ? {
            thresholds: [0, 45, 60, 75].map((from, i) => ({
              from,
              color: `color-mix(in srgb, var(--war-color-primary) ${25 + i * 25}%, var(--war-color-surface))`,
            })),
            seriesField: '',
          }
        : { colors: ['var(--war-color-info)', 'var(--war-color-warning)'] },
  },
  'A03-F04': {
    expected:
      'Labels name all, the top three or the outliers, and annotations add notes.',
    props: { annotations: [{ x: 9, y: 25, text: 'Was ill' }] },
    controls: [choice('labels', 'Labels', 'top', ['top', 'outliers', 'all'])],
    from: (v) => ({
      pointLabels: v.labels,
      outliers: v.labels === 'outliers' ? 2 : 0,
    }),
  },
  'A03-F05': {
    expected:
      'Points take an image from a field; their names stay in labels and table.',
    props: {
      imageField: 'icon',
      data: data.slice(0, 6).map((d) => ({
        ...d,
        icon: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M10 1l3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z" fill="orange"/></svg>')}`,
      })),
    },
  },
  'A03-F06': {
    expected:
      'Hover a series in the legend or highlight points from code; the rest fade.',
    props: { series: two },
    setup: ({ element, button }) => {
      button('Highlight Plan A', () => (element.highlightKeys = ['Plan A']));
      button('Clear', () => (element.highlightKeys = []));
    },
  },
  'A03-F07': {
    expected: 'Light and dark themes restyle axes, points and text.',
    controls: [choice('theme', 'Theme', 'dark', ['light', 'dark', 'auto'])],
    from: (v) => ({ theme: v.theme }),
  },
  'A03-F08': {
    expected: 'Outlines separate overlapping points.',
    props: { radius: 10, jitter: 0 },
    controls: [choice('width', 'Outline', '2px', ['0px', '1px', '2px', '3px'])],
    setup({ element, values }) {
      element.style.setProperty(
        '--war-chart-stroke-width',
        String(values['width']),
      );
      element.style.setProperty(
        '--war-chart-stroke',
        'var(--war-color-on-surface)',
      );
    },
  },
  'A03-F09': {
    expected: 'The legend moves to any side and hides series.',
    props: { series: two },
    controls: [
      choice('legend', 'Legend', 'end', [
        'end',
        'start',
        'top',
        'bottom',
        'none',
      ]),
    ],
    from: (v) => ({ legend: v.legend }),
  },
  'A03-F10': {
    expected: 'Many points become a heat grid whose opacity follows the count.',
    props: { data: cloud(900) },
    controls: [choice('cells', 'Columns', '20', ['0', '12', '20', '32'])],
    from: (v) => ({ heatCells: Number(v.cells) }),
  },
  'A03-F11': {
    expected: 'Points are joined in order, optionally with arrows.',
    controls: [choice('connect', 'Connect', 'arrow', ['line', 'arrow'])],
    from: (v) => ({ connect: v.connect }),
  },
  'A03-F12': {
    expected: 'Points far from the trend get a ring.',
    props: { trend: 'linear', pointLabels: 'outliers' },
    controls: [choice('limit', 'Deviations', '2', ['1', '2', '3'])],
    from: (v) => ({ outliers: Number(v.limit) }),
    setup: panelFor('Outliers', (e) => e.getOutliers().join(', ') || 'none'),
  },
  'A04-F01': {
    expected: 'Hover or focus a point for its details.',
    setup: ({ element, button }) =>
      void button('Show Ada', () => element.showTooltip('Ada', true)),
  },
  'A04-F02': {
    expected: 'Wheel or + and - zoom, drag pans, 0 resets.',
    props: { zoomable: true, data: cloud(80) },
    setup: ({ element, button }) => {
      button('Zoom in', () => element.zoom(1.5));
      button('Zoom out', () => element.zoom(1 / 1.5));
      button('Reset', () => element.resetView());
    },
  },
  'A04-F03': {
    expected: 'Drag a box or draw a lasso; Shift adds to the selection.',
    props: { ...select, brush: 'box' },
    controls: [choice('brush', 'Brush', 'box', ['box', 'lasso'])],
    from: (v) => ({ brush: v.brush }),
    setup(context) {
      context.button('Select x 3–7', () =>
        context.element.selectRange([3, 7], [0, 100]),
      );
      void panelFor(
        'Selected',
        (e) => `${e.selected.length}: ${e.selected.join(', ')}`,
      )!(context);
    },
  },
  'A04-F04': {
    expected: 'Click points to select several; click again to remove.',
    props: select,
  },
  'A04-F05': {
    expected: 'Selecting in one chart highlights the same people in the other.',
    props: select,
    setup({ element, add }) {
      element.style.inlineSize = '17rem';
      const other = add({
        data: data.map((d) => ({ ...d, x: d.size, y: d.err })),
        ...select,
      });
      other.style.inlineSize = '17rem';
      for (const [from, to] of [
        [element, other],
        [other, element],
      ] as const)
        from.addEventListener(
          'war-selection-change',
          () => (to.highlightKeys = [...from.selected]),
        );
    },
  },
  'A04-F06': {
    expected: 'One tab stop; arrows walk the points from left to right.',
    props: select,
    setup: ({ element, button }) =>
      void button('Focus the first point', () =>
        element.focusItem(firstKey(element)),
      ),
  },
  'A04-F07': {
    expected: 'A crosshair follows the pointer with axis readouts.',
    props: { crosshair: true },
  },
  'A04-F08': {
    expected: 'Press a legend entry to hide a series, or isolate one.',
    props: { series: two },
    setup: ({ element, button }) => {
      button('Isolate Plan B', () => (element.hiddenKeys = ['Plan A']));
      button('Reset', () => (element.hiddenKeys = []));
    },
  },
  'A04-F09': {
    expected: 'Type a name to highlight and focus its point.',
    setup({ element, doc, target }) {
      const input = doc.createElement('input');
      input.type = 'search';
      input.setAttribute('aria-label', 'Find a point');
      input.placeholder = 'Find a name';
      input.addEventListener('input', () => {
        const query = input.value.toLowerCase();
        element.highlightKeys = query
          ? element
              .getItems()
              .map((i: { key: string }) => i.key)
              .filter((k: string) => k.toLowerCase().includes(query))
          : [];
        if (element.highlightKeys[0])
          element.showTooltip(element.highlightKeys[0], true);
      });
      target.prepend(input);
    },
  },
  'A04-F10': {
    expected: 'Drag a point to change its values; Undo restores them.',
    props: { editablePoints: true, trend: 'linear' },
    setup: ({ element, button, log }) => {
      element.addEventListener('war-point-change', (e) =>
        log(JSON.stringify((e as CustomEvent).detail)),
      );
      button('Move Ada up', () => element.movePoint('Ada', 1, 90));
      button('Undo', () => element.undo());
    },
  },
  'A04-F11': {
    expected:
      'Press Play to move through the periods; points travel to their new height.',
    props: {
      frames: [
        { label: 'Q1', data },
        { label: 'Q2', data: next },
      ],
      duration: 700,
      yDomain: [0, 100],
    },
  },
  'A04-F12': {
    expected: 'Right click or Shift+F10 opens a details panel for the point.',
    setup({ element, panel, button }) {
      const out = panel('Details');
      element.addEventListener('war-item-menu', (e) => {
        e.preventDefault();
        out.textContent = JSON.stringify(
          (e as CustomEvent).detail.raw,
          null,
          1,
        );
      });
      button('Exclude the first point', () =>
        element.removePoint(firstKey(element)),
      );
    },
  },
  'A05-F02': {
    expected:
      'An even sample is drawn and the corner says how many of the total are shown.',
    props: { data: cloud(1500), radius: 2 },
    controls: [choice('max', 'Draw at most', '300', ['100', '300', '1500'])],
    from: (v) => ({ maxPoints: Number(v.max) }),
  },
  'A05-F03': {
    expected: 'A table lists every shown point.',
    props: { table: 'toggle', description: 'Score rises with hours studied.' },
  },
  'A05-F04': {
    expected: 'Downloads an SVG or PNG made in the browser.',
    props: { heading: 'Scores', trend: 'linear' },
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
  'A05-F05': {
    expected: 'Shown points export as CSV or JSON.',
    setup({ element, button, panel }) {
      const out = panel('CSV');
      button(
        'Preview CSV',
        async () => (out.textContent = await element.toCSV()),
      );
      button('Download CSV', () => element.download('csv'));
      button('Download JSON', () => element.download('json'));
    },
  },
  'A05-F06': {
    expected:
      'Count, means, correlation and quartiles of the selection or all points.',
    props: select,
    setup: panelFor('Statistics', (e) =>
      e.stats(e.selected.length ? e.selected : undefined),
    ),
  },
  'A05-F07': {
    expected: 'One small chart per team with shared axes.',
    props: {
      data: data.filter((d) => d.team === 'Green'),
      heading: 'Green',
      xDomain: [0, 13],
      yDomain: [0, 100],
      height: 200,
    },
    setup({ element, add }) {
      element.style.inlineSize = '17rem';
      add({
        data: data.filter((d) => d.team === 'Blue'),
        heading: 'Blue',
        xDomain: [0, 13],
        yDomain: [0, 100],
        height: 200,
      }).style.inlineSize = '17rem';
    },
  },
  'A05-F08': {
    expected:
      'Three variables against each other in a grid, with linked selection.',
    props: {
      height: 170,
      selectionMode: 'single',
      xField: 'x',
      yField: 'y',
      xTitle: 'hours',
      yTitle: 'score',
    },
    setup({ element, add, target }) {
      target.style.display = 'grid';
      target.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
      const charts = [element];
      for (const [xField, yField, xTitle, yTitle] of [
        ['x', 'size', 'hours', 'sessions'],
        ['y', 'size', 'score', 'sessions'],
      ])
        charts.push(
          add({
            data,
            height: 170,
            selectionMode: 'single',
            xField,
            yField,
            xTitle,
            yTitle,
          }),
        );
      for (const from of charts)
        from.addEventListener('war-selection-change', () => {
          for (const to of charts)
            if (to !== from) to.highlightKeys = [...from.selected];
        });
    },
  },
  'A05-F09': {
    expected: 'Events are logged and methods drive the chart.',
    props: { ...select, zoomable: true },
    setup({ element, button, log }) {
      element.addEventListener('war-view-change', (e) =>
        log(JSON.stringify((e as CustomEvent).detail)),
      );
      button('zoom()', () => element.zoom(1.3));
      button('select()', () => element.select(firstKey(element)));
      button('stats()', () => log(JSON.stringify(element.stats())));
    },
  },
  'A05-F10': {
    expected:
      'The host counts usage from events; the chart sends nothing anywhere.',
    props: select,
    setup({ element, panel, button }) {
      const counts: Record<string, number> = {};
      const out = panel('Host counters');
      for (const name of [
        'war-item-click',
        'war-selection-change',
        'war-view-change',
      ])
        element.addEventListener(name, () => {
          counts[name] = (counts[name] ?? 0) + 1;
          out.textContent = JSON.stringify(counts);
        });
      button('Select a point', () => element.select(firstKey(element)));
    },
  },
  'A05-F11': {
    expected:
      'Zoom, selection and hidden series become a link fragment and back.',
    props: { ...select, zoomable: true, series: two },
    setup({ element, button, panel }) {
      const out = panel('Link');
      let link = '';
      button('Zoom and select', () => {
        element.zoom(1.4);
        element.select(firstKey(element));
      });
      button(
        'Make link',
        () =>
          (out.textContent = link =
            `#view=${encodeURIComponent(JSON.stringify({ view: element.view, state: element.getState() }))}`),
      );
      button('Reset', () => {
        element.resetView();
        element.clearSelection();
      });
      button('Open link', () => {
        if (!link) return;
        const saved = JSON.parse(decodeURIComponent(link.slice(6)));
        element.view = saved.view;
        element.setState(saved.state);
      });
    },
  },
  'A05-F12': {
    expected: 'A debug view reads items, fit and statistics.',
    setup: panelFor('Debug', (e) => ({
      fit: e.getFit()?.equation,
      stats: e.stats(),
      first: e.getItems()[0],
    })),
  },
  'A06-F01': {
    expected: 'A local k-means colours the points into clusters.',
    props: { data: cloud(90), enclosure: 'hull' },
    controls: [choice('k', 'Clusters', '3', ['2', '3', '4', '5'])],
    from: (v) => ({ clusters: Number(v.k) }),
  },
  'A06-F02': {
    expected: 'Sliders filter by x and y; the hidden count is shown.',
    setup({ element, doc, target, panel }) {
      const out = panel('Filter');
      for (const [axis, max] of [
        ['x', 12],
        ['y', 100],
      ] as const) {
        const input = doc.createElement('input');
        input.type = 'range';
        input.min = '0';
        input.max = String(max);
        input.value = '0';
        input.setAttribute('aria-label', `Minimum ${axis}`);
        input.addEventListener('input', async () => {
          element.ranges = {
            ...element.ranges,
            [axis]: [Number(input.value), Infinity],
          };
          await element.updateComplete;
          out.textContent = `${data.length - element.getItems().length} points hidden`;
        });
        target.append(input);
      }
    },
  },
  'A06-F03': {
    expected: 'Points above the threshold change colour and are counted.',
    controls: [choice('limit', 'Threshold', '60', ['40', '60', '75'])],
    from: (v) => ({
      thresholds: [
        { from: 0, color: 'var(--war-color-primary)' },
        { from: Number(v.limit), color: 'var(--war-color-danger)' },
      ],
      references: [{ axis: 'y', value: Number(v.limit), label: 'Limit' }],
    }),
    setup: panelFor(
      'Beyond',
      (e) =>
        `${e.getItems().filter((i: { y: number }) => i.y >= e.thresholds[1].from).length} points`,
    ),
  },
  'A06-F04': {
    expected: 'Notes stay anchored to their data position while zooming.',
    props: {
      zoomable: true,
      annotations: [
        { x: 9, y: 25, text: 'Was ill' },
        { x: 12, y: 79, text: 'Best' },
      ],
    },
    setup: ({ element, button }) =>
      void button('Zoom', () => element.zoom(1.2)),
  },
  'A06-F05': {
    expected: 'A top list beside the chart highlights its point on click.',
    setup({ element, doc, target }) {
      const list = doc.createElement('ol');
      for (const d of [...data].sort((a, b) => b.y - a.y).slice(0, 3)) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = `${d.label} ${d.y}`;
        button.onclick = () => {
          element.highlightKeys = [d.label];
          element.showTooltip(d.label, true);
        };
        list.appendChild(doc.createElement('li')).append(button);
      }
      target.append(list);
      element.style.inlineSize = '24rem';
    },
  },
  'A06-F06': {
    expected: 'Counts and shares per quadrant follow the data.',
    props: { quadrants: { x: 6, y: 55 } },
    setup(context) {
      update(context.element, context.button);
      void panelFor(
        'Quadrants',
        (e) => {
          const items = e.getItems() as { x: number; y: number }[];
          return (['high', 'low'] as const)
            .flatMap((h) =>
              (['left', 'right'] as const).map((w) => {
                const n = items.filter(
                  (i) =>
                    i.y >= 55 === (h === 'high') &&
                    i.x >= 6 === (w === 'right'),
                ).length;
                return `${h} ${w}: ${n} (${Math.round((n / items.length) * 100)}%)`;
              }),
            )
            .join('\n');
        },
        ['war-legend-toggle'],
      )!(context);
    },
  },
  'A06-F07': {
    expected:
      'The correlation is explained in words, with a warning for small samples.',
    props: { trend: 'linear' },
    controls: [choice('sample', 'Sample', 'all', ['all', 'five points'])],
    from: (v) => ({ data: v.sample === 'all' ? data : data.slice(0, 5) }),
    setup: panelFor('Summary', (e) => {
      const { correlation: r, count } = e.stats();
      const strength =
        Math.abs(r) > 0.7 ? 'Strong' : Math.abs(r) > 0.4 ? 'Moderate' : 'Weak';
      return `${strength} ${r >= 0 ? 'positive' : 'negative'} relationship (r = ${r.toFixed(2)}, n = ${count}).${count < 10 ? ' Too few points to rely on it.' : ''}`;
    }),
  },
  'A06-F08': {
    expected: 'Arrows run from each earlier position to the current one.',
    props: { data: next, compareData: data },
  },
  'A06-F09': {
    expected: 'Each step highlights part of the chart with a caption.',
    props: { zoomable: true, caption: 'Press Next to start.' },
    setup({ element, button }) {
      const steps = [
        { view: undefined, keys: [] as string[], text: 'All students.' },
        {
          view: { x: [8, 10], y: [10, 50] },
          keys: ['Ivy'],
          text: 'Ivy is the exception.',
        },
        {
          view: undefined,
          keys: ['Kim', 'Lee'],
          text: 'The longest study times score high.',
        },
      ];
      let at = 0;
      button('Next', () => {
        const step = steps[at++ % steps.length]!;
        element.view = step.view;
        element.highlightKeys = step.keys;
        element.caption = step.text;
      });
    },
  },
  'A06-F10': {
    expected: 'Statistics of the two teams side by side.',
    props: { seriesField: 'team' },
    setup: panelFor('Segments', (e) =>
      ['Green', 'Blue']
        .map((team) => {
          const keys = data.filter((d) => d.team === team).map((d) => d.label);
          const s = e.stats(keys);
          return `${team}: n=${s.count} mean score ${s.meanY.toFixed(1)}`;
        })
        .join('\n'),
    ),
  },
  'A06-F11': {
    expected: 'New points above the limit raise a listed alert.',
    props: {
      quadrants: { x: 6, y: 80, labels: ['Alert zone', 'Alert zone', '', ''] },
    },
    setup({ element, button, log }) {
      let n = 0;
      button('Receive a reading', () => {
        const y = 60 + ((++n * 17) % 40);
        element.addPoints({ label: `R${n}`, x: 2 + (n % 9), y });
        if (y >= 80) log(`Alert: R${n} entered the zone (${y})`);
      });
    },
  },
  'A06-F12': {
    expected: 'Save the current view under a name and return to it.',
    props: { zoomable: true },
    setup({ element, button, doc, target }) {
      const list = doc.createElement('div');
      target.append(list);
      let n = 0;
      button('Zoom in', () => element.zoom(1.4));
      button('Save view', () => {
        const view = element.view;
        const entry = doc.createElement('button');
        entry.type = 'button';
        entry.textContent = `View ${++n}`;
        entry.onclick = () => (element.view = view);
        list.append(entry);
      });
      button('Reset', () => element.resetView());
    },
  },
  'A02-F10': {
    expected:
      'A far outlier no longer crushes the cloud: the cut is marked on the axis, and reversing flips the scale.',
    props: {
      data: [...data, { label: 'Far', x: 6.5, y: 400, size: 20 }],
      yTitle: 'Score',
      table: 'visible',
    },
    controls: [
      check('cut', 'Cut the empty range (80 to 380)', true),
      check('reverse', 'Reverse the y axis'),
    ],
    from: (v) => ({
      axisBreaks: v.cut ? [{ axis: 'y', from: 80, to: 380 }] : [],
      invertY: v.reverse,
    }),
  },
  'A05-F01': {
    expected:
      'Large sets stay responsive: at most maxPoints are drawn, the read-out shows the step, and zooming in draws more of them.',
    controls: [
      choice('count', 'Points', '20000', ['2000', '20000', '100000']),
      choice('limit', 'maxPoints', '1500', ['500', '1500', '5000']),
    ],
    from: (v) => ({
      data: cloud(Number(v.count)),
      maxPoints: Number(v.limit),
      table: 'toggle',
    }),
    setup({ element, button, panel }) {
      const out = panel('Level of detail');
      const refresh = () =>
        void element.updateComplete.then(() => {
          const drawn = q(element, '.mark').length;
          out.textContent = `drawn ${drawn} of ${element.data.length}, every ${element.detailStep} point(s)`;
        });
      button('Zoom in', () => {
        element.zoom(4);
        refresh();
      });
      button('Reset', () => {
        element.resetView();
        refresh();
      });
      refresh();
    },
  },
  'A08-F12': {
    expected:
      'Export tokens lists every token with contrast data; Style policy shows the nonce and how many style elements the chart creates.',
    props: { nonce: 'abc123', theme: 'dark', yTitle: 'Score' },
    setup({ element, button, panel }) {
      const out = panel('Result');
      button('Export tokens', async () => {
        const css = await element.exportTokens('.my-chart');
        out.textContent = `${css.split('\n').length} lines\n${css.split('\n').slice(0, 8).join('\n')}`;
      });
      button('Style policy', () => {
        const r = element.styleReport();
        out.textContent = `${r.styleElements} style tags, ${r.adoptedSheets} adopted sheets, nonce ${r.nonce}`;
      });
    },
  },
  'A09-F12': {
    expected:
      'The text parts turn with the writing mode, the y title stands upright in vertical modes, and tall scripts are not clipped.',
    props: {
      ...{ xTitle: '時間', yTitle: '点数', table: 'toggle' },
      data: data.map((d, i) => ({
        ...d,
        label: ['東京', 'ภาษาไทย', 'العربية', 'Ada'][i % 4] + i,
      })),
    },
    controls: [
      choice('mode', 'Writing mode', 'vertical-rl', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
      ]),
      choice('height', 'Line height', '1.8', ['1.2', '1.8', '2.4']),
    ],
    from: (v) => ({ writingMode: v.mode, textLineHeight: v.height }),
  },
  'A10-F03': {
    expected:
      'The Angular component takes data as a signal input, raises itemClick and works without zones.',
    props: { table: 'toggle' },
    async setup({ element, log }) {
      try {
        const { setupAngular } =
          await import('./scatter-chart-angular-demo.js');
        await setupAngular(element, data, log);
      } catch (error) {
        // Unit tests run without the Angular build; the docs site has it.
        log(`The Angular wrapper is not available here: ${String(error)}`);
      }
    },
  },
  'A10-F04': {
    expected:
      'The Vue component takes data as a prop and emits item-click with the point.',
    async setup({ element, log }) {
      const [{ WarScatterChart }, { createApp, h, ref }] = await Promise.all([
        import('@warlockcode/warui-vue'),
        import('vue'),
      ]);
      const host = element.ownerDocument.createElement('div');
      element.replaceWith(host);
      const clicked = ref('nothing clicked');
      createApp({
        render: () =>
          h('div', [
            h(WarScatterChart, {
              label: 'Vue scatter',
              data,
              table: 'toggle',
              onItemClick: (e: CustomEvent<{ key?: string }>) => {
                clicked.value = `clicked ${e.detail.key}`;
                log(`Vue emitted item-click: ${e.detail.key}`);
              },
            }),
            h('p', `State: ${clicked.value}`),
          ]),
      }).mount(host);
    },
  },
  'A10-F07': {
    expected:
      'Markup like a server sends it, with the data as an attribute, becomes a working chart once the element is defined.',
    setup({ element, doc, log, panel }) {
      const out = panel('Hydration');
      // What a server would send: the element with JSON data, before any script ran.
      const host = doc.createElement('div');
      const json = JSON.stringify(data.slice(0, 4)).replaceAll('"', '&quot;');
      host.innerHTML = `<war-scatter-chart label="Rendered on the server" data="${json}"></war-scatter-chart>`;
      element.replaceWith(host);
      const chart = host.firstElementChild as ChartElement;
      void chart.updateComplete.then(() => {
        const points = q(chart, '.mark').length;
        log(`hydrated with ${points} points from the attribute`);
        out.textContent = `${points} points, label "${chart.label}"`;
      });
    },
  },
  'A10-F12': {
    expected:
      'warScatterTestKit lists the points and clicks one the way a test would.',
    async setup({ element, button, panel }) {
      const { warScatterTestKit: kit } =
        await import('@warlockcode/warui/components/scatter-chart/framework-test-kit');
      const out = panel('Test kit');
      button('pointKeys()', () => {
        out.textContent = kit.pointKeys(element as never).join(', ');
      });
      button("clickPoint('Ada')", () => {
        void kit.clickPoint(element as never, 'Ada').then((detail) => {
          out.textContent = `item-click: ${detail?.key}`;
        });
      });
    },
  },
};

export const scatterExamples = chartExamples(
  {
    prefix: 'SCAT',
    tag: 'war-scatter-chart',
    name: 'WarScatterChart',
    load: () =>
      import('@warlockcode/warui/components/scatter-chart/war-scatter-chart'),
    titles,
    base: { data },
    next: { data: next },
    labelled: (words) => ({
      series: words.map((name, i) => ({
        name,
        data: [
          [1 + i, 3 + i],
          [4 + i, 8 - i],
        ],
      })),
    }),
    large: (count) => ({ data: cloud(count) }),
  },
  demos,
);
