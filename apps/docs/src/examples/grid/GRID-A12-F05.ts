import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f05.js';
import code from './_element/a12-f05.ts?raw';

export default {
  featureId: 'GRID-A12-F05',
  title: 'Programmatic selection API',
  description: 'Select, read and clear a cell range from code.',
  expectedBehavior:
    'Press Select B2:C4: the range is drawn and its total appears; Clear removes it; the line below shows the ids read back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'rangeApi',
      description: 'select({ top, left, bottom, right }), get() and clear().',
    },
    {
      kind: 'Event',
      name: 'war-range-change',
      description: 'Fires with the cells, sum and average.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
