import type { Example } from '../../lib/examples.js';
import { productGrid } from '../../lib/grid-demo.js';
import { mountGridDemo } from './_demo/index.js';

const source = `await grid.print({ scope: 'visible', title: 'Pick list', preview: true });`;

export default {
  featureId: 'GRID-A20-F14',
  title: 'Print every row',
  description:
    'Print a separate non-virtualized table with all scoped rows, repeating headers and an optional preview.',
  expectedBehavior:
    'Preview mode shows the full print layout in a modal dialog with Print and Close buttons. Printing outputs all scoped rows, not just the viewport.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'print',
      type: '(options?) => Promise<GridPrintResult>',
      description: 'Prints the scoped rows; settles after afterPrint.',
    },
    {
      kind: 'Property',
      name: 'printOptions.scope',
      type: 'visible | filtered | all | selected',
      description: 'Rows to print.',
    },
    {
      kind: 'Property',
      name: 'printOptions.title',
      type: 'string',
      description: 'Table caption.',
    },
    {
      kind: 'Property',
      name: 'printOptions.avoidRowBreaks',
      type: 'boolean',
      description: 'Rows do not split across pages.',
    },
    {
      kind: 'Property',
      name: 'printOptions.preview',
      type: 'boolean',
      description: 'Shows a modal preview first.',
    },
    {
      kind: 'Event',
      name: 'beforePrint',
      type: '{ scope, rowCount, preview }',
      description: 'The print layout is ready.',
    },
    {
      kind: 'Event',
      name: 'afterPrint',
      type: '{ scope, rowCount, preview, printed }',
      description: 'The layout was removed and the page restored.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const grid = productGrid(500);
    const demo = mountGridDemo(target, {
      grid,
      label: 'Products',
      editable: [],
    });
    const status = demo.output('Print status', 'Ready: 500 rows.', 'Print');
    grid.on('beforePrint', ({ rowCount }) => {
      status.value = `beforePrint rowCount=${rowCount}`;
    });
    grid.on('afterPrint', ({ rowCount, printed }) => {
      status.value = `afterPrint rowCount=${rowCount} printed=${printed}`;
    });
    let scope = 'visible';
    let preview = false;
    let avoidRowBreaks = true;
    let showGridLines = true;
    let title = 'Pick list';
    demo.select(
      'Scope',
      [
        ['visible', 'visible'],
        ['filtered', 'filtered'],
        ['all', 'all'],
        ['selected', 'selected'],
      ],
      (value) => {
        scope = value;
      },
      'visible',
    );
    demo.toggle('Preview', false, (on) => {
      preview = on;
    });
    demo.toggle('Avoid row breaks', true, (on) => {
      avoidRowBreaks = on;
    });
    demo.input('Title', {}, (value) => {
      title = value;
    }).value = title;
    demo.toggle('Show grid lines', true, (on) => {
      showGridLines = on;
    });
    demo.button(
      'Print',
      () => {
        void grid.print({
          scope: scope as 'visible',
          preview,
          avoidRowBreaks,
          showGridLines,
          title,
        });
      },
      { primary: true },
    );
  },
} satisfies Example;
