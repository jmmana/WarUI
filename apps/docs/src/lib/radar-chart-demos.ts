import {
  chartExamples,
  check,
  choice,
  firstKey,
  watch,
  type ChartDemo,
  type ChartElement,
} from './chart-demo.js';
import { titles } from './radar-chart-titles.js';

const axes = ['Speed', 'Power', 'Range', 'Comfort', 'Safety', 'Price'];
const team = (name: string, values: unknown[], extra: object = {}) => ({
  name,
  values,
  ...extra,
});
const data = [
  team('Model A', [80, 65, 70, 55, 90, 60]),
  team('Model B', [60, 85, 50, 75, 70, 80]),
];
const next = [
  team('Model A', [60, 80, 55, 70, 85, 75]),
  team('Model B', [75, 60, 70, 55, 80, 65]),
];
const indicators = axes.map((name) => ({ name }));
const three = [...data, team('Model C', [50, 55, 90, 85, 60, 45])];
const select = { selectionMode: 'multiple' };
type Button = (label: string, run: () => unknown) => unknown;
const update = (element: ChartElement, button: Button) => {
  let flip = false;
  button('Update values', () => {
    flip = !flip;
    element.data = flip ? next : data;
  });
};
const show =
  (
    label: string,
    value: (element: ChartElement) => unknown,
    events: string[] = [
      'war-selection-change',
      'war-legend-toggle',
      'war-value-input',
    ],
  ): ChartDemo['setup'] =>
  ({ element, panel }) =>
    void watch(element, panel(label), () => value(element), events);
const dot = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="orange"/></svg>')}`;
const named = (names: string[], values: number[], series = 'Score') => ({
  indicators: names.map((name) => ({ name })),
  data: [team(series, values)],
});

