import type { Example } from '../../lib/examples.js';
import { productGrid } from '../../lib/grid-demo.js';

const source = `await grid.print({ scope: 'visible', title: 'Pick list', preview: true });`;

export default {
  featureId: 'GRID-A20-F14',
  title: 'Print every row',
  description:
    'Print a separate non-virtualized table with all scoped rows, repeating headers and an optional preview.',
  expectedBehavior:
    'Preview mode shows the full print layout in a modal dialog with Print and Close buttons. Printing outputs all scoped rows, not just the viewport.',
  controls: [
    { name: 'scope', label: 'Scope', type: 'select', default: 'visible', options: [{ label: 'visible', value: 'visible' }, { label: 'filtered', value: 'filtered' }, { label: 'all', value: 'all' }, { label: 'selected', value: 'selected' }] },
    { name: 'preview', label: 'Preview', type: 'checkbox', default: false },
    { name: 'avoidRowBreaks', label: 'Avoid row breaks', type: 'checkbox', default: true },
    { name: 'title', label: 'Title', type: 'text', default: 'Pick list' },
    { name: 'showGridLines', label: 'Show grid lines', type: 'checkbox', default: true },
  ],
  api: [
    { kind: 'Method', name: 'print', type: '(options?) => Promise<GridPrintResult>', description: 'Prints the scoped rows; settles after afterPrint.' },
    { kind: 'Property', name: 'printOptions.scope', type: 'visible | filtered | all | selected', description: 'Rows to print.' },
    { kind: 'Property', name: 'printOptions.title', type: 'string', description: 'Table caption.' },
    { kind: 'Property', name: 'printOptions.avoidRowBreaks', type: 'boolean', description: 'Rows do not split across pages.' },
    { kind: 'Property', name: 'printOptions.preview', type: 'boolean', description: 'Shows a modal preview first.' },
    { kind: 'Event', name: 'beforePrint', type: '{ scope, rowCount, preview }', description: 'The print layout is ready.' },
    { kind: 'Event', name: 'afterPrint', type: '{ scope, rowCount, preview, printed }', description: 'The layout was removed and the page restored.' },
  ],
  sources: { html: source, react: source, angular: source, vue: source, blazor: source },
  render(target, values) {
    const doc = target.ownerDocument;
    const grid = productGrid(500);
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Ready: 500 rows.';
    grid.on('beforePrint', ({ rowCount }) => {
      status.textContent = `beforePrint rowCount=${rowCount}`;
    });
    grid.on('afterPrint', ({ rowCount, printed }) => {
      status.textContent = `afterPrint rowCount=${rowCount} printed=${printed}`;
    });
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = 'Print';
    button.addEventListener('click', () => {
      void grid.print({
        scope: values.scope as 'visible',
        preview: values.preview === true,
        avoidRowBreaks: values.avoidRowBreaks === true,
        showGridLines: values.showGridLines === true,
        title: String(values.title),
      });
    });
    target.append(button, status);
    return () => grid.dispose();
  },
} satisfies Example;
