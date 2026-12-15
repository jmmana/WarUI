import {
  conversionPValue,
  funnelFromEvents,
} from '@warlockcode/warui/components/funnel-chart/funnel-metrics';
import {
  chartExamples,
  check,
  choice,
  firstKey,
  watch,
  type ChartDemo,
  type ChartElement,
} from './chart-demo.js';
import { titles } from './funnel-chart-titles.js';

const names = ['Visits', 'Sign-ups', 'Trials', 'Quotes', 'Orders'];
const stages = (values: number[], extra: Record<string, unknown>[] = []) =>
  values.map((value, i) => ({ label: names[i]!, value, ...extra[i] }));
const data = stages([5000, 3100, 1900, 900, 420]);
const next = stages([5600, 3000, 2300, 1000, 610]);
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
    events: string[] = ['war-selection-change', 'war-legend-toggle'],
  ): ChartDemo['setup'] =>
  ({ element, panel }) =>
    void watch(element, panel(label), () => value(element), events);
const pct = (v: number) => `${v.toFixed(1)}%`;
const dot = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="white" stroke="black"/></svg>')}`;
const channels = stages(
  [5000, 3100, 1900, 900, 420],
  [5000, 3100, 1900, 900, 420].map((v) => ({
    channels: {
      Search: Math.round(v * 0.5),
      Social: Math.round(v * 0.3),
      Email: Math.round(v * 0.2),
    },
  })),
);

