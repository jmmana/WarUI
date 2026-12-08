import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, {\n  columns: layoutColumns({ address: { priority: 5 }, phone: { priority: 4 }, email: { priority: 3 }, registered: { priority: 2 }, gender: { priority: 1 } }),\n});\nconst hidden = c.demo.output('Auto hidden', 'none', 'Responsive');\nc.demo.select('Container width', [['2000', 'Wide'], ['1200', 'Medium'], ['700', 'Narrow']], (w) => {\n  hidden.textContent = c.layout.applyResponsive(Number(w)).join(', ') || 'none';\n});";

export default {
  featureId: 'GRID-A08-F23',
  title: 'Responsive Column Hiding by Priority',
  description:
    'Columns declare a priority. When the grid is too narrow, the lowest-priority columns are hidden automatically and come back when space allows. Grids stay readable on tablets and narrow panels without custom resize code.',
  expectedBehavior:
    'As the width decreases, columns are hidden in descending priority order (highest number first) until the remaining columns fit their minWidths. When the overflow indicator is enabled, it opens the chooser listing the auto-hidden columns. Widening the container restores those columns.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.responsivePriority',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.responsiveColumns',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.responsiveColumns.indicator',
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
      columns: layoutColumns({
        address: { priority: 5 },
        phone: { priority: 4 },
        email: { priority: 3 },
        registered: { priority: 2 },
        gender: { priority: 1 },
      }),
    });
    const hidden = c.demo.output('Auto hidden', 'none', 'Responsive');
    c.demo.select(
      'Container width',
      [
        ['2000', 'Wide'],
        ['1200', 'Medium'],
        ['700', 'Narrow'],
      ],
      (w) => {
        hidden.textContent =
          c.layout.applyResponsive(Number(w)).join(', ') || 'none';
      },
    );
  },
} satisfies Example;
