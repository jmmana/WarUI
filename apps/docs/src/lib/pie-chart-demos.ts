import {
  chartExamples,
  check,
  choice,
  firstKey,
  markKeys,
  q,
  watch,
  type ChartDemo,
  type ChartElement,
} from './chart-demo.js';
import { titles } from './pie-chart-titles.js';

const rows = (values: number[], labels = ['North', 'South', 'East', 'West']) =>
  values.map((value, i) => ({ label: labels[i]!, value }));
const data = rows([42, 27, 19, 12]);
const next = rows([20, 35, 15, 30]);
const long = rows(
  [38, 24, 18, 9, 5, 3, 2, 1],
  [
    'Direct',
    'Search',
    'Social',
    'Email',
    'Ads',
    'Press',
    'Events',
    'Other web',
  ],
);
const tree = [
  {
    label: 'Hardware',
    children: [
      { label: 'Laptops', value: 30 },
      { label: 'Phones', value: 22 },
    ],
  },
  {
    label: 'Services',
    children: [
      {
        label: 'Cloud',
        children: [
          { label: 'Storage', value: 12 },
          { label: 'Compute', value: 16 },
        ],
      },
      { label: 'Support', value: 8 },
    ],
  },
];
const years = [
  { name: '2025', data: rows([30, 30, 25, 15]) },
  { name: '2026', data },
];

const select = { selectionMode: 'multiple' };
const update = (
  element: ChartElement,
  button: (label: string, run: () => unknown) => unknown,
) => {
  let flip = false;
  button('Update values', () => {
    flip = !flip;
    element.data = flip ? next : data;
  });
};

