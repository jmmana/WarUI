import {
  chartExamples,
  check,
  choice,
  q,
  watch,
  type ChartDemo,
  type ChartElement,
} from './chart-demo.js';
import { titles } from './sankey-diagram-titles.js';

const rows: [string, string, number][] = [
  ['Visits', 'Search', 500],
  ['Visits', 'Social', 300],
  ['Visits', 'Direct', 200],
  ['Search', 'Signup', 250],
  ['Search', 'Bounce', 250],
  ['Social', 'Signup', 90],
  ['Social', 'Bounce', 210],
  ['Direct', 'Signup', 120],
  ['Direct', 'Bounce', 80],
  ['Signup', 'Paid', 100],
  ['Signup', 'Free', 360],
];
const records = (list: [string, string, number][]) =>
  list.map(([source, target, value]) => ({ source, target, value }));
const flows = records(rows);
const next = records(
  rows.map(([s, t, v]) => [s, t, t === 'Paid' ? 160 : t === 'Free' ? 300 : v]),
);
const nodes = [
  { id: 'Visits', name: 'All visits', group: 'Traffic', owner: 'Marketing' },
  { id: 'Search', name: 'Search engines', group: 'Traffic', owner: 'SEO' },
  { id: 'Social', name: 'Social media', group: 'Traffic', owner: 'Community' },
  { id: 'Direct', name: 'Direct', group: 'Traffic', owner: 'Brand' },
  {
    id: 'Signup',
    name: 'Sign up',
    group: 'Product',
    owner: 'Growth',
    target: 500,
  },
  { id: 'Bounce', name: 'Left the site', group: 'Loss', owner: 'n/a' },
  { id: 'Free', name: 'Free plan', group: 'Product', owner: 'Growth' },
  {
    id: 'Paid',
    name: 'Paid plan',
    group: 'Product',
    owner: 'Sales',
    target: 150,
  },
];
const big = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    source: `S${i % 9}`,
    target: `M${(i * 7) % 12}`,
    value: 5 + ((i * 13) % 40),
  })).concat(
    Array.from({ length: 12 }, (_, i) => ({
      source: `M${i}`,
      target: `T${i % 5}`,
      value: 30 + ((i * 17) % 50),
    })),
  );
const log = (element: ChartElement, out: HTMLElement, events: string[]) => {
  const lines: string[] = [];
  for (const name of events)
    element.addEventListener(name, (e: Event) => {
      const d = (e as CustomEvent).detail as
        { key?: string; id?: string } | undefined;
      lines.unshift(`${name} ${d?.key ?? d?.id ?? ''}`.trim());
      out.textContent = lines.slice(0, 6).join('\n');
    });
};
const select = { selectionMode: 'multiple' };
const events = ['war-selection-change', 'war-link-click'];

