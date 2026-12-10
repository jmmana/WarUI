import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f50.js';
import code from './_element/a12-f50.ts?raw';

export default {
  featureId: 'GRID-A12-F50',
  title: 'Highlight headers of selected cells',
  description:
    'The headers of the columns inside the selected range are marked.',
  expectedBehavior:
    'Drag over Qty and Price cells: both headers turn bold with a tint; the Item header stays plain.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet.highlightHeaders',
      description: 'Adds the class wg-range-head to those headers.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
