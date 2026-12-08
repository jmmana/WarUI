import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, { columns: layoutColumns({ id: { suppressFit: true } }).slice(0, 5) });\nconst fit = () => c.layout.fit(c.gridEl.clientWidth || 800);\nc.demo.button('Fit columns', fit);\nlet auto = false;\nc.demo.toggle('Fit on container resize', false, (on) => {\n  auto = on;\n  if (on) fit();\n});\nif (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => auto && fit()).observe(c.demo.root);\nc.demo.button('Reset columns', () => c.layout.reset());";

export default {
  featureId: 'GRID-A08-F04',
  title: 'Size Columns to Fit the Viewport',
  description:
    'A method scales column widths proportionally so the total width exactly fills the grid viewport, with no horizontal scrollbar. This suits small tables that should never scroll sideways.',
  expectedBehavior:
    'After fitting, the sum of column widths equals the viewport width and no horizontal scrollbar appears. Columns with suppressFit keep their width while the others absorb the difference. When auto-fit is on, resizing the container refits the columns after a debounce.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'api.fitColumns(options?)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.fitColumnsOnResize',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.respectMinMax',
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
    const c = mountColumnDemo(target, {
      columns: layoutColumns({ id: { suppressFit: true } }).slice(0, 5),
    });
    const fit = () => c.layout.fit(c.gridEl.clientWidth || 800);
    c.demo.button('Fit columns', fit);
    let auto = false;
    c.demo.toggle('Fit on container resize', false, (on) => {
      auto = on;
      if (on) fit();
    });
    if (typeof ResizeObserver !== 'undefined')
      new ResizeObserver(() => auto && fit()).observe(c.demo.root);
    c.demo.button('Reset columns', () => c.layout.reset());
  },
} satisfies Example;