const demos: Record<string, ChartDemo> = {
  'A01-F01': {
    expected:
      'Links alone are enough; a node list adds names, colours and groups.',
    controls: [
      choice('src', 'Data', 'with nodes', ['links only', 'with nodes']),
    ],
    from: (v) => ({
      data: flows,
      nodes: v.src === 'with nodes' ? nodes : undefined,
    }),
  },
  'A01-F02': {
    expected: 'Every ribbon is as wide as its value, on one shared scale.',
    props: { linkValues: true },
    setup: ({ element, panel }) =>
      void watch(element, panel('Widths in pixels'), () =>
        element
          .getLayout()
          .links.slice(0, 5)
          .map((l: { id: string; width: number }) => `${l.id}: ${l.width}`)
          .join('\n'),
      ),
  },
  'A01-F03': {
    expected:
      'A node is as tall as the larger of what enters and what leaves; the difference is shown as net flow.',
    props: { nodeValues: true, netFlow: true, table: 'visible' },
  },
  'A01-F04': {
    expected:
      'Records, [source, target, value] rows or a tree of children give the same kind of diagram.',
    controls: [choice('form', 'Input', 'rows', ['records', 'rows', 'tree'])],
    from: (v) => ({
      data:
        v.form === 'rows'
          ? rows
          : v.form === 'tree'
            ? [
                {
                  name: 'Budget',
                  children: [
                    {
                      name: 'Salaries',
                      value: 60,
                      children: [
                        { name: 'Engineering', value: 40 },
                        { name: 'Sales', value: 20 },
                      ],
                    },
                    { name: 'Rent', value: 25 },
                    { name: 'Tools', value: 15 },
                  ],
                },
              ]
            : flows,
    }),
  },
  'A01-F05': {
    expected:
      'Each link holds several values; the chart is drawn from the field you pick.',
    props: {
      data: flows.map((l) => ({
        ...l,
        revenue: l.value * (l.target === 'Paid' ? 49 : 3),
      })),
      linkValues: true,
    },
    controls: [
      choice('metric', 'Value field', 'revenue', ['value', 'revenue']),
    ],
    from: (v) => ({ valueField: v.metric }),
  },
  'A01-F06': {
    expected:
      'A link that closes a loop is drawn dashed below the diagram instead of breaking the columns.',
    props: {
      data: records([
        ['Draft', 'Review', 10],
        ['Review', 'Publish', 6],
        ['Review', 'Draft', 4],
        ['Publish', 'Archive', 6],
      ]),
      height: 300,
    },
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('Issues'),
        () =>
          element.issues
            .map((i: { message: string }) => i.message)
            .join('\n') || 'none',
      ),
  },
  'A01-F07': {
    expected:
      'A link from a node to itself is reported and left out; links between the same two nodes stay apart or are added together.',
    props: {
      data: records([
        ['A', 'B', 5],
        ['A', 'B', 3],
        ['B', 'B', 2],
        ['B', 'C', 6],
      ]),
      linkValues: true,
      height: 260,
    },
    controls: [check('merge', 'Merge parallel links', false)],
    from: (v) => ({ mergeParallel: v.merge }),
    setup: ({ element, panel }) =>
      void watch(element, panel('Links and issues'), () =>
        [
          ...element
            .getLinks()
            .map((l: { id: string; value: number }) => `${l.id} = ${l.value}`),
          ...element.issues.map((i: { message: string }) => i.message),
        ].join('\n'),
      ),
  },
  'A01-F08': {
    expected:
      'Negative or missing values, missing ends and self links are reported in an event and below.',
    props: {
      data: [
        { source: 'A', target: 'B', value: 5 },
        { source: 'A', target: 'C', value: -3 },
        { source: 'A', target: 'D', value: 'many' },
        { source: 'A', value: 2 },
        { source: 'D', target: 'D', value: 2 },
        { source: 'B', target: 'E', value: 5 },
      ],
      height: 260,
    },
    setup: ({ element, panel }) =>
      void watch(element, panel('Warnings'), () =>
        element.issues.map((i: { message: string }) => i.message).join('\n'),
      ),
  },
  'A01-F09': {
    expected: 'Empty, loading and error states replace the drawing.',
    controls: [
      choice('state', 'State', 'loading', [
        'data',
        'empty',
        'loading',
        'error',
      ]),
    ],
    from: (v) => ({
      data: v.state === 'empty' ? [] : flows,
      loading: v.state === 'loading',
      error: v.state === 'error' ? 'The report could not be loaded' : '',
    }),
  },
  'A01-F10': {
    expected:
      'Nodes keep any extra field; the tooltip reads the owner from it.',
    props: {
      data: flows,
      nodes,
      tooltipFormat: (m: {
        label: string;
        value: number;
        raw: { owner?: string };
      }) => `${m.label}: ${m.value} (owner: ${m.raw.owner ?? 'none'})`,
    },
  },
  'A01-F11': {
    expected: 'Assigning new data, or changing one link, redraws the diagram.',
    setup: ({ element, button }) => {
      let flip = false;
      button('Swap data', () => {
        flip = !flip;
        element.data = flip ? next : flows;
      });
      button('Paid plan 100 to 250', () =>
        element.setLinkValue('Signup>Paid', 250),
      );
    },
  },
  'A01-F12': {
    expected: 'Values use Intl for currency, compact numbers and units.',
    props: { linkValues: true, nodeValues: true },
    controls: [
      choice('fmt', 'Format', 'EUR', ['plain', 'EUR', 'compact', 'km']),
    ],
    from: (v) => ({
      locale: 'en-GB',
      valueFormat:
        v.fmt === 'EUR'
          ? { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }
          : v.fmt === 'compact'
            ? { notation: 'compact' }
            : v.fmt === 'km'
              ? { style: 'unit', unit: 'kilometer' }
              : undefined,
      data: flows.map((l) => ({ ...l, value: l.value * 1234.5 })),
    }),
  },

  'A02-F01': {
    expected:
      'Columns follow the longest path from the sources; the panel lists each node and its column.',
    setup: ({ element, panel }) =>
      void watch(element, panel('Columns'), () =>
        element
          .getLayout()
          .nodes.map(
            (n: { key: string; layer: number }) => `${n.key}: ${n.layer}`,
          )
          .join(', '),
      ),
  },
  'A02-F02': {
    expected:
      'Nodes without outflow sit in the last column (justify), or follow the left, right or centre rule.',
    controls: [
      choice('align', 'Alignment', 'left', [
        'justify',
        'left',
        'right',
        'center',
      ]),
    ],
    from: (v) => ({ align: v.align }),
  },
  'A02-F03': {
    expected: 'Node width and the space between nodes.',
    controls: [
      choice('w', 'Node width', '28', ['6', '14', '28']),
      choice('p', 'Padding', '30', ['4', '14', '30']),
    ],
    from: (v) => ({ nodeWidth: Number(v.w), nodePadding: Number(v.p) }),
  },
  'A02-F04': {
    expected: 'Nodes follow the input order, their value or their name.',
    controls: [
      choice('sort', 'Order', 'label', ['none', 'asc', 'desc', 'label']),
    ],
    from: (v) => ({ sort: v.sort, iterations: 0, nodes }),
  },
  'A02-F05': {
    expected:
      'Drag a node up or down; its ribbons follow and the placement is kept.',
    props: { draggable: true },
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('Placed by hand'),
        () => JSON.stringify(element.saveLayout()),
        ['war-layout-change'],
      ),
  },
  'A02-F06': {
    expected: 'Ribbons stay straight for longer or bend early.',
    controls: [choice('c', 'Curvature', '0.8', ['0.2', '0.5', '0.8'])],
    from: (v) => ({ curvature: Number(v.c) }),
  },
  'A02-F07': {
    expected:
      'More passes move nodes towards their neighbours; the crossing count drops.',
    controls: [choice('it', 'Passes', '12', ['0', '2', '12'])],
    from: (v) => ({ iterations: Number(v.it), sort: 'label' }),
    setup: ({ element, panel }) =>
      void watch(element, panel('Crossings'), () => element.getCrossings()),
  },
  'A02-F08': {
    expected: 'Flow left to right or top to bottom.',
    controls: [
      choice('o', 'Orientation', 'vertical', ['horizontal', 'vertical']),
    ],
    from: (v) => ({ orientation: v.o, height: v.o === 'vertical' ? 460 : 360 }),
  },
  'A02-F10': {
    expected:
      'A collapsed group is drawn as one node and its inner flows disappear.',
    props: { nodes, collapsed: ['Traffic'] },
    controls: [check('collapsed', 'Collapse Traffic', true)],
    from: (v) => ({ nodes, collapsed: v.collapsed ? ['Traffic'] : [] }),
  },
  'A04-F03': {
    expected:
      'Activating a collapsed group opens it; expand() and collapse() do the same from code.',
    props: { nodes, collapsed: ['Traffic', 'Product'], expandable: true },
    setup: ({ element, button, panel }) => {
      const out = panel('Collapsed groups');
      const show = () => {
        out.textContent = JSON.stringify(element.collapsed);
      };
      for (const name of ['expand', 'collapse'] as const)
        button(`${name}('Traffic')`, () => {
          element[name]('Traffic');
          show();
        });
      element.addEventListener('war-expand', show);
      show();
    },
  },
  'A04-F11': {
    expected: 'A pixel range selects every node it touches.',
    props: { nodes, brush: true },
    setup: ({ element, button, panel }) => {
      const out = panel('Selected');
      const run = (to: [number, number]) => {
        out.textContent =
          element.selectRange([0, 0], to).join(', ') || 'nothing';
      };
      button('Brush left half', () => run([200, 400]));
      button('Brush everything', () => run([9999, 9999]));
    },
  },
  'A05-F10': {
    expected:
      'The diagram fills the width of its container and keeps the height it is given.',
    props: { height: 240 },
    setup: ({ element, button }) => {
      for (const width of ['18rem', '30rem', '100%'])
        button(width, () => (element.style.maxInlineSize = width));
    },
  },
  'A02-F09': {
    expected: 'The diagram follows the width of its box.',
    setup: ({ element, button }) => {
      for (const width of ['18rem', '30rem', '100%'])
        button(width, () => (element.style.maxInlineSize = width));
    },
  },
  'A02-F11': {
    expected: 'Hand placement can be saved as numbers and restored later.',
    setup: ({ element, button, panel }) => {
      let saved: Record<string, number> = {};
      const out = panel('Saved layout');
      button('Move Search down', () => element.moveNode('Search', 250));
      button('Save', () => {
        saved = element.saveLayout();
        out.textContent = JSON.stringify(saved);
      });
      button('Reset', () => element.resetLayout());
      button('Restore', () => (element.positions = saved));
    },
  },
  'A02-F12': {
    expected:
      'Compact mode keeps many nodes readable with thin bars and tight spacing.',
    props: { data: big(60), compact: true, height: 420, labels: 'none' },
    controls: [check('compact', 'Compact', true)],
    from: (v) => ({ compact: v.compact }),
  },

  'A03-F01': {
    expected: 'Labels beside the nodes, inside them or hidden.',
    controls: [
      choice('labels', 'Labels', 'inside', ['outside', 'inside', 'none']),
    ],
    from: (v) => ({
      labels: v.labels,
      nodeWidth: v.labels === 'inside' ? 90 : 14,
    }),
  },
  'A03-F02': {
    expected:
      'Ribbons take the colour of their source, their target, a blend of both or one neutral tone.',
    controls: [
      choice('c', 'Colour', 'gradient', [
        'source',
        'target',
        'gradient',
        'neutral',
      ]),
    ],
    from: (v) => ({ linkColor: v.c }),
  },
  'A03-F03': {
    expected: 'Nodes are coloured by group; the palette can be replaced.',
    props: { nodes, legend: 'bottom' },
    controls: [choice('p', 'Palette', 'warm', ['default', 'warm', 'cool'])],
    from: (v) => ({
      colors:
        v.p === 'warm'
          ? ['#c2410c', '#b45309', '#be123c']
          : v.p === 'cool'
            ? ['#0369a1', '#0f766e', '#4338ca']
            : undefined,
    }),
  },
  'A03-F04': {
    expected:
      'Gradient ribbons, or patterned nodes that do not depend on colour.',
    controls: [
      choice('f', 'Fill', 'patterns', ['solid', 'gradient', 'patterns']),
    ],
    from: (v) => ({
      linkColor: v.f === 'gradient' ? 'gradient' : 'source',
      patterns: v.f === 'patterns',
      nodes,
    }),
  },
  'A03-F05': {
    expected: 'The value of each link is written on it.',
    props: { linkValues: true },
  },
  'A03-F06': {
    expected: 'Shares as a percent of the total flow, on nodes and on links.',
    controls: [choice('p', 'Percent', 'total', ['none', 'node', 'total'])],
    from: (v) => ({ percent: v.p, linkValues: true, nodeValues: false }),
  },
  'A03-F07': {
    expected:
      'Hover or focus a node, or use the buttons, to fade everything not connected to it.',
    setup: ({ element, button }) => {
      button('Highlight Signup', () => element.trace('Signup'));
      button('Highlight Social', () => element.trace('Social', 'down'));
      button('Clear', () => element.trace(''));
    },
  },
  'A03-F08': {
    expected: 'Light, dark and high contrast themes switch the whole diagram.',
    controls: [
      choice('t', 'Theme', 'dark', ['light', 'dark', 'high-contrast']),
    ],
    from: (v) => ({ theme: v.t }),
  },
  'A03-F09': {
    expected: 'Outlines on nodes and a lighter or stronger ribbon.',
    controls: [
      check('b', 'Node borders', true),
      choice('o', 'Ribbon opacity', '0.7', ['0.2', '0.4', '0.7']),
    ],
    from: (v) => ({ borders: v.b, linkOpacity: Number(v.o) }),
  },
  'A03-F10': {
    expected: 'Type size and wrapping of long names.',
    props: {
      data: records([
        [
          'Customers who arrived from search engines',
          'Registered accounts',
          40,
        ],
        ['Customers who arrived from social media', 'Registered accounts', 25],
      ]),
      height: 220,
    },
    controls: [
      choice('size', 'Font size', '12', ['9', '12', '15']),
      check('wrap', 'Wrap long names', true),
    ],
    from: (v) => ({ fontSize: Number(v.size), wrapLabels: v.wrap }),
  },
  'A03-F11': {
    expected:
      'The legend names the groups and hides a whole group when clicked.',
    props: { nodes, legend: 'end' },
  },
  'A03-F12': {
    expected: 'Notes next to nodes call out what matters.',
    props: {
      annotations: [
        { key: 'Bounce', text: 'Largest loss' },
        { key: 'Paid', text: 'Up 12% this year' },
      ],
    },
  },

  'A04-F01': {
    expected:
      'Hover or focus a node for its flows and share; a link names its ends and value in its own tooltip.',
    props: { pinTooltip: true },
  },
  'A04-F02': {
    expected:
      'Click nodes or links; Shift extends. Both selections are listed.',
    props: select,
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('Selected'),
        () =>
          `nodes: ${element.selected.join(', ') || 'none'}\nlinks: ${element.selectedLinks.join(', ') || 'none'}`,
        events,
      ),
  },
  'A04-F04': {
    expected: 'Selecting a node highlights every path into and out of it.',
    props: { ...select, traceOnSelect: true },
    setup: ({ element, button }) =>
      button('Clear', () => {
        element.trace('');
        element.clearSelection();
      }),
  },
  'A04-F05': {
    expected: 'Hide small links by value, or whole groups through the legend.',
    props: { nodes, legend: 'bottom', linkValues: true },
    controls: [choice('min', 'Smallest link', '100', ['0', '100', '250'])],
    from: (v) => ({ minValue: Number(v.min) }),
  },
  'A04-F06': {
    expected: 'Typing marks the matching nodes.',
    setup: ({ element, doc, target, panel }) => {
      const input = doc.createElement('input');
      input.type = 'search';
      input.placeholder = 'Find a node';
      input.setAttribute('aria-label', 'Find a node');
      target.prepend(input);
      const out = panel('Matches');
      input.addEventListener('input', () => {
        out.textContent = element.search(input.value).join(', ') || 'none';
      });
    },
  },
  'A04-F07': {
    expected: 'Drag the background to pan; the buttons zoom.',
    props: { zoom: 1 },
    setup: ({ element, button }) => {
      button(
        'Zoom in',
        () => (element.zoom = Math.min(3, element.zoom + 0.25)),
      );
      button(
        'Zoom out',
        () => (element.zoom = Math.max(0.4, element.zoom - 0.25)),
      );
      button('Reset', () => {
        element.zoom = 1;
        element.pan = [0, 0];
      });
    },
  },
  'A04-F08': {
    expected:
      'Tab to the diagram, move between nodes with the arrows, Home and End, select with Enter, clear with Escape.',
    props: select,
  },
  'A04-F09': {
    expected:
      'Clicking a node or a link sends an event that can be cancelled or used to open something.',
    setup: ({ element, panel }) =>
      log(element, panel('Events'), ['war-item-click', 'war-link-click']),
  },
  'A04-F10': {
    expected:
      'Right click or Shift+F10 on a node sends war-item-menu; the default menu can be replaced.',
    setup: ({ element, panel }) =>
      log(element, panel('Events'), ['war-item-menu']),
  },
  'A04-F12': {
    expected:
      'Dashes travel along the ribbons; with reduced motion they stay still.',
    controls: [check('flow', 'Animated flow', true)],
    from: (v) => ({ flow: v.flow, linkOpacity: 0.6 }),
  },

  'A05-F01': {
    expected:
      'The same numbers as a table of in, out, net and share, visible or for screen readers.',
    props: { table: 'toggle' },
  },
  'A05-F02': {
    expected: 'Download the diagram as SVG or PNG.',
    props: { exportName: 'sankey' },
    setup: ({ element, button, panel }) => {
      const out = panel('Export');
      button('Download SVG', () => element.download('svg'));
      button('Download PNG', () =>
        element
          .download('png')
          .catch(() => (out.textContent = 'PNG needs a browser canvas')),
      );
    },
  },
  'A05-F03': {
    expected: 'The data leaves as CSV or JSON.',
    setup: ({ element, button, panel }) => {
      const out = panel('CSV');
      button(
        'Preview CSV',
        async () => (out.textContent = await element.toCSV()),
      );
      button('Download CSV', () => element.download('csv'));
      button('Download JSON', () => element.download('json'));
    },
  },
  'A05-F04': {
    expected: 'Against the earlier period, each node says how much it changed.',
    props: {
      data: next,
      compareData: flows,
      table: 'visible',
      nodeValues: true,
    },
  },
  'A05-F05': {
    expected:
      'Try a change in a scenario; nodes show the difference from the start. Commit keeps it, discard restores it.',
    props: { table: 'visible' },
    setup: ({ element, button }) => {
      button('Start scenario', () => element.startScenario());
      button('Double the paid plan', () =>
        element.setLinkValue('Signup>Paid', 200),
      );
      button('Commit', () => element.commit());
      button('Discard', () => element.discard());
    },
  },
  'A05-F06': {
    expected: 'A slider and play button move through periods.',
    props: {
      frames: [
        { label: 'Q1', data: flows },
        { label: 'Q2', data: next },
        {
          label: 'Q3',
          data: records(
            rows.map(([s, t, v]) => [s, t, t === 'Bounce' ? v * 0.5 : v * 1.1]),
          ),
        },
      ],
    },
  },
  'A05-F07': {
    expected:
      'Hundreds of links stay usable in compact mode; the panel gives the layout time.',
    props: {
      data: big(300),
      compact: true,
      labels: 'none',
      height: 480,
      legend: 'none',
    },
    setup: ({ element, panel }) => {
      const out = panel('Layout');
      const t = performance.now();
      void element.updateComplete.then(() => {
        out.textContent = `${element.getLinks().length} links, ${q(element, '.mark').length} nodes, ${(performance.now() - t).toFixed(0)} ms`;
      });
    },
  },
  'A05-F08': {
    expected: 'Methods and events drive the diagram from your code.',
    props: select,
    setup: ({ element, button, panel }) => {
      log(element, panel('Events'), [...events, 'war-layout-change']);
      button('Select Signup', () => element.select('Signup'));
      button('Trace Direct', () => element.trace('Direct'));
    },
  },
  'A05-F09': {
    expected:
      'The diagram counts how it is used, in memory only; nothing is sent anywhere.',
    props: select,
    setup: ({ element, button, panel }) => {
      watch(element, panel('getUsage()'), () => element.getUsage(), events);
      button('Search "sign"', () => element.search('sign'));
    },
  },
  'A05-F11': {
    expected:
      'A short text holds the hidden nodes, selection, filter, zoom and placement; applying it elsewhere restores the view.',
    props: { ...select, legend: 'bottom', nodes },
    setup: ({ element, button, panel }) => {
      const out = panel('Share text');
      let text = '';
      button('Create', () => {
        text = element.toShareString();
        out.textContent = text;
      });
      button('Change the view', () => {
        element.select('Paid');
        element.minValue = 150;
      });
      button(
        'Apply the text',
        () =>
          (out.textContent = element.applyShareString(text)
            ? `applied: ${text}`
            : 'create the text first'),
      );
    },
  },
  'A05-F12': {
    expected:
      'Stable test ids and a layout dump make the diagram easy to check.',
    props: { noAnimation: true },
    setup: ({ element, panel }) =>
      void watch(element, panel('Hooks'), () =>
        [
          `${q(element, '[data-testid=mark]').length} [data-testid=mark]`,
          `${q(element, '[data-testid=link]').length} [data-testid=link]`,
          JSON.stringify(element.getLayout().nodes.slice(0, 2)),
        ].join('\n'),
      ),
  },

  'A06-F01': {
    expected: 'Each node says how much of its inflow continues.',
    props: { rates: true, nodeValues: true },
    setup: ({ element, panel }) =>
      void watch(element, panel('Conversion'), () =>
        element
          .getMetrics()
          .filter(
            (m: { conversion?: number; outgoing: number }) =>
              m.conversion !== undefined && m.outgoing,
          )
          .map(
            (m: { label: string; conversion: number }) =>
              `${m.label}: ${m.conversion.toFixed(0)}%`,
          )
          .join('\n'),
      ),
  },
  'A06-F02': {
    expected: 'The largest flows overall and into one node.',
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('Top links'),
        () =>
          element
            .getTopContributors(undefined, 4)
            .map((l: { id: string; value: number }) => `${l.id} = ${l.value}`)
            .join('\n') +
          '\n\nInto Signup:\n' +
          element
            .getTopContributors('Signup', 3)
            .map(
              (l: { source: string; value: number }) =>
                `${l.source} = ${l.value}`,
            )
            .join('\n'),
      ),
  },
  'A06-F03': {
    expected:
      'The node that keeps the smallest share of what enters it is found and marked.',
    setup: ({ element, panel, button }) => {
      const out = panel('Bottleneck');
      button('Find it', () => {
        const m = element.getBottleneck();
        out.textContent = m
          ? `${m.label} loses ${m.loss} of ${m.incoming}`
          : 'none';
        element.trace(m?.key ?? '');
      });
    },
  },
  'A06-F04': {
    expected: 'A plus or minus on each node shows its net flow.',
    props: { netFlow: true, nodeValues: true },
  },
  'A06-F05': {
    expected:
      'Nodes with a target are outlined green when they reach it and red when they fall short.',
    props: { nodes },
  },
  'A06-F06': {
    expected:
      'Each node shows its share of the total; the table adds the cumulative view.',
    props: { percent: 'node', table: 'visible', sort: 'desc' },
  },
  'A06-F07': {
    expected:
      'Links far from the usual value are outlined and named in the panel.',
    props: { anomalies: true, linkValues: true },
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('Unusual links'),
        () => element.getAnomalies().join('\n') || 'none',
      ),
  },
  'A06-F08': {
    expected:
      'If a link changed by a percentage, the panel lists how much each downstream node would change.',
    setup: ({ element, button, panel }) => {
      const out = panel('Effect');
      for (const pct of [-20, 20])
        button(`Search to Signup ${pct > 0 ? '+' : ''}${pct}%`, () => {
          out.textContent = element
            .sensitivity('Search>Signup', pct)
            .map(
              (c: { label: string; change: number }) =>
                `${c.label}: ${c.change > 0 ? '+' : ''}${c.change}`,
            )
            .join('\n');
        });
    },
  },
  'A06-F09': {
    expected: 'How many different routes lead from one node to another.',
    props: {
      data: records([
        ['A', 'B', 4],
        ['A', 'C', 5],
        ['B', 'D', 3],
        ['C', 'D', 4],
        ['B', 'C', 1],
        ['D', 'E', 7],
      ]),
      height: 260,
    },
    setup: ({ element, panel }) =>
      void watch(
        element,
        panel('Routes'),
        () =>
          `A to E: ${element.countPaths('A', 'E')}, A to D: ${element.countPaths('A', 'D')}, B to E: ${element.countPaths('B', 'E')}`,
      ),
  },
  'A06-F10': {
    expected: 'A few sentences describe the biggest flow and the biggest loss.',
    setup: ({ element, panel }) =>
      void watch(element, panel('Summary'), () => element.getSummary()),
  },
  'A06-F11': {
    expected: 'Node values added up by group.',
    props: { nodes },
    setup: ({ element, panel }) =>
      void watch(element, panel('Group totals'), () =>
        element.getGroupTotals(),
      ),
  },
  'A06-F12': {
    expected: 'Switching the metric redraws the diagram and changes the unit.',
    props: {
      data: flows.map((l) => ({
        ...l,
        revenue: l.value * (l.target === 'Paid' ? 49 : 3),
      })),
      linkValues: true,
    },
    controls: [choice('metric', 'Metric', 'revenue', ['value', 'revenue'])],
    from: (v) => ({
      valueField: v.metric,
      unit: v.metric === 'revenue' ? '€' : 'visits',
    }),
  },
};

export const sankeyExamples = chartExamples(
  {
    prefix: 'SANK',
    tag: 'war-sankey-diagram',
    name: 'WarSankeyDiagram',
    load: () =>
      import('@warlockcode/warui/components/sankey-diagram/war-sankey-diagram'),
    titles,
    base: { data: flows, legend: 'none', height: 360 },
    next: { data: next },
    labelled: (words) => ({
      data: words.slice(1).map((w, i) => ({
        source: words[0],
        target: w,
        value: 4 + ((i * 3) % 7),
      })),
    }),
    large: (count) => ({ data: big(count), compact: true, labels: 'none' }),
  },
  demos,
);