const demos: Record<string, ChartDemo> = {
  'A01-F01': {
    expected: 'Stages are drawn in the order given.',
    controls: [choice('shape', 'Data shape', 'records', ['records', 'pairs'])],
    from: (v) => ({
      data: v.shape === 'pairs' ? data.map((d) => [d.label, d.value]) : data,
    }),
  },
  'A01-F02': {
    expected: 'Keep the given order or sort by value or name.',
    props: { data: [data[2], data[0], data[4], data[1], data[3]] },
    controls: [
      choice('sort', 'Order', 'desc', ['none', 'desc', 'asc', 'label']),
    ],
    from: (v) => ({ sort: v.sort }),
  },
  'A01-F03': {
    expected:
      'The key stays the same when a label is renamed, so the selection stays.',
    props: {
      data: data.map((d, i) => ({ ...d, id: `s${i}` })),
      selectionMode: 'single',
      selected: ['s1'],
    },
    setup: ({ element, button }) =>
      void button(
        'Rename stages',
        () =>
          (element.data = data.map((d, i) => ({
            ...d,
            id: `s${i}`,
            label: `Step ${i + 1}`,
          }))),
      ),
  },
  'A01-F04': {
    expected:
      'Counts or percentages of a known total go in; the chart can show either.',
    controls: [
      choice('input', 'Input', 'percent', ['percent', 'count']),
      choice('shown', 'Show', 'value', ['value', 'ofFirst']),
    ],
    from: (v) => ({
      ...(v.input === 'percent'
        ? {
            percentInput: true,
            total: 5000,
            data: stages([100, 62, 38, 18, 8.4]),
          }
        : { percentInput: false, data }),
      labelTemplate: `{name}: {${String(v.shown)}}`,
    }),
  },
  'A01-F05': {
    expected: 'Activate a stage that has sub-stages to see them.',
    props: {
      data: data.map((d, i) =>
        i === 1
          ? {
              ...d,
              children: [
                { label: 'Search', value: 1700 },
                { label: 'Social', value: 900 },
                { label: 'Email', value: 500 },
              ],
            }
          : d,
      ),
    },
    setup: ({ element, button }) =>
      void button('Open Sign-ups', () => element.drillDown('Sign-ups')),
  },
  'A01-F06': {
    expected:
      'Missing, negative and non-numeric values become zero and are reported.',
    props: {
      data: [
        ['Visits', 500],
        ['Sign-ups', null],
        ['Trials', -3],
        ['Quotes', 'n/a'],
        ['Orders', 90],
      ],
      labelStages: undefined,
    },
    setup: show('getWarnings()', (e) => e.getWarnings().join('\n')),
  },
  'A01-F07': {
    expected: 'Extra fields appear in labels and tooltips.',
    props: {
      data: stages(
        [5000, 3100, 1900, 900, 420],
        ['Marketing', 'Growth', 'Product', 'Sales', 'Sales'].map((owner) => ({
          owner,
        })),
      ),
      labelTemplate: '{name} ({owner}): {value}',
    },
  },
  'A01-F08': {
    expected: 'Play or drag through the weekly snapshots.',
    props: {
      frames: [
        { label: 'Week 1', data },
        { label: 'Week 2', data: next },
        { label: 'Week 3', data: stages([6100, 3900, 2500, 1300, 700]) },
      ],
    },
  },
  'A01-F09': {
    expected: 'Draw it as a funnel, bottom to top, or as a growing pyramid.',
    controls: [
      check('reverse', 'Bottom to top', true),
      choice('variant', 'Variant', 'funnel', ['funnel', 'pyramid']),
    ],
    from: (v) => ({ reverse: v.reverse, variant: v.variant }),
  },
  'A01-F10': {
    expected: 'Stages move to new values; the selection stays.',
    props: { ...select, selected: ['Trials'], duration: 800 },
    setup: ({ element, button }) => update(element, button),
  },
  'A01-F11': {
    expected: 'Entered, completed and lost totals, plus the loss at each step.',
    props: { labelTemplate: '{name}: {value} (lost {lost})' },
    setup: show('getTotals()', (e) => e.getTotals()),
  },
  'A01-F12': {
    expected: 'A report lists stages that grow, are negative or have no value.',
    props: {
      data: [
        ['Visits', 500],
        ['Sign-ups', 620],
        ['Trials', -1],
        ['Orders', null],
      ],
    },
    setup: show('Report', (e) => e.getWarnings().join('\n')),
  },
  'A02-F01': {
    expected: 'Each trapezoid runs from its own width to the next.',
  },
  'A02-F02': {
    expected: 'Funnel, pyramid or centred bars, upright or on its side.',
    controls: [
      choice('variant', 'Variant', 'bars', ['funnel', 'pyramid', 'bars']),
      check('horizontal', 'Horizontal', false),
    ],
    from: (v) => ({
      variant: v.variant,
      horizontal: v.horizontal,
      labels: v.horizontal ? 'beside' : 'inside',
    }),
  },
  'A02-F03': {
    expected: 'Equal heights, or heights by value.',
    props: { variant: 'bars' },
    controls: [choice('heights', 'Heights', 'value', ['equal', 'value'])],
    from: (v) => ({ heights: v.heights }),
  },
  'A02-F04': {
    expected: 'Gaps between stages, with the step conversion in each.',
    controls: [
      choice('gap', 'Gap', '6', ['0', '6', '14']),
      check('connectors', 'Connectors', true),
    ],
    from: (v) => ({ gap: Number(v.gap), connectors: v.connectors }),
  },
  'A02-F05': {
    expected: 'A tiny stage keeps a minimum width.',
    props: { data: stages([5000, 3000, 400, 12, 2]), labels: 'beside' },
    controls: [choice('min', 'Minimum', '40', ['2', '20', '40'])],
    from: (v) => ({ minSize: Number(v.min) }),
  },
  'A02-F06': {
    expected: 'Curved sides flow from stage to stage.',
    controls: [check('curved', 'Curved', true)],
    from: (v) => ({ curved: v.curved, gap: 0 }),
  },
  'A02-F07': {
    expected: 'Vertical or horizontal, forwards or backwards.',
    props: { labels: 'beside' },
    controls: [
      check('horizontal', 'Horizontal', true),
      check('reverse', 'Reverse', false),
    ],
    from: (v) => ({ horizontal: v.horizontal, reverse: v.reverse }),
  },
  'A02-F08': {
    expected: 'Gradient or pattern fills from theme tokens.',
    controls: [choice('fill', 'Fill', 'gradient', ['gradient', 'patterns'])],
    from: (v) => ({
      gradient: v.fill === 'gradient',
      patterns: v.fill === 'patterns',
    }),
  },
  'A02-F09': {
    expected: 'A dashed outline shows what was lost since the stage before.',
    props: { variant: 'bars', dropoff: true },
  },
  'A02-F10': {
    expected: 'Bar area, not just width, is proportional to the value.',
    props: { variant: 'bars', labels: 'beside' },
    controls: [choice('sizing', 'Sizing', 'area', ['area', 'width'])],
    from: (v) => ({ sizing: v.sizing }),
  },
  'A02-F11': {
    expected: 'The last stages form a straight neck.',
    controls: [choice('neck', 'Neck stages', '2', ['0', '2', '3'])],
    from: (v) => ({ neck: Number(v.neck) }),
  },
  'A02-F12': {
    expected: 'The funnel fills its box and follows size changes.',
    controls: [
      choice('box', 'Width', '20rem', ['20rem', '100%']),
      choice('height', 'Height', '300', ['200', '300', '420']),
    ],
    from: (v) => ({ height: Number(v.height) }),
    setup: ({ element, values }) => {
      element.style.maxInlineSize = String(values['box']);
    },
  },
  'A03-F01': {
    expected: 'Names and values inside the stages or beside them.',
    controls: [
      choice('labels', 'Labels', 'beside', ['inside', 'beside', 'none']),
    ],
    from: (v) => ({ labels: v.labels }),
  },
  'A03-F02': {
    expected: 'A template builds each label from fields.',
    controls: [
      choice('template', 'Template', '{name} — {value} ({ofFirst})', [
        '{name} — {value} ({ofFirst})',
        '{name}: {step} of previous',
        '{value}',
      ]),
    ],
    from: (v) => ({ labelTemplate: v.template }),
  },
  'A03-F03': {
    expected:
      'Long stage names are fitted by the chosen strategy: shrunk, truncated, moved outside on a leader line, or hidden with the full name in the tooltip.',
    props: {
      data: stages(
        [900, 640, 380, 150],
        [
          { label: 'Visitors who opened the pricing page' },
          { label: 'Visitors who started a free trial' },
          { label: 'Trial users who invited a colleague' },
          { label: 'Paying customers after thirty days' },
        ],
      ),
      width: 260,
      leaderLines: true,
      table: 'visible',
    },
    controls: [
      choice('strategy', 'Strategy', 'shrink truncate', [
        'shrink',
        'truncate',
        'outside',
        'tooltip',
        'shrink truncate',
        'shrink outside',
      ]),
      check('leader', 'Leader lines', true),
    ],
    from: (v) => ({ labelOverflow: v.strategy, leaderLines: v.leader }),
  },
  'A03-F04': {
    expected: 'Share of the first stage and conversion from the previous one.',
    props: {
      labelTemplate: '{name}: {ofFirst} · step {step}',
      table: 'visible',
    },
  },
  'A03-F05': {
    expected: 'Hover or focus a stage for value, rates and target.',
    props: {
      data: stages(
        [5000, 3100, 1900, 900, 420],
        names.map((_, i) => ({ target: [5000, 3500, 2000, 1000, 500][i] })),
      ),
    },
    setup: ({ element, button }) =>
      void button('Show Trials', () => element.showTooltip('Trials', true)),
  },
  'A03-F06': {
    expected: 'The legend lists stages with values; press to leave one out.',
    props: { legend: 'bottom', legendValues: true },
  },
  'A03-F07': {
    expected: 'Notes sit beside their stage.',
    props: {
      annotations: [
        { key: 'Trials', text: 'New form' },
        { key: 'Orders', text: 'Price change' },
      ],
      variant: 'bars',
    },
  },
  'A03-F08': {
    expected: 'Heavy ticks mark the target width of each stage.',
    props: {
      variant: 'bars',
      data: stages(
        [5000, 3100, 1900, 900, 420],
        [5200, 3600, 1500, 1200, 500].map((target) => ({ target })),
      ),
    },
  },
  'A03-F09': {
    expected: 'Compact numbers, currency or a unit.',
    controls: [
      choice('format', 'Format', 'currency', ['currency', 'compact', 'unit']),
    ],
    from: (v) => ({
      valueFormat:
        v.format === 'currency'
          ? { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }
          : v.format === 'compact'
            ? { notation: 'compact' }
            : undefined,
      unit: v.format === 'unit' ? 'users' : '',
    }),
  },
  'A03-F10': {
    expected: 'Title, subtitle and source line.',
    props: {
      heading: 'Signup funnel',
      subheading: 'March',
      caption: 'Source: web analytics. Unique visitors.',
    },
  },
  'A03-F11': {
    expected: 'Icons from the data sit in each stage.',
    props: {
      iconField: 'icon',
      variant: 'bars',
      data: data.map((d) => ({ ...d, icon: dot })),
    },
  },
  'A03-F12': {
    expected: 'Only the chosen stages are labelled.',
    controls: [
      choice('which', 'Label', 'first and last', [
        'first and last',
        'largest loss',
        'all',
      ]),
    ],
    from: (v) => ({
      labelStages:
        v.which === 'all'
          ? undefined
          : v.which === 'largest loss'
            ? ['Sign-ups']
            : ['Visits', 'Orders'],
    }),
  },
  'A04-F01': {
    expected: 'Step and overall conversion of every stage.',
    props: { connectors: true },
    setup: show('getMetrics()', (e) =>
      e
        .getMetrics()
        .map(
          (m: { label: string; step: number; ofFirst: number }) =>
            `${m.label}: step ${pct(m.step)}, overall ${pct(m.ofFirst)}`,
        )
        .join('\n'),
    ),
  },
  'A04-F02': {
    expected: 'Lost counts per step, ranked.',
    props: { dropoff: true, variant: 'bars' },
    setup: show('Ranked losses', (e) =>
      e
        .getMetrics()
        .filter((m: { lost: number }) => m.lost)
        .sort((a: { lost: number }, b: { lost: number }) => b.lost - a.lost)
        .map(
          (m: { label: string; lost: number }, i: number) =>
            `${i + 1}. into ${m.label}: ${m.lost}`,
        )
        .join('\n'),
    ),
  },
  'A04-F03': {
    expected: 'Stages converting below the limit are outlined and flagged.',
    controls: [choice('limit', 'Flag below %', '50', ['40', '50', '65'])],
    from: (v) => ({ bottleneck: Number(v.limit) }),
  },
  'A04-F04': {
    expected: 'Median and 90th percentile days in each stage.',
    props: {
      data: stages(
        [5000, 3100, 1900, 900, 420],
        [
          [1, 2],
          [3, 9],
          [7, 14],
          [4, 20],
          [1, 3],
        ].map(([median, p90]) => ({ median, p90 })),
      ),
      labelTemplate: '{name}: {median} d (p90 {p90} d)',
      table: 'toggle',
    },
  },
  'A04-F05': {
    expected: 'The previous period as an outline or a second column.',
    props: { variant: 'bars', compareData: next, table: 'visible' },
    controls: [choice('compare', 'Compare', 'side', ['side', 'overlay'])],
    from: (v) => ({ compare: v.compare }),
  },
  'A04-F06': {
    expected: 'Change the trial conversion and see the later stages.',
    props: { compareData: data },
    controls: [
      choice('rate', 'Trial conversion %', '75', ['50', '61.3', '75', '90']),
    ],
    setup({ element, values }) {
      queueMicrotask(async () => {
        await element.updateComplete;
        element.data = element.forecast('Trials', Number(values['rate']));
      });
    },
  },
  'A04-F07': {
    expected:
      'A two-proportion test says whether the change in final conversion is likely real.',
    props: { compareData: next },
    setup: show('Test', () => {
      const p = conversionPValue(420, 5000, 610, 5600);
      return `Orders/Visits ${pct(8.4)} vs ${pct((610 / 5600) * 100)}: p = ${p.toFixed(4)} (${p < 0.05 ? 'unlikely to be chance' : 'could be chance'})`;
    }),
  },
  'A04-F08': {
    expected:
      'Counts weighted by the value of a deal at each stage give pipeline revenue.',
    props: {
      data: stages(
        [500, 310, 190, 90, 42],
        [1, 3, 8, 20, 60].map((worth) => ({ worth })),
      ),
      weightField: 'worth',
      valueFormat: {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      },
      sort: 'desc',
    },
  },
  'A04-F09': {
    expected: 'Entries, completions, final conversion and the worst step.',
    setup: show('Summary', (e) => {
      const t = e.getTotals();
      const worst = e
        .getMetrics()
        .slice(1)
        .sort((a: { step: number }, b: { step: number }) => a.step - b.step)[0];
      return `Entered ${t.entered}\nCompleted ${t.completed}\nConversion ${pct((t.completed / t.entered) * 100)}\nWeakest step: ${worst.label} ${pct(worst.step)}`;
    }),
  },
  'A04-F10': {
    expected: 'The decimals apply to every computed percentage.',
    props: { labelTemplate: '{name}: {ofFirst}', table: 'visible' },
    controls: [choice('precision', 'Decimals', '2', ['0', '1', '2'])],
    from: (v) => ({ percentPrecision: Number(v.precision) }),
  },
  'A04-F11': {
    expected: 'The host records which stages were inspected from events.',
    props: select,
    setup({ element, panel, button }) {
      const seen: string[] = [];
      const out = panel('Inspected');
      element.addEventListener('war-item-click', (e) => {
        seen.push((e as CustomEvent).detail.key);
        out.textContent = seen.join(' > ');
      });
      button(
        'Show goal progress',
        () =>
          (out.textContent = `${seen.join(' > ')} goal 500 orders: ${pct((420 / 500) * 100)}`),
      );
    },
  },
  'A04-F12': {
    expected: 'Data and computed metrics as CSV text.',
    setup: ({ element, button, panel }) => {
      const out = panel('CSV');
      button(
        'Preview CSV',
        async () => (out.textContent = await element.toCSV()),
      );
      button('Download CSV', () => element.download('csv'));
    },
  },
  'A05-F01': {
    expected: 'Hover a stage and the others fade.',
    setup: ({ element, button }) =>
      void button('Highlight Quotes', () => element.showTooltip('Quotes')),
  },
  'A05-F02': {
    expected: 'Select one or several stages.',
    controls: [choice('mode', 'Selection', 'multiple', ['single', 'multiple'])],
    from: (v) => ({ selectionMode: v.mode }),
  },
  'A05-F03': {
    expected: 'Open a stage to see its breakdown, then go back.',
    props: {
      data: data.map((d) => ({
        ...d,
        children: [
          { label: 'Desktop', value: Math.round(d.value * 0.7) },
          { label: 'Mobile', value: Math.round(d.value * 0.3) },
        ],
      })),
    },
    setup: ({ element, button }) =>
      void button('Open Trials', () => element.drillDown('Trials')),
  },
  'A05-F04': {
    expected: 'Filter the rows by channel before they are summed.',
    props: { aggregate: 'sum' },
    controls: [
      choice('channel', 'Channel', 'Search', ['Search', 'Social', 'All']),
    ],
    from: (v) => ({
      data: data
        .flatMap((d) => [
          {
            label: d.label,
            value: Math.round(d.value * 0.6),
            channel: 'Search',
          },
          {
            label: d.label,
            value: Math.round(d.value * 0.4),
            channel: 'Social',
          },
        ])
        .filter((r) => v.channel === 'All' || r.channel === v.channel),
      caption: `Channel: ${String(v.channel)}`,
    }),
  },
  'A05-F05': {
    expected:
      'Show only a range of stages; rates restart from the first shown.',
    setup: ({ element, button }) => {
      button('Last three', () => (element.stages = [2, 4]));
      button('All', () => (element.stages = undefined));
    },
  },
  'A05-F06': {
    expected:
      'Activating a stage runs the host action; a real link is shown for it.',
    setup({ element, doc, target }) {
      const link = doc.createElement('a');
      link.textContent = 'Activate a stage';
      target.append(link);
      element.addEventListener('war-item-click', (e) => {
        const { key } = (e as CustomEvent).detail;
        link.href = `#stage-${encodeURIComponent(key)}`;
        link.textContent = `Open the ${key} report`;
      });
    },
  },
  'A05-F07': {
    expected: 'Shift+click or Shift+arrows selects a run of stages.',
    props: select,
    setup: ({ element, button }) =>
      void button('Select Sign-ups to Quotes', () => {
        element.clearSelection();
        element.select('Sign-ups');
        element.select('Quotes', true);
      }),
  },
  'A05-F08': {
    expected: 'Right click, long press or Shift+F10 asks the host for actions.',
    setup({ element, panel }) {
      const out = panel('Menu');
      element.addEventListener('war-item-menu', (e) => {
        e.preventDefault();
        const { key } = (e as CustomEvent).detail;
        out.textContent = `Actions for ${key}: export, hide, open`;
      });
    },
  },
  'A05-F09': {
    expected: 'Arrows move between stages, Home and End jump, Enter selects.',
    props: select,
    setup: ({ element, button }) =>
      void button('Focus the first stage', () =>
        element.focusItem(firstKey(element)),
      ),
  },
  'A05-F10': {
    expected: 'Tap selects and pins the tooltip; stages stay large targets.',
    props: { ...select, pinTooltip: true, gap: 6, minSize: 44 },
  },
  'A05-F11': {
    expected: 'Stages enter in turn and move on update.',
    props: { duration: 700, stagger: 120 },
    setup: ({ element, button }) => update(element, button),
  },
  'A05-F12': {
    expected: 'Selecting a stage filters the table beside it.',
    props: { selectionMode: 'single' },
    setup({ element, add }) {
      element.style.inlineSize = '18rem';
      const other = add({
        data: channels,
        segmentsField: 'channels',
        variant: 'bars',
      });
      other.style.inlineSize = '18rem';
      element.addEventListener(
        'war-selection-change',
        () => (other.highlightKeys = [...element.selected]),
      );
    },
  },
  'A06-F01': {
    expected: 'Two funnels side by side.',
    props: { heading: 'Web' },
    setup({ element, add }) {
      element.style.inlineSize = '17rem';
      add({
        data: stages([2000, 1500, 900, 500, 300]),
        heading: 'App',
      }).style.inlineSize = '17rem';
    },
  },
  'A06-F02': {
    expected: 'The other funnel is drawn over this one as outlines.',
    props: { compareData: next, compare: 'overlay' },
  },
  'A06-F03': {
    expected: 'Each stage is split by channel.',
    props: {
      data: channels,
      segmentsField: 'channels',
      variant: 'bars',
      labels: 'beside',
    },
  },
  'A06-F04': {
    expected: 'Raw events are counted into users reaching each step in order.',
    from: () => ({
      data: funnelFromEvents(
        Array.from({ length: 60 }, (_, user) =>
          ['view', 'cart', 'pay']
            .slice(
              0,
              1 + ((user * 7) % 5 > 1 ? 1 : 0) + (user % 4 === 0 ? 1 : 0),
            )
            .map((step, time) => ({ user: `u${user}`, step, time })),
        ).flat(),
        ['view', 'cart', 'pay'],
      ),
    }),
  },
  'A06-F05': {
    expected: 'Stages load from a function, with a loading state and refresh.',
    setup({ element, button }) {
      let round = 0;
      element.source = () =>
        new Promise((resolve) =>
          setTimeout(() => resolve(round++ % 2 ? next : data), 300),
        );
      button('Refresh', () => element.reload());
    },
  },
  'A06-F06': {
    expected: 'A pasted table is parsed and mapped to stages.',
    props: { labelField: 'step', valueField: 'users' },
    setup({ element, doc, target, button }) {
      const input = doc.createElement('textarea');
      input.rows = 5;
      input.setAttribute('aria-label', 'Pasted table');
      input.value = 'step\tusers\nLanding\t900\nForm\t420\nPaid\t130';
      target.prepend(input);
      const apply = () => {
        const [head, ...rows] = input.value
          .trim()
          .split('\n')
          .map((line) => line.split(/\t|,/));
        element.data = rows.map((row) =>
          Object.fromEntries(head!.map((name, i) => [name, row[i]])),
        );
      };
      apply();
      button('Import', apply);
    },
  },
  'A06-F07': {
    expected: 'Download as PNG or SVG; print gives a PDF.',
    props: { heading: 'Signup funnel' },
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
  'A06-F08': {
    expected:
      'High contrast with patterns for print, and a large presentation size.',
    setup({ element, button }) {
      button('Print layout', () => {
        element.theme = 'high-contrast';
        element.patterns = true;
      });
      button('Presentation', () => {
        element.height = 460;
        element.density = 'comfortable';
      });
      button('Print', () => {
        try {
          element.print();
        } catch {
          element.caption = 'Printing needs a browser window';
        }
      });
    },
  },
  'A06-F09': {
    expected: 'Selection and hidden stages are saved to storage and restored.',
    props: { ...select, legend: 'bottom' },
    setup({ element, button, panel }) {
      const out = panel('Stored');
      let stored = '';
      button('Select and hide', () =>
        element.setState({ selected: ['Trials'], hidden: ['Orders'] }),
      );
      button(
        'Save',
        () => (out.textContent = stored = JSON.stringify(element.getState())),
      );
      button('Clear', () => element.setState({ selected: [], hidden: [] }));
      button('Restore', () => stored && element.setState(JSON.parse(stored)));
    },
  },
  'A06-F10': {
    expected: 'Methods set data, select and export; events report back.',
    props: select,
    setup({ element, button, log }) {
      button('select()', () => element.select(firstKey(element)));
      button('highlight', () => (element.highlightKeys = ['Orders']));
      button('getMetrics()', () =>
        log(JSON.stringify(element.getMetrics()[1])),
      );
    },
  },
  'A06-F11': {
    expected: 'In a dashboard grid one filter drives the funnel and its table.',
    props: { table: 'visible' },
    setup({ element, target, button }) {
      target.style.display = 'grid';
      target.style.gridTemplateColumns = 'repeat(auto-fit, minmax(18rem, 1fr))';
      button('This month', () => (element.data = next));
      button('Last month', () => (element.data = data));
    },
  },
  'A06-F12': {
    expected: 'A function draws each stage as an arrow-shaped chevron.',
    props: {
      gap: 8,
      renderStage: (s: {
        x: number;
        y: number;
        width: number;
        height: number;
      }) =>
        `M${s.x} ${s.y}H${s.x + s.width}V${s.y + s.height - 12}L${s.x + s.width / 2} ${s.y + s.height}L${s.x} ${s.y + s.height - 12}Z`,
    },
  },
  'A08-F05': {
    expected: 'Page CSS reaches the title and legend through ::part().',
    props: { heading: 'Styled through parts', legend: 'bottom' },
    setup({ element, doc, target }) {
      element.classList.add('war-parts-demo');
      const style = doc.createElement('style');
      style.textContent =
        '.war-parts-demo::part(title){text-transform:uppercase}.war-parts-demo::part(legend){border:2px solid var(--war-color-primary);padding:4px}';
      target.append(style);
    },
  },
  'A08-F10': {
    expected:
      'header and footer slots take your own markup; tooltip and legend text take functions.',
    props: {
      legend: 'bottom',
      tooltipFormat: (m: { label: string; value: number }) =>
        `${m.label} → ${m.value}`,
      legendFormat: (label: string, i: number) => `${i + 1}. ${label}`,
    },
    markup:
      '<strong slot="header">Custom header</strong><small slot="footer">Source: web analytics</small>',
  },
};

export const funnelExamples = chartExamples(
  {
    prefix: 'FUNN',
    tag: 'war-funnel-chart',
    name: 'WarFunnelChart',
    load: () =>
      import('@warlockcode/warui/components/funnel-chart/war-funnel-chart'),
    titles,
    base: { data },
    next: { data: next },
    labelled: (words) => ({
      data: words.map((label, i) => ({ label, value: 90 - i * 18 })),
    }),
    large: (count) => ({
      data: Array.from({ length: count }, (_, i) => ({
        label: `Step ${i + 1}`,
        value: count - i,
      })),
      gap: 0,
      labels: 'none',
      height: 500,
    }),
  },
  demos,
);
