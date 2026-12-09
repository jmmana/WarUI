import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f09.js';
import code from './_element/a12-f09.ts?raw';

export default {
  featureId: 'GRID-A12-F09',
  title: 'Cut and select all',
  description: 'Move values with the clipboard.',
  expectedBehavior:
    'Select Price cells and press Ctrl/Cmd+X, click another cell and press Ctrl/Cmd+V. Ctrl/Cmd+A selects every cell.',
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
