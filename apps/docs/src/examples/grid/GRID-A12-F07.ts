import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f07.js';
import code from './_element/a12-f07.ts?raw';

export default {
  featureId: 'GRID-A12-F07',
  title: 'Status bar with chosen aggregates',
  description: 'Pick what the range summary shows.',
  expectedBehavior:
    'Drag over the Price column: the count, sum, average, minimum and maximum appear.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet',
      description:
        'fill, cut, selectAll, fillHandle, formulaGuard, aggregates.',
    },
    {
      kind: 'Event',
      name: 'war-range-change',
      description: 'Rows, columns, cells, sum, average, min and max.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
