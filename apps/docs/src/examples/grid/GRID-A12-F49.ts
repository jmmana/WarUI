import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f49.js';
import code from './_element/a12-f49.ts?raw';

export default {
  featureId: 'GRID-A12-F49',
  title: 'Excel-style selection marquee',
  description:
    'One outline is drawn around the whole selected range instead of tinting every cell.',
  expectedBehavior:
    'Drag over Qty and Price cells: a single border surrounds the range.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet.marquee',
      description:
        'Adds the classes wg-range-edge-top, bottom, start and end to the edge cells.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