const demos: Record<string, ChartDemo> = {
  'A01-F01': {
    expected:
      'Axes come from indicators, from value names or from label/value records.',
    controls: [
      choice('shape', 'Data shape', 'indicators', [
        'indicators',
        'named values',
        'records',
      ]),
    ],
    from: (v) =>
      v.shape === 'indicators'
        ? { indicators, data }
        : v.shape === 'records'
          ? { data: axes.map((label, i) => ({ label, value: 40 + i * 8 })) }
          : {
              data: [
                {
                  name: 'Model A',
                  values: Object.fromEntries(
                    axes.map((a, i) => [a, 40 + i * 8]),
                  ),
                },
              ],
            },
  },
  'A01-F02': {
    expected:
      'Axis order follows the list; start angle and direction are adjustable.',
    props: { indicators },
    controls: [
      choice('start', 'Start angle', '30', ['0', '30', '90']),
      check('ccw', 'Counter-clockwise', false),
    ],
    from: (v) => ({ startAngle: Number(v.start), counterClockwise: v.ccw }),
  },
  'A01-F03': {
    expected: 'Each axis has its own limits and unit, shown at its end.',
    props: {
      indicators: [
        { name: 'Top speed', max: 300, unit: 'km/h' },
        { name: 'Power', max: 500, unit: 'kW' },
        { name: 'Seats', max: 7 },
        { name: 'Boot', max: 900, unit: 'L' },
      ],
      data: [
        team('Model A', [220, 310, 5, 480]),
        team('Model B', [180, 200, 7, 800]),
      ],
    },
  },
  'A01-F04': {
    expected: 'One scale, printed on the rings, for every axis.',
    props: { indicators, min: 0, max: 100, unit: '%' },
  },
  'A01-F05': {
    expected:
      'Where lower is better the axis is inverted, so further out is always better.',
    props: {
      indicators: indicators.map((a) =>
        a.name === 'Price'
          ? { ...a, inverted: true, max: 100 }
          : { ...a, max: 100 },
      ),
    },
  },
  'A01-F06': {
    expected:
      'A missing value breaks the outline, counts as zero or is skipped.',
    props: { indicators, data: [team('Model A', [80, null, 70, 55, 90, 60])] },
    controls: [choice('mode', 'Missing', 'gap', ['gap', 'zero', 'skip'])],
    from: (v) => ({ nullHandling: v.mode }),
  },
  'A01-F07': {
    expected: 'Ordered names map to rings.',
    props: {
      indicators: ['Urgency', 'Impact', 'Effort', 'Risk'].map((name) => ({
        name,
        levels: ['None', 'Low', 'Medium', 'High'],
      })),
      data: [team('Ticket 12', ['High', 'Medium', 'Low', 'Medium'])],
      rings: 3,
      table: 'toggle',
    },
  },
  'A01-F08': {
    expected: 'A log or square-root axis spreads wide values.',
    controls: [choice('scale', 'Scale', 'log', ['linear', 'log', 'sqrt'])],
    from: (v) => ({
      indicators: ['Web', 'App', 'Store', 'Phone'].map((name) => ({
        name,
        scale: v.scale,
        min: 1,
        max: 100000,
      })),
      data: [team('Visits', [90000, 5000, 300, 20])],
    }),
  },
  'A01-F09': {
    expected: 'Diamonds mark each target; names say the gap to it.',
    props: {
      indicators: axes.map((name, i) => ({ name, target: 60 + (i % 3) * 10 })),
    },
  },
  'A01-F10': {
    expected: 'Duplicates, short rows and missing values are reported.',
    props: {
      indicators: [{ name: 'A' }, { name: 'A' }, { name: 'B' }, { name: 'C' }],
      data: [team('Row', [1, 2, null])],
    },
    setup: show('getWarnings()', (e) => e.getWarnings().join('\n')),
  },
  'A01-F11': {
    expected:
      'The polygon moves to new values; selection and hidden series stay.',
    props: { indicators, ...select, duration: 700 },
    setup: ({ element, button }) => update(element, button),
  },
  'A01-F12': {
    expected:
      'Each axis is rescaled by its own range, or each series to its shares.',
    props: { indicators, data: three },
    controls: [
      choice('mode', 'Normalise', 'minmax', ['minmax', 'share', 'none']),
    ],
    from: (v) => ({ scaling: v.mode }),
    setup: show('Scores', (e) =>
      e
        .getScores()
        .map(
          (s: { name: string; average: number }) =>
            `${s.name}: ${s.average.toFixed(1)}`,
        )
        .join('\n'),
    ),
  },
  'A02-F01': {
    expected: 'Three series with their own colours, markers and legend.',
    props: { indicators, data: three },
  },
  'A02-F02': {
    expected:
      'Each series sets fill and dash; opacity and line width are shared.',
    props: {
      indicators,
      data: [data[0], { ...data[1]!, dashed: true, fill: false }],
    },
    controls: [
      choice('opacity', 'Fill opacity', '0.35', ['0.1', '0.35', '0.6']),
      choice('line', 'Line width', '2px', ['1px', '2px', '4px']),
    ],
    from: (v) => ({ fillOpacity: Number(v.opacity) }),
    setup({ element, values }) {
      element.style.setProperty(
        '--war-chart-line-width',
        String(values['line']),
      );
    },
  },
  'A02-F03': {
    expected: 'Vertex markers differ in shape and size.',
    props: { indicators },
    controls: [choice('size', 'Marker size', '6', ['3', '6', '9'])],
    from: (v) => ({ markerSize: Number(v.size) }),
  },
  'A02-F04': {
    expected: 'Straight or smooth outlines.',
    props: { indicators },
    controls: [choice('curve', 'Curve', 'smooth', ['smooth', 'linear'])],
    from: (v) => ({ curve: v.curve }),
  },
  'A02-F05': {
    expected: 'Highlight one series and the rest fade.',
    props: { indicators, data: three },
    setup: ({ element, button }) => {
      button('Highlight Model C', () => (element.highlightKeys = ['Model C']));
      button('Clear', () => (element.highlightKeys = []));
    },
  },
  'A02-F06': {
    expected: 'The dashed average and the band from lowest to highest.',
    props: {
      indicators,
      data: three,
      average: true,
      range: true,
      fillOpacity: 0,
    },
  },
  'A02-F07': {
    expected: 'Series stack on each axis, so the outer polygon is the total.',
    props: { indicators, stacked: true, fillOpacity: 0.35 },
  },
  'A02-F08': {
    expected: 'Show or hide a series, or a whole group of them.',
    props: {
      indicators,
      data: [
        team('EU car', data[0]!.values),
        team('EU van', data[1]!.values),
        team('US car', three[2]!.values),
      ],
    },
    setup: ({ element, button }) => {
      button('Only EU', () => (element.hiddenKeys = ['US car']));
      button('Only US', () => (element.hiddenKeys = ['EU car', 'EU van']));
      button('All', () => (element.hiddenKeys = []));
    },
  },
  'A02-F09': {
    expected:
      'Series can be ordered by total or name; the legend and list follow.',
    props: { indicators, data: three },
    controls: [choice('by', 'Order by', 'total', ['total', 'name'])],
    setup({ element, values, panel }) {
      const total = (s: { values: unknown[] }) =>
        (s.values as number[]).reduce((a, b) => a + b, 0);
      element.data = [...three].sort((a, b) =>
        values['by'] === 'total'
          ? total(b) - total(a)
          : a.name.localeCompare(b.name),
      );
      void watch(element, panel('Ranking'), () =>
        element
          .getScores()
          .map(
            (s: { name: string; total: number }, i: number) =>
              `${i + 1}. ${s.name} ${s.total}`,
          )
          .join('\n'),
      );
    },
  },
  'A02-F10': {
    expected: 'Total, average and enclosed area per series.',
    props: { indicators, data: three },
    setup: show('getScores()', (e) => e.getScores()),
  },
  'A02-F11': {
    expected: 'Zones shade the rings between two values.',
    props: {
      indicators,
      max: 100,
      zones: [
        { from: 0, to: 40, color: 'var(--war-color-danger)', label: 'Weak' },
        {
          from: 70,
          to: 100,
          color: 'var(--war-color-success)',
          label: 'Strong',
        },
      ],
    },
  },
  'A02-F12': {
    expected:
      'The earlier version stays as a dashed ghost; the slider walks the history.',
    props: { indicators, data: [next[0]], compareData: [data[0]] },
  },
  'A03-F01': {
    expected: 'The number of rings is configurable.',
    props: { indicators },
    controls: [choice('rings', 'Rings', '5', ['2', '4', '5', '10'])],
    from: (v) => ({ rings: Number(v.rings), max: 100 }),
  },
  'A03-F02': {
    expected: 'Spokes can be shown or removed.',
    props: { indicators },
    controls: [check('spokes', 'Spokes', true)],
    from: (v) => ({ noSpokes: !v.spokes }),
  },
  'A03-F03': {
    expected: 'Ring labels carry the unit and locale format.',
    props: { indicators, unit: 'pts' },
    controls: [choice('locale', 'Locale', 'en', ['en', 'de'])],
    from: (v) => ({
      locale: v.locale,
      max: 1000,
      data: [team('Total', [800, 650, 700, 550, 900, 600])],
    }),
  },
  'A03-F04': {
    expected: 'Polygon, circular or both grids, with optional bands.',
    props: { indicators },
    controls: [
      choice('grid', 'Grid', 'both', ['polygon', 'circle', 'both']),
      check('bands', 'Bands', true),
    ],
    from: (v) => ({ grid: v.grid, bands: v.bands }),
  },
  'A03-F05': {
    expected: 'The centre can start above zero or below it.',
    props: { indicators },
    controls: [choice('min', 'Centre value', '40', ['-50', '0', '40'])],
    from: (v) => ({ min: Number(v.min), max: 100 }),
  },
  'A03-F06': {
    expected: 'Round ring values are chosen from the data.',
    props: { indicators },
    from: () => ({ data: [team('Model A', [83, 41, 67, 29, 91, 55])] }),
    setup: ({ element, button }) =>
      void button(
        'Larger values',
        () =>
          (element.data = [team('Model A', [830, 4100, 670, 2900, 910, 550])]),
      ),
  },
  'A03-F07': {
    expected: 'Two charts locked to the same limits stay comparable.',
    props: { indicators, data: [data[0]], min: 0, max: 100, height: 240 },
    setup({ element, add }) {
      element.style.inlineSize = '17rem';
      add({
        indicators,
        data: [team('Prototype', [30, 25, 40, 20, 35, 30])],
        min: 0,
        max: 100,
        height: 240,
      }).style.inlineSize = '17rem';
    },
  },
  'A03-F08': {
    expected: 'Axis names sit outside the rings, anchored to their side.',
    props: named(
      ['Acceleration', 'Efficiency', 'Cargo space', 'Warranty', 'Resale value'],
      [7, 5, 8, 6, 4],
    ),
  },
  'A03-F09': {
    expected: 'An icon marks the end of each axis next to its name.',
    props: { indicators: indicators.map((a) => ({ ...a, icon: dot })) },
  },
  'A03-F10': {
    expected:
      'All values or only each series extremes are written at the vertices.',
    props: { indicators, data: [data[0]] },
    controls: [choice('labels', 'Value labels', 'all', ['all', 'extremes'])],
    from: (v) => ({ valueLabels: v.labels }),
  },
  'A03-F11': {
    expected: 'Dashed reference shapes for the minimum and the target.',
    props: {
      indicators,
      data: [data[0]],
      references: [
        team('Minimum', [40, 40, 40, 40, 60, 30], {
          color: 'var(--war-color-danger)',
        }),
        team('Target', [75, 75, 70, 70, 95, 70], {
          color: 'var(--war-color-success)',
        }),
      ],
    },
  },
  'A03-F12': {
    expected: 'Add and remove axes while the chart is shown.',
    setup({ element, button }) {
      let count = 4;
      const set = () => {
        element.indicators = [...axes, 'Noise', 'Weight']
          .slice(0, count)
          .map((name) => ({ name }));
        element.data = [team('Model A', [80, 65, 70, 55, 90, 60, 45, 75])];
      };
      set();
      button('Add axis', () => {
        count = Math.min(8, count + 1);
        set();
      });
      button('Remove axis', () => {
        count = Math.max(3, count - 1);
        set();
      });
    },
  },
  'A04-F01': {
    expected: 'The legend goes to any side.',
    props: { indicators, data: three },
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
  'A04-F02': {
    expected: 'Hover an entry to highlight; press it to hide the series.',
    props: { indicators, data: three },
  },
  'A04-F03': {
    expected: 'The tooltip lists every series on the hovered axis.',
    props: { indicators, data: three },
    setup: ({ element, button }) =>
      void button('Show Safety', () =>
        element.showTooltip('Model A/Safety', true),
      ),
  },
  'A04-F04': {
    expected: 'Title, subtitle and note frame the chart and name it.',
    props: {
      indicators,
      heading: 'Model comparison',
      subheading: 'Internal tests',
      caption: 'Scores out of 100.',
    },
  },
  'A04-F05': {
    expected: 'Units, currency and compact notation apply everywhere.',
    props: {
      ...named(
        ['North', 'South', 'East', 'West'],
        [4200000, 2700000, 1900000, 1200000],
      ),
      valueLabels: 'all',
      table: 'visible',
    },
    controls: [choice('format', 'Format', 'currency', ['currency', 'unit'])],
    from: (v) =>
      v.format === 'currency'
        ? {
            valueFormat: {
              style: 'currency',
              currency: 'USD',
              notation: 'compact',
            },
            unit: '',
          }
        : { valueFormat: { notation: 'compact' }, unit: 'kWh' },
  },
  'A04-F06': {
    expected: 'Notes sit on an axis and move with it.',
    props: {
      indicators,
      annotations: [
        { axis: 'Safety', text: '5 stars' },
        { axis: 'Price', text: 'Raised in May' },
      ],
    },
  },
  'A04-F07': {
    expected: 'A sentence names the highest and lowest axis of each series.',
    props: { indicators },
    setup: show('Summary', (e) =>
      e
        .getScores()
        .map((s: { name: string }) => {
          const own = e
            .getItems()
            .filter((i: { series: string }) => i.series === s.name)
            .sort(
              (a: { value: number }, b: { value: number }) => b.value - a.value,
            );
          return `${s.name} is strongest in ${own[0].label} and weakest in ${own.at(-1).label}.`;
        })
        .join('\n'),
    ),
  },
  'A04-F08': {
    expected: 'The strongest and weakest values of each series are labelled.',
    props: { indicators, data: [data[0]], valueLabels: 'extremes' },
    setup: ({ element, button }) => update(element, button),
  },
  'A04-F09': {
    expected:
      'A function builds the tooltip text from the vertex and its data.',
    props: {
      indicators,
      tooltipFormat: (m: { label: string; series: string; value: number }) =>
        `${m.series} scored ${m.value}/100 for ${m.label.toLowerCase()}`,
    },
    setup: ({ element, button }) =>
      void button('Show one', () => element.showTooltip('Model A/Speed', true)),
  },
  'A04-F10': {
    expected:
      'Many long axis names stay readable: crowded labels move, low-priority ones become dots, and every hidden name is in its tooltip.',
    controls: [
      choice('count', 'Axes', '16', ['8', '12', '16', '24']),
      check('avoid', 'Avoid overlap', true),
    ],
    from: (v) => {
      const names = Array.from(
        { length: Number(v.count) },
        (_, i) => `Capability number ${i + 1}`,
      );
      return {
        indicators: names.map((name) => ({ name })),
        data: [
          team(
            'Score',
            names.map((_, i) => 40 + ((i * 17) % 55)),
          ),
        ],
        avoidOverlap: v.avoid,
        axisPriority: { 'Capability number 1': 10, 'Capability number 5': 5 },
        height: 360,
      };
    },
    setup: ({ element, panel }) =>
      void watch(element, panel('Hidden labels'), () =>
        [
          ...element.shadowRoot!.querySelectorAll(
            '[part~="axis-label-hidden"]',
          ),
        ].map((n) => n.getAttribute('data-axis')),
      ),
  },
  'A04-F11': {
    expected: 'The legend shows each series rank by total score.',
    props: { indicators, data: three },
    setup({ element }) {
      const ranked = [...three]
        .sort(
          (a, b) =>
            (b.values as number[]).reduce((x, y) => x + y, 0) -
            (a.values as number[]).reduce((x, y) => x + y, 0),
        )
        .map((s) => s.name);
      element.legendFormat = (name: string) =>
        `#${ranked.indexOf(name) + 1} ${name}`;
    },
  },
  'A04-F12': {
    expected: 'Axis names, series names and units change with the language.',
    controls: [choice('lang', 'Language', 'es', ['es', 'en'])],
    from: (v) => ({
      locale: v.lang,
      table: 'visible',
      ...(v.lang === 'es'
        ? named(
            ['Velocidad', 'Potencia', 'Seguridad'],
            [80, 65, 90],
            'Modelo A',
          )
        : named(['Speed', 'Power', 'Safety'], [80, 65, 90], 'Model A')),
    }),
  },
  'A05-F01': {
    expected: 'Hover or focus a vertex and the others fade.',
    props: { indicators, data: three },
    setup: ({ element, button }) =>
      void button('Focus a vertex', () => element.focusItem('Model B/Power')),
  },
  'A05-F02': {
    expected:
      'Select a vertex, or press an axis name to select the whole axis.',
    props: { indicators, ...select },
    setup(context) {
      context.button('Select Safety axis', () =>
        context.element.selectAxis('Safety'),
      );
      void show('Selected', (e) => e.selected.join(', '))!(context);
    },
  },
  'A05-F03': {
    expected: 'Left and right move between axes, up and down between series.',
    props: { indicators, ...select },
    setup: ({ element, button }) =>
      void button('Focus the first vertex', () =>
        element.focusItem(firstKey(element)),
      ),
  },
  'A05-F04': {
    expected: 'Drag a vertex along its axis, or press + and -; Undo restores.',
    props: {
      indicators,
      data: [data[0]],
      editable: true,
      max: 100,
      step: 5,
      valueLabels: 'all',
    },
    setup: ({ element, button, log }) => {
      element.addEventListener('war-value-input', (e) =>
        log(JSON.stringify((e as CustomEvent).detail)),
      );
      button('Set Speed to 30', () => element.setValue('Model A', 'Speed', 30));
      button('Undo', () => element.undo());
    },
  },
  'A05-F05': {
    expected: 'Vertices fade in, then move smoothly on update.',
    props: { indicators, duration: 900, stagger: 60 },
    setup: ({ element, button }) => update(element, button),
  },
  'A05-F06': {
    expected:
      'Zoom in on a dense chart, pan with Shift+arrows or the buttons, and reset; the overview shows what is visible.',
    props: {
      ...named(
        Array.from({ length: 14 }, (_, i) => `Axis ${i + 1}`),
        Array.from({ length: 14 }, (_, i) => 30 + ((i * 23) % 65)),
      ),
      zoomControls: true,
      height: 340,
    },
    controls: [choice('zoom', 'Zoom', '2', ['1', '2', '3', '4'])],
    from: (v) => ({ zoom: Number(v.zoom) }),
    setup: ({ element, button, panel }) => {
      button('Pan left', () => element.panBy(60, 0));
      button('Pan right', () => element.panBy(-60, 0));
      button('Reset', () => element.resetView());
      void watch(
        element,
        panel('View'),
        () => ({ zoom: element.zoom, pan: element.pan }),
        ['war-zoom-change'],
      );
    },
  },
  'A05-F07': {
    expected: 'Selecting here highlights the same series in the second chart.',
    props: { indicators, ...select, table: 'visible' },
    setup({ element, add }) {
      element.style.inlineSize = '18rem';
      const other = add({ indicators, data: next });
      other.style.inlineSize = '18rem';
      element.addEventListener(
        'war-selection-change',
        () =>
          (other.highlightKeys = [
            ...new Set(element.selected.map((k: string) => k.split('/')[0])),
          ]),
      );
    },
  },
  'A05-F08': {
    expected: 'A table of axes by series, exportable as CSV.',
    props: { indicators, table: 'visible' },
    setup: ({ element, button, panel }) => {
      const out = panel('CSV');
      button(
        'Preview CSV',
        async () => (out.textContent = await element.toCSV()),
      );
      button('Download CSV', () => element.download('csv'));
    },
  },
  'A05-F09': {
    expected: 'Downloads an SVG or PNG made in the browser.',
    props: { indicators, heading: 'Models' },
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
  'A05-F10': {
    expected: 'In a narrow box the chart shrinks and the legend moves below.',
    props: { indicators, legend: 'end' },
    setup({ element, button }) {
      const fit = (width: number) => {
        element.style.maxInlineSize = `${width}px`;
        element.legend = width < 420 ? 'bottom' : 'end';
        element.rings = width < 420 ? 2 : 5;
      };
      button('Compact', () => fit(300));
      button('Wide', () => fit(700));
    },
  },
  'A05-F11': {
    expected: 'Events are logged and methods drive the chart.',
    props: { indicators, ...select },
    setup({ element, button, log }) {
      element.addEventListener('war-item-hover', (e) =>
        log(`hover ${(e as CustomEvent).detail.key}`),
      );
      button('select()', () => element.select(firstKey(element)));
      button('toggleItem()', () => element.toggleItem('Model B'));
      button('getScores()', () => log(JSON.stringify(element.getScores())));
    },
  },
  'A05-F12': {
    expected:
      'The host counts interactions from events and reads items for tests; nothing is sent.',
    props: { indicators, ...select },
    setup({ element, panel, button }) {
      let count = 0;
      const out = panel('Host');
      element.addEventListener(
        'war-selection-change',
        () =>
          (out.textContent = `${++count} selections, first item ${JSON.stringify(element.getItems()[0].key)}`),
      );
      button('Select', () => element.select(firstKey(element)));
    },
  },
  'A06-F01': {
    expected: 'Bars grow from the centre on each axis.',
    props: { indicators, variant: 'bars', grid: 'circle' },
  },
  'A06-F02': {
    expected: 'Axes of one category share a coloured arc outside.',
    props: {
      indicators: axes.map((name, i) => ({
        name,
        group: i < 3 ? 'Performance' : 'Ownership',
      })),
    },
  },
  'A06-F03': {
    expected: 'One small radar per model on a shared scale.',
    props: {
      indicators,
      data: [three[0]],
      max: 100,
      height: 200,
      heading: 'Model A',
      legend: 'none',
    },
    setup({ element, add, target }) {
      target.style.display = 'grid';
      target.style.gridTemplateColumns = 'repeat(auto-fit, minmax(14rem, 1fr))';
      void element;
      for (const s of three.slice(1))
        add({
          indicators,
          data: [s],
          max: 100,
          height: 200,
          heading: s.name,
          legend: 'none',
        });
    },
  },
  'A06-F04': {
    expected: 'The skills preset gives a 0 to 5 scale for self and manager.',
    props: {
      preset: 'skills',
      ...named(['Code', 'Design', 'Testing', 'Writing', 'Mentoring'], []),
      data: [team('Self', [4, 3, 4, 2, 3]), team('Manager', [4, 2, 3, 3, 4])],
    },
  },
  'A06-F05': {
    expected: 'Weights change the total score of each product.',
    props: { indicators },
    controls: [choice('weight', 'Weight of Price', '3', ['1', '3', '6'])],
    setup({ element, values, panel }) {
      void watch(element, panel('Weighted score'), () =>
        data
          .map(
            (s) =>
              `${s.name}: ${((s.values as number[]).reduce((sum, v, i) => sum + v * (i === 5 ? Number(values['weight']) : 1), 0) / (5 + Number(values['weight']))).toFixed(1)}`,
          )
          .join('\n'),
      );
    },
  },
  'A06-F06': {
    expected: 'A player against the dashed league average.',
    props: {
      ...named(['Passing', 'Shooting', 'Defence', 'Pace', 'Stamina'], []),
      data: [team('Player', [82, 74, 51, 90, 66])],
      references: [team('League average', [65, 60, 62, 70, 68])],
      preset: 'percent',
    },
  },
  'A06-F07': {
    expected: 'The wheel preset draws scored sectors for life areas.',
    props: {
      preset: 'wheel',
      ...named(
        [
          'Sleep',
          'Work',
          'Friends',
          'Health',
          'Money',
          'Learning',
          'Family',
          'Rest',
        ],
        [6, 8, 5, 7, 6, 9, 8, 4],
      ),
      legend: 'none',
    },
  },
  'A06-F08': {
    expected:
      'Named maturity levels per domain, with the target level as a reference.',
    props: {
      indicators: ['Access', 'Backups', 'Patching', 'Training', 'Response'].map(
        (name) => ({
          name,
          levels: ['Initial', 'Managed', 'Defined', 'Measured', 'Optimised'],
        }),
      ),
      data: [team('Today', [1, 2, 1, 0, 2])],
      references: [team('Next year', [3, 3, 3, 2, 3])],
      rings: 4,
    },
  },
  'A06-F09': {
    expected: 'Twelve months around the circle; December meets January.',
    props: {
      ...named(
        [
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
        ],
        [2, 3, 6, 10, 15, 20, 23, 22, 18, 12, 6, 3],
        'Temperature',
      ),
      curve: 'smooth',
      unit: '°C',
    },
  },
  'A06-F10': {
    expected: 'Axis groups label four sectors.',
    props: {
      indicators: [
        'Brand',
        'Team',
        'Debt',
        'Reach',
        'Asia',
        'Partners',
        'Rivals',
        'Rules',
      ].map((name, i) => ({
        name,
        group: ['Strengths', 'Weaknesses', 'Opportunities', 'Threats'][
          Math.floor(i / 2)
        ],
      })),
      data: [team('Weight', [8, 7, 5, 4, 7, 6, 8, 3])],
      table: 'toggle',
    },
    setup: show(
      'Groups',
      (e) =>
        e.indicators
          .map((a: { group: string; name: string }) => `${a.group}: ${a.name}`)
          .join('\n'),
      [],
    ),
  },
  'A06-F11': {
    expected:
      'The average per question with a band from the lowest to the highest answer.',
    props: {
      ...named(['Clear goals', 'Support', 'Pace', 'Tools'], []),
      data: [
        team('Ana', [4, 5, 2, 3]),
        team('Ben', [5, 3, 3, 4]),
        team('Caro', [3, 4, 1, 5]),
      ],
      average: true,
      range: true,
      fillOpacity: 0,
      max: 5,
      rings: 5,
    },
  },
  'A06-F12': {
    expected: 'A registered preset gives name, scale and grid defaults.',
    from: () => ({ preset: 'audit' }),
    props: named(['People', 'Process', 'Tools', 'Data'], [3, 2, 3, 1]),
    setup({ element, button }) {
      const register = (
        element.constructor as unknown as {
          registerPreset: (n: string, o: object) => void;
        }
      ).registerPreset;
      register('audit', { min: 0, max: 3, rings: 3, grid: 'circle' });
      element.requestUpdate();
      button('Redefine the preset', () => {
        register('audit', { min: 0, max: 6, rings: 6, grid: 'both' });
        element.requestUpdate();
      });
    },
    code: "customElements.get('war-radar-chart').registerPreset('audit', { min: 0, max: 3, rings: 3 });",
  },
  'A07-F09': {
    expected:
      'High contrast with patterned bars keeps series apart without colour.',
    props: { variant: 'bars' },
    controls: [
      check('contrast', 'High contrast', true),
      check('patterns', 'Patterns', true),
    ],
    from: (v) => ({
      theme: v.contrast ? 'high-contrast' : 'light',
      patterns: v.patterns,
    }),
  },
  'A09-F10': {
    expected: 'Axes are ordered by the collation of the locale.',
    controls: [choice('locale', 'Locale', 'de', ['de', 'sv'])],
    from: (v) => {
      const words = ['Zebra', 'Äpfel', 'Öl', 'Apfel'].sort(
        new Intl.Collator(String(v.locale)).compare,
      );
      return {
        locale: v.locale,
        table: 'visible',
        ...named(words, [4, 6, 8, 5]),
      };
    },
  },
  'A10-F09': {
    expected: 'A short adapter turns API rows into series.',
    from: () => ({
      data: [
        { car: 'Model A', speed: 80, power: 65, safety: 90 },
        { car: 'Model B', speed: 60, power: 85, safety: 70 },
      ].map(({ car, ...values }) => ({ name: car, values })),
      table: 'visible',
    }),
  },
};

export const radarExamples = chartExamples(
  {
    prefix: 'RADA',
    tag: 'war-radar-chart',
    name: 'WarRadarChart',
    load: () =>
      import('@warlockcode/warui/components/radar-chart/war-radar-chart'),
    titles,
    base: {
      indicators: undefined,
      data: data.map((s) => ({
        name: s.name,
        values: Object.fromEntries(axes.map((a, i) => [a, s.values[i]])),
      })),
    },
    next: {
      data: next.map((s) => ({
        name: s.name,
        values: Object.fromEntries(axes.map((a, i) => [a, s.values[i]])),
      })),
    },
    labelled: (words) => ({
      data: words.map((label, i) => ({ label, value: 4 + ((i * 3) % 7) })),
    }),
    large: (count) => ({
      data: Array.from({ length: count / 10 }, (_, s) => ({
        name: `S${s}`,
        values: Object.fromEntries(
          Array.from({ length: 10 }, (_, i) => [
            `A${i}`,
            (s * 7 + i * 13) % 100,
          ]),
        ),
      })),
    }),
  },
  demos,
);
