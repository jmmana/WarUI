import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f40.js';
import code from './_element/a12-f40.ts?raw';

export default {
  featureId: 'GRID-A12-F40',
  title: 'Restrict range selection to one axis',
  description:
    'A drag or Shift+arrow range stays on the rows of one column, or on the columns of one row.',
  expectedBehavior:
    'Drag from a Qty cell towards Price: the range keeps the Qty column and only grows down.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet.axis',
      description:
        "'rows' keeps the first column, 'columns' keeps the first row.",
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
