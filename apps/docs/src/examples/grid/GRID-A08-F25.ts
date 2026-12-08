import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nc.demo.select('Resize mode', [['grow', 'Grow total'], ['neighbour', 'Shift neighbour'], ['distribute', 'Distribute']], (mode) => c.layout.setResizeMode(mode as 'grow'));\nconst total = c.demo.output('Total width', String(c.layout.total()), 'Widths');\nc.after(() => (total.textContent = String(c.layout.total())));\nc.demo.button('Widen Name by 40', () => c.layout.resize('name', c.layout.get('name').width + 40));";

export default {
  featureId: 'GRID-A08-F25',
  title: 'Resize Modes: Shift Neighbours or Grow Total',
  description:
    'A grid option controls whether resizing a column changes the total grid width, or takes the space from the adjacent or remaining columns. Fixed-width layouts can then be resized without introducing horizontal scrolling.',
  expectedBehavior:
    "In 'grow' mode the total width changes. In 'neighbour' mode the next column absorbs the delta, within its limits. In 'distribute' mode all columns to the right absorb the delta proportionally. Holding Shift during a drag temporarily switches between 'grow' and the configured alternative.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "gridOptions.columnResizeMode ('grow'|'neighbour'|'distribute')",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Event',
      name: 'event:columnResized',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const c = mountColumnDemo(target);
    c.demo.select(
      'Resize mode',
      [
        ['grow', 'Grow total'],
        ['neighbour', 'Shift neighbour'],
        ['distribute', 'Distribute'],
      ],
      (mode) => c.layout.setResizeMode(mode as 'grow'),
    );
    const total = c.demo.output(
      'Total width',
      String(c.layout.total()),
      'Widths',
    );
    c.after(() => (total.textContent = String(c.layout.total())));
    c.demo.button('Widen Name by 40', () =>
      c.layout.resize('name', c.layout.get('name').width + 40),
    );
  },
} satisfies Example;
