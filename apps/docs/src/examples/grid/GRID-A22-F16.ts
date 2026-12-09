import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f16.js';
import code from './_element/a22-f16.ts?raw';

export default {
  featureId: 'GRID-A22-F16',
  title: 'Pivot tool panel',
  description:
    'A sidebar panel picks the row groups, column labels and values of the pivot, and the headers sort it.',
  expectedBehavior:
    'Each column has a role: row group, column label, value or not used. Changing one rebuilds the pivot at once; a value also picks its aggregation. Clicking a header orders the rows inside every group and keeps the groups together; the grand total stays last.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'sideBar.panels',
      description: 'Include pivot.',
    },
    {
      kind: 'Property',
      name: 'pivot',
      type: 'WarGridPivotOptions',
      description: 'The panel assigns it; without rows and values it is cleared.',
    },
    {
      kind: 'Event',
      name: 'war-sort-change',
      description: 'A header sorted the pivot rows.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
