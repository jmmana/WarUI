import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f31.js';
import code from './_element/a12-f31.ts?raw';

export default {
  featureId: 'GRID-A12-F31',
  title: 'Fill handle and double-click autofill',
  description:
    'Drag the corner of a range, or double click it, to continue a series.',
  expectedBehavior:
    'Select the Week cells 1 and 2, then double click the square on the corner: the weeks continue down the table.',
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