const demos: Record<string, ChartDemo> = {
  'A01-F01': {
    expected: 'Records, pairs and plain numbers all give the same slices.',
    controls: [
      choice('shape', 'Data shape', 'records', [
        'records',
        'pairs',
        'numbers',
        'mapped fields',
        'empty',
      ]),
    ],
    from: (v) => ({
      data:
        v.shape === 'pairs'
          ? data.map((d) => [d.label, d.value])
          : v.shape === 'numbers'
            ? data.map((d) => d.value)
            : v.shape === 'mapped fields'
              ? data.map((d) => ({ region: d.label, sales: d.value }))
              : v.shape === 'empty'
                ? []
                : data,
      labelField: v.shape === 'mapped fields' ? 'region' : 'label',
      valueField: v.shape === 'mapped fields' ? 'sales' : 'value',
    }),
  },
  'A01-F02': {
    expected:
      'Shown shares add to exactly 100%; a fixed total leaves the remainder empty.',
    props: {
      data: rows([1, 1, 1], ['A', 'B', 'C']),
      labels: 'inside',
      table: 'visible',
    },
    controls: [
      choice('precision', 'Decimals', '0', ['0', '1', '2']),
      check('fixed', 'Fixed total of 4', false),
    ],
    from: (v) => ({
      percentPrecision: Number(v.precision),
      total: v.fixed ? 4 : undefined,
    }),
  },
  'A01-F03': {
    expected:
      'Zero and missing values hide or stay listed; a negative one is an error, skipped or made absolute.',
    props: {
      data: [
        ['Sales', 30],
        ['Returns', -10],
        ['Gifts', 0],
        ['Pending', null],
        ['Fees', 20],
      ],
      table: 'visible',
    },
    controls: [
      choice('negative', 'Negative', 'skip', ['skip', 'absolute', 'error']),
      choice('zero', 'Zero and missing', 'show', ['show', 'hide']),
    ],
    from: (v) => ({ negativePolicy: v.negative, zeroPolicy: v.zero }),
    setup({ element, panel }) {
      watch(element, panel('Warnings'), () => element.getWarnings().join('\n'));
    },
  },
  'A01-F04': {
    expected: 'Slices under the threshold join Other; activate it to see them.',
    props: { data: long, labels: 'outside' },
    controls: [choice('below', 'Group below %', '6', ['0', '4', '6', '10'])],
    from: (v) => ({ groupBelow: Number(v.below) }),
  },
  'A01-F05': {
    expected:
      'Slices reorder by value or label; each category keeps its own colour.',
    props: {
      colors: {
        North: 'var(--war-color-primary)',
        South: 'var(--war-color-success)',
        East: 'var(--war-color-warning)',
        West: 'var(--war-color-danger)',
      },
      table: 'visible',
    },
    controls: [
      choice('sort', 'Order', 'asc', ['none', 'asc', 'desc', 'label']),
    ],
    from: (v) => ({ sort: v.sort }),
  },
  'A01-F06': {
    expected:
      'Parent slices total their children; activate a parent to open it.',
    props: {
      data: tree,
      type: 'donut',
      labels: 'inside',
      labelContent: 'label',
    },
  },
  'A01-F07': {
    expected: 'Each series is a ring; categories share colours and one legend.',
    props: { series: years, type: 'donut', innerRadius: 0.3 },
  },
  'A01-F08': {
    expected: 'A category keeps its colour when values and order change.',
    props: {
      sort: 'desc',
      colors: {
        North: 'var(--war-color-info)',
        West: 'var(--war-color-danger)',
      },
    },
    setup: ({ element, button }) => update(element, button),
  },
  'A01-F09': {
    expected:
      'Duplicates, missing values and negatives are reported without breaking the chart.',
    props: {
      negativePolicy: 'skip',
      data: [
        ['A', 4],
        ['A', 6],
        ['B', 'n/a'],
        ['C', -2],
        ['D', 5],
      ],
    },
    setup({ element, panel }) {
      watch(element, panel('getWarnings()'), () =>
        element.getWarnings().join('\n'),
      );
    },
  },
  'A01-F10': {
    expected:
      'Slices move to the new values and the selection and hidden slices stay.',
    props: { ...select, selected: ['South'], duration: 600 },
    setup({ element, button }) {
      update(element, button);
      let timer: ReturnType<typeof setInterval> | undefined;
      button('Stream 5 updates', () => {
        clearInterval(timer);
        let i = 0;
        timer = setInterval(() => {
          element.data = rows([40 - i * 4, 25 + i * 3, 20, 15]);
          if (++i === 5 || !element.isConnected) clearInterval(timer);
        }, 700);
      });
    },
  },
  'A01-F11': {
    expected:
      'The hole shows the total, or the hovered slice; a slot takes your own content.',
    props: { type: 'donut', centerValue: 'active' },
    controls: [
      choice('center', 'Centre', 'active', ['active', 'total', '98%']),
    ],
    from: (v) => ({
      centerValue: v.center,
      centerLabel: v.center === '98%' ? 'Uptime' : '',
    }),
  },
  'A01-F12': {
    expected: 'One format drives labels, tooltip, centre and table.',
    props: {
      type: 'donut',
      centerValue: 'total',
      labels: 'outside',
      labelContent: 'value',
      data: rows([4200000, 2700000, 1900000, 1200000]),
      table: 'visible',
    },
    controls: [
      choice('format', 'Format', 'compact currency', [
        'compact currency',
        'unit',
        'plain',
      ]),
    ],
    from: (v) => ({
      valueFormat:
        v.format === 'compact currency'
          ? { style: 'currency', currency: 'USD', notation: 'compact' }
          : undefined,
      unit: v.format === 'unit' ? 'kWh' : '',
    }),
  },
  'A02-F01': {
    expected: 'The inner radius turns a pie into a donut.',
    controls: [
      choice('inner', 'Inner radius', '0.6', ['0', '0.4', '0.6', '0.85']),
    ],
    from: (v) => ({ innerRadius: Number(v.inner) }),
  },
  'A02-F02': {
    expected:
      'A half or three-quarter circle fills its box, with the total in the middle.',
    props: { type: 'semi', centerValue: 'total' },
    controls: [choice('shape', 'Sweep', '180', ['180', '270'])],
    from: (v) => ({ sweep: Number(v.shape), startAngle: -Number(v.shape) / 2 }),
  },
  'A02-F03': {
    expected:
      'Gaps separate the slices and corners round without changing shares.',
    props: { type: 'donut' },
    controls: [
      choice('pad', 'Gap (degrees)', '3', ['0', '3', '6']),
      choice('corner', 'Corner', '8', ['0', '4', '8']),
    ],
    from: (v) => ({ padAngle: Number(v.pad), cornerRadius: Number(v.corner) }),
  },
  'A02-F04': {
    expected:
      'Equal angles; the area of each petal is proportional to its value.',
    props: {
      type: 'rose',
      data: long,
      labels: 'outside',
      labelContent: 'label',
    },
  },
  'A02-F05': {
    expected: 'Three levels as concentric rings, each branch in its colour.',
    props: { type: 'sunburst', data: tree, height: 320 },
  },
  'A02-F06': {
    expected: 'Chosen or selected slices move outward.',
    props: { exploded: ['South'], selectionMode: 'multiple' },
    controls: [choice('offset', 'Distance', '16', ['0', '8', '16', '24'])],
    from: (v) => ({ explodeOffset: Number(v.offset) }),
  },
  'A02-F07': {
    expected:
      'The circle stays round and centred in narrow, wide or fixed boxes.',
    controls: [
      choice('box', 'Container', '100%', ['100%', '14rem']),
      choice('height', 'Height', '260', ['180', '260', '340']),
    ],
    from: (v) => ({ height: Number(v.height) }),
    setup({ element, values }) {
      element.style.maxInlineSize = String(values['box']);
    },
  },
  'A02-F08': {
    expected: 'The first slice starts at the chosen angle and runs either way.',
    props: { labels: 'inside', labelContent: 'label' },
    controls: [
      choice('start', 'Start angle', '90', ['0', '90', '180', '270']),
      check('ccw', 'Counter-clockwise', false),
    ],
    from: (v) => ({ startAngle: Number(v.start), counterClockwise: v.ccw }),
  },
  'A02-F09': {
    expected: 'One small pie per region with the same categories and colours.',
    props: {
      data: rows([5, 3, 2], ['Web', 'Store', 'Phone']),
      heading: 'North',
      height: 160,
    },
    setup({ element, add, target }) {
      target.style.display = 'grid';
      target.style.gridTemplateColumns = 'repeat(auto-fit, minmax(11rem, 1fr))';
      [
        [2, 6, 2],
        [4, 4, 4],
        [1, 2, 7],
      ].forEach((values, i) =>
        add({
          data: rows(values, ['Web', 'Store', 'Phone']),
          heading: ['South', 'East', 'West'][i],
          height: 160,
        }),
      );
      element.legendValues = true;
    },
  },
  'A02-F10': {
    expected:
      'Two half pies back to back compare two groups with shared colours.',
    props: {
      startAngle: 180,
      sweep: 180,
      heading: '2025',
      data: years[0]!.data,
      labels: 'outside',
    },
    setup({ element, add }) {
      element.style.inlineSize = '16rem';
      add({
        startAngle: 0,
        sweep: 180,
        heading: '2026',
        data,
        labels: 'outside',
      }).style.inlineSize = '16rem';
    },
  },
  'A02-F11': {
    expected: 'Each value fills its own ring toward the goal of 100.',
    props: {
      type: 'rings',
      data: rows([82, 64, 45], ['Move', 'Exercise', 'Stand']),
      total: 100,
      cornerRadius: 8,
      unit: '%',
      legendValues: true,
    },
    setup({ element, button }) {
      button('Progress', () => {
        element.data = rows([96, 80, 70], ['Move', 'Exercise', 'Stand']);
      });
    },
  },
  'A02-F12': {
    expected:
      'Images sit on the slices, or a function draws each slice itself.',
    controls: [
      choice('custom', 'Custom', 'images', ['images', 'wedges', 'none']),
    ],
    from: (v) => {
      const dot = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="10" fill="white"/></svg>')}`;
      return {
        images:
          v.custom === 'images'
            ? { North: dot, South: dot, East: dot }
            : undefined,
        sliceShape:
          v.custom === 'wedges'
            ? (s: {
                cx: number;
                cy: number;
                outer: number;
                from: number;
                to: number;
              }) => {
                const at = (a: number) =>
                  `${s.cx + s.outer * Math.sin((a * Math.PI) / 180)} ${s.cy - s.outer * Math.cos((a * Math.PI) / 180)}`;
                return `M${s.cx} ${s.cy}L${at(s.from)}L${at((s.from + s.to) / 2)}L${at(s.to)}Z`;
              }
            : undefined,
      };
    },
  },
  'A03-F01': {
    expected: 'Labels sit inside the slices or outside with leader lines.',
    controls: [
      choice('labels', 'Position', 'outside', ['outside', 'inside', 'none']),
      choice('content', 'Text', 'label-percent', [
        'label-percent',
        'percent',
        'value',
        'label',
      ]),
    ],
    from: (v) => ({ labels: v.labels, labelContent: v.content }),
  },
  'A03-F02': {
    expected:
      'Neighbouring small slices get their labels pushed apart so none overlap.',
    props: {
      data: rows(
        [60, 6, 6, 6, 6, 6, 5, 5],
        long.map((d) => d.label),
      ),
      labels: 'outside',
      labelContent: 'label',
      height: 300,
    },
  },
  'A03-F03': {
    expected: 'An elbow leader line joins each outside label to its slice.',
    props: { labels: 'outside', labelContent: 'label-value', type: 'donut' },
  },
  'A03-F04': {
    expected: 'The legend moves to any side and can show values.',
    props: { legendValues: true },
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
  'A03-F05': {
    expected:
      'Hover a legend entry to highlight; press it to hide the slice and recompute shares.',
    props: { labels: 'inside' },
    setup({ element, button }) {
      button('Hide North', () => element.toggleItem('North'));
      button('Solo South', () => {
        element.hiddenKeys = ['North', 'East', 'West'];
      });
      button('Show all', () => {
        element.hiddenKeys = [];
      });
    },
  },
  'A03-F06': {
    expected:
      'The tooltip shows name, value, share and the change; a function can replace it.',
    props: { compareData: next },
    controls: [check('own', 'Own template', false)],
    from: (v) => ({
      tooltipFormat: v.own
        ? (m: { label: string; value: number }) =>
            `${m.label}: ${m.value} orders`
        : undefined,
    }),
    setup: ({ element, button }) =>
      void button('Show a tooltip', () => element.showTooltip('North', true)),
  },
  'A03-F07': {
    expected:
      'A function formats each label; the legend takes its own formatter.',
    props: {
      labels: 'outside',
      labelFormat: (m: { label: string; value: number }) =>
        `${m.label.toUpperCase()} (${m.value})`,
      legendFormat: (label: string) => `Region ${label}`,
    },
  },
  'A03-F08': {
    expected: 'Title, subtitle and caption frame the chart and name it.',
    props: {
      heading: 'Sales by region',
      subheading: 'Third quarter',
      caption: 'Source: order system.',
    },
    setup: ({ element, button }) =>
      void button('Next quarter', () => {
        element.subheading = 'Fourth quarter';
        element.data = next;
      }),
  },
  'A03-F09': {
    expected:
      'Slices under the minimum share have no label but stay in the legend.',
    props: { data: long, labels: 'inside' },
    controls: [choice('min', 'Minimum %', '8', ['0', '4', '8', '20'])],
    from: (v) => ({ minLabelPercent: Number(v.min) }),
  },
  'A03-F10': {
    expected:
      'Centre value and label, plus a caption annotating the leading slice.',
    props: {
      type: 'donut',
      centerValue: '42%',
      centerLabel: 'North leads',
      caption: 'North grew after the March launch.',
      exploded: ['North'],
    },
  },
  'A03-F11': {
    expected: 'Labels show the rank and the largest slice is pulled out.',
    props: { labels: 'outside', labelContent: 'rank', highlightMax: true },
    setup: ({ element, button }) => update(element, button),
  },
  'A03-F12': {
    expected: 'Only percentages on the slices, names stay in the legend.',
    props: {
      labels: 'inside',
      labelContent: 'percent',
      percentPrecision: 0,
      height: 180,
    },
  },
  'A04-F01': {
    expected: 'Hover or focus a slice: the others fade and the centre follows.',
    props: { type: 'donut', centerValue: 'active' },
    setup: ({ element, button }) =>
      void button('Highlight South', () => element.showTooltip('South')),
  },
  'A04-F02': {
    expected:
      'Click or press Enter to select; again to clear. The event carries the items.',
    controls: [choice('mode', 'Selection', 'single', ['single', 'multiple'])],
    from: (v) => ({ selectionMode: v.mode }),
  },
  'A04-F03': {
    expected:
      'Activate a slice to open its breakdown; Back or Backspace returns.',
    props: { data: tree, type: 'donut', centerValue: 'total' },
    setup({ element, button }) {
      button('Open Services', () => element.drillDown('Services'));
      button('Up', () => element.drillUp());
    },
  },
  'A04-F04': {
    expected:
      'Selecting in either chart highlights the same region in the other.',
    props: { selectionMode: 'single' },
    setup({ element, add }) {
      element.style.inlineSize = '16rem';
      const other = add({ data: next, type: 'donut', selectionMode: 'single' });
      other.style.inlineSize = '16rem';
      for (const [from, to] of [
        [element, other],
        [other, element],
      ] as const)
        from.addEventListener('war-selection-change', () => {
          to.highlightKeys = [...from.selected];
        });
    },
  },
  'A04-F05': {
    expected:
      'One tab stop; arrows move, Home and End jump, Enter and Space select.',
    props: select,
    setup: ({ element, button }) =>
      void button('Focus the first slice', () => element.focusItem('North')),
  },
  'A04-F06': {
    expected:
      'Tap selects; a drag around the centre rotates instead and does not select.',
    props: { selectionMode: 'single', rotatable: true },
  },
  'A04-F07': {
    expected: 'Right click or Shift+F10 on a slice asks the host for its menu.',
    setup({ element, panel, doc, target }) {
      const menu = doc.createElement('div');
      menu.setAttribute('role', 'group');
      menu.setAttribute('aria-label', 'Slice actions');
      target.append(menu);
      const out = panel('Chosen');
      element.addEventListener('war-item-menu', (event) => {
        event.preventDefault();
        const { key } = (event as CustomEvent).detail;
        menu.replaceChildren(
          ...['Hide', 'Pull out'].map((label) => {
            const button = doc.createElement('button');
            button.type = 'button';
            button.textContent = `${label} ${key}`;
            button.onclick = () => {
              if (label === 'Hide') element.toggleItem(key, false);
              else element.exploded = [key];
              out.textContent = button.textContent!;
              menu.replaceChildren();
            };
            return button;
          }),
        );
      });
    },
  },
  'A04-F08': {
    expected: 'Drag to rotate, or press [ and ] on a focused slice.',
    props: { rotatable: true, labels: 'inside', labelContent: 'label' },
    setup({ element, button }) {
      button('Rotate 45 degrees', () => {
        element.rotation += 45;
      });
    },
  },
  'A04-F09': {
    expected:
      'Shift+click or Shift+arrows selects a run of slices; the combined share is shown.',
    props: select,
    setup({ element, panel, button }) {
      watch(
        element,
        panel('Combined'),
        () => {
          const chosen = element
            .getItems()
            .filter((i: { key: string }) => element.selected.includes(i.key));
          return `${chosen.length} slices, ${chosen.reduce((a: number, i: { percent: number }) => a + i.percent, 0).toFixed(1)}%`;
        },
        ['war-selection-change'],
      );
      button('Select North to East', () => {
        element.clearSelection();
        element.select('North');
        element.select('East', true);
      });
    },
  },
  'A04-F10': {
    expected:
      'A click pins the tooltip so its text can be selected; Escape closes it.',
    props: { pinTooltip: true },
    setup: ({ element, button }) =>
      void button('Pin North', () => element.showTooltip('North', true)),
  },
  'A04-F11': {
    expected:
      'Activate Other to magnify the small slices into a chart of their own.',
    props: { data: long, groupBelow: 10, labels: 'outside' },
    setup: ({ element, button }) =>
      void button('Zoom into Other', () => element.drillDown('Other')),
  },
  'A04-F12': {
    expected: 'Select, hide, focus and rotate from code.',
    props: select,
    setup({ element, button }) {
      button('Select South', () => element.select('South'));
      button('Hide West', () => element.toggleItem('West', false));
      button('Focus East', () => element.focusItem('East'));
      button('Reset', () => element.setState({ hidden: [], selected: [] }));
    },
  },
  'A05-F01': {
    expected: 'Slices fade and grow in, one after the other.',
    props: { duration: 600, stagger: 150 },
    setup: ({ element, button, add, target }) =>
      void button('Replay', () => {
        element.remove();
        element = add({ data, duration: 600, stagger: 150 }, target);
      }),
  },
  'A05-F02': {
    expected: 'Angles move from the old values to the new ones.',
    props: { duration: 800, labels: 'inside' },
    setup: ({ element, button }) => update(element, button),
  },
  'A05-F03': {
    expected:
      'Hover brightens a slice and fades the rest; selection pulls it out with an outline.',
    props: { selectionMode: 'single', selected: ['South'] },
    controls: [choice('dim', 'Fade others to', '0.4', ['0.15', '0.4', '1'])],
    setup({ element, values }) {
      element.style.setProperty(
        '--war-chart-dim-opacity',
        String(values['dim']),
      );
    },
  },
  'A05-F04': {
    expected: 'Slices gain a token-coloured gradient and a drop shadow.',
    controls: [
      check('gradient', 'Gradient', true),
      check('shadow', 'Shadow', true),
    ],
    from: (v) => ({ gradient: v.gradient, sliceShadow: v.shadow }),
  },
  'A05-F05': {
    expected: 'Each slice has its own hatch so colour is not the only cue.',
    controls: [check('patterns', 'Patterns', true)],
    from: (v) => ({ patterns: v.patterns }),
  },
  'A05-F06': {
    expected:
      'A presentation tilt; the labels and table keep the true proportions.',
    props: { labels: 'inside', sliceShadow: true },
    controls: [choice('tilt', 'Tilt', '45', ['0', '25', '45'])],
    from: (v) => ({ tilt: Number(v.tilt) }),
  },
  'A05-F07': {
    expected: 'Loading, empty and error keep the same height.',
    controls: [
      choice('state', 'State', 'loading', [
        'loading',
        'empty',
        'error',
        'ready',
      ]),
    ],
    from: (v) => ({
      loading: v.state === 'loading',
      data: v.state === 'empty' ? [] : data,
      error: v.state === 'error' ? 'Report service unavailable' : '',
    }),
  },
  'A05-F08': {
    expected:
      'Below 420px the labels drop and the legend moves under the chart.',
    props: { labels: 'outside', legend: 'end' },
    setup({ element, button }) {
      const fit = (width: number) => {
        element.style.maxInlineSize = `${width}px`;
        element.labels = width < 420 ? 'none' : 'outside';
        element.legend = width < 420 ? 'bottom' : 'end';
      };
      button('Phone', () => fit(320));
      button('Desktop', () => fit(720));
    },
  },
  'A05-F09': {
    expected: 'The centre total counts to its new value.',
    props: {
      type: 'donut',
      centerValue: 'total',
      duration: 1200,
      data: rows([420, 270, 190, 120]),
      valueFormat: { maximumFractionDigits: 0 },
    },
    setup: ({ element, button }) =>
      void button('New totals', () => {
        element.data = rows([900, 700, 400, 300]);
      }),
  },
  'A05-F10': {
    expected: 'Each step reveals one more slice with its caption.',
    props: {
      total: 100,
      labels: 'inside',
      data: data.slice(0, 1),
      caption: 'North comes first.',
    },
    setup({ element, button }) {
      let step = 1;
      button('Next step', () => {
        step = (step % data.length) + 1;
        element.data = data.slice(0, step);
        element.caption = `${data[step - 1]!.label} adds ${data[step - 1]!.value}%.`;
      });
    },
  },
  'A05-F11': {
    expected: 'Background, border, padding and slice outline come from tokens.',
    controls: [choice('card', 'Look', 'card', ['card', 'transparent'])],
    setup({ element, values }) {
      if (values['card'] !== 'card') return;
      element.style.setProperty(
        '--war-chart-background',
        'var(--war-color-surface)',
      );
      element.style.setProperty(
        '--war-chart-border',
        '1px solid var(--war-color-border)',
      );
      element.style.setProperty('--war-chart-radius', '12px');
      element.style.setProperty('--war-chart-padding', '1rem');
      element.style.setProperty('--war-chart-stroke-width', '3px');
    },
  },
  'A05-F12': {
    expected: 'Downloads an SVG or PNG made in the browser.',
    props: { heading: 'Sales by region', labels: 'inside' },
    setup({ element, button, panel }) {
      const out = panel('Export');
      button('Download SVG', () => element.download('svg'));
      button('Download PNG', () =>
        element.download('png').catch(() => {
          out.textContent = 'PNG needs a browser canvas';
        }),
      );
      button('Show SVG source size', async () => {
        out.textContent = `${(await element.toSVG()).length} characters of SVG`;
      });
    },
  },
  'A06-F01': {
    expected:
      'Raw order rows are grouped by label and summed, counted or averaged.',
    props: {
      data: [
        ['North', 10],
        ['South', 5],
        ['North', 14],
        ['East', 8],
        ['South', 9],
        ['North', 6],
      ],
      table: 'visible',
    },
    controls: [
      choice('aggregate', 'Aggregate', 'sum', ['sum', 'count', 'average']),
    ],
    from: (v) => ({ aggregate: v.aggregate }),
  },
  'A06-F02': {
    expected:
      'Records load from a function with a loading state; an older request is cancelled.',
    setup({ element, button, log }) {
      const load = (records: unknown[]) => (signal: AbortSignal) =>
        new Promise<unknown[]>((resolve) => {
          const timer = setTimeout(() => resolve(records), 400);
          signal.addEventListener('abort', () => {
            clearTimeout(timer);
            log('request aborted');
          });
        });
      element.source = load(data);
      button('Load other data', () => {
        element.source = load(next);
      });
    },
  },
  'A06-F03': {
    expected:
      'The host filters the rows and the caption says which filter is active.',
    props: { aggregate: 'sum' },
    controls: [choice('quarter', 'Quarter', 'Q1', ['Q1', 'Q2', 'all'])],
    from: (v) => ({
      data: [
        ...data.map((d) => ({ ...d, q: 'Q1' })),
        ...next.map((d) => ({ ...d, q: 'Q2' })),
      ].filter((d) => v.quarter === 'all' || d.q === v.quarter),
      caption: `Filter: ${String(v.quarter)}`,
    }),
  },
  'A06-F04': {
    expected:
      'Tooltips, names and table show the change against the previous period.',
    props: { compareData: next, table: 'visible' },
  },
  'A06-F05': {
    expected: 'The table lists the same data and marks the selected row.',
    props: { table: 'visible', ...select },
    setup: ({ element, button }) =>
      void button('Select East', () => element.select('East')),
  },
  'A06-F06': {
    expected:
      'The shown values and shares download as CSV or XLSX, with numbers kept as numbers.',
    setup({ element, button, panel }) {
      const out = panel('CSV');
      button('Preview CSV', async () => {
        out.textContent = await element.toCSV();
      });
      button('Download CSV', () => element.exportCsv({ bom: true }));
      button('Download XLSX', () => element.exportXlsx());
      button('Download JSON', () => element.download('json'));
    },
  },
  'A06-F07': {
    expected: 'Play or drag the slider through the years.',
    props: {
      frames: [
        { label: '2024', data: rows([50, 20, 20, 10]) },
        { label: '2025', data: rows([45, 25, 18, 12]) },
        { label: '2026', data },
      ],
      labels: 'inside',
    },
  },
  'A06-F08': {
    expected:
      'Slices at or above the limit change colour and are listed as alerts.',
    props: {
      thresholds: [
        { from: 0, color: 'var(--war-color-success)' },
        { from: 25, color: 'var(--war-color-danger)', label: 'Over budget' },
      ],
      labels: 'outside',
      labelContent: 'label-value',
    },
    setup({ element, panel }) {
      watch(element, panel('Alerts'), () =>
        element
          .getItems()
          .filter((i: { value: number }) => i.value >= 25)
          .map((i: { label: string }) => `Over budget: ${i.label}`)
          .join('\n'),
      );
    },
  },
  'A06-F09': {
    expected:
      'Hover, click, selection and legend events are logged; methods drive the chart.',
    props: select,
    setup({ element, button, log }) {
      element.addEventListener('war-item-hover', (e) =>
        log(`hover ${(e as CustomEvent).detail.key}`),
      );
      button('select()', () => element.select(firstKey(element)));
      button('toggleItem()', () => element.toggleItem('West'));
      button('getItems()', () => log(JSON.stringify(markKeys(element))));
    },
  },
  'A06-F10': {
    expected:
      'The host counts usage from events; the chart sends nothing anywhere.',
    props: select,
    setup({ element, panel, button }) {
      const counts: Record<string, number> = {};
      const out = panel('Host counters');
      for (const name of [
        'war-item-click',
        'war-selection-change',
        'war-legend-toggle',
        'war-drill',
      ])
        element.addEventListener(name, () => {
          counts[name] = (counts[name] ?? 0) + 1;
          out.textContent = JSON.stringify(counts);
        });
      button('Select a slice', () => element.select(firstKey(element)));
    },
  },
  'A06-F11': {
    expected: 'Save the hidden and selected slices, change them, then restore.',
    props: select,
    setup({ element, button, panel }) {
      const out = panel('Saved state');
      let saved = element.getState();
      button('Hide and select', () =>
        element.setState({ hidden: ['West'], selected: ['North'] }),
      );
      button('Save', () => {
        saved = element.getState();
        out.textContent = JSON.stringify(saved);
      });
      button('Clear', () => element.setState({ hidden: [], selected: [] }));
      button('Restore', () => element.setState(saved));
    },
  },
  'A06-F12': {
    expected: 'A test or debug view reads items, total and slice geometry.',
    setup({ element, panel }) {
      watch(element, panel('Debug'), () =>
        [
          `total ${element.getTotal()}`,
          ...q(element, '.shape').map(
            (s, i) =>
              `${element.getItems()[i].key}: ${s.getAttribute('d')!.slice(0, 40)}`,
          ),
        ].join('\n'),
      );
    },
  },
};

export const pieExamples = chartExamples(
  {
    prefix: 'PIEC',
    tag: 'war-pie-chart',
    name: 'WarPieChart',
    load: () => import('@warlockcode/warui/components/pie-chart/war-pie-chart'),
    titles,
    base: { data },
    next: { data: next },
    labelled: (words) => ({
      data: words.map((label, i) => ({ label, value: 4 + ((i * 3) % 7) })),
    }),
    large: (count) => ({
      data: Array.from({ length: count }, (_, i) => ({
        label: `Item ${i + 1}`,
        value: 1 + (i % 9),
      })),
    }),
  },
  demos,
);
