import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f10.js';
import code from './_element/a12-f10.ts?raw';

export default {
  featureId: 'GRID-A12-F10',
  title: 'Paste and paste-to-range',
  description:
    'Select cells like in a spreadsheet, copy and paste them, fill and clear.',
  expectedBehavior:
    'Drag over Qty and Price: the count, sum and average appear. Ctrl/Cmd+C copies, Ctrl/Cmd+V pastes, Ctrl/Cmd+D fills down and Delete clears.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet',
      description: 'true, or paste, fill, clear and summary.',
    },
    {
      kind: 'Event',
      name: 'war-range-change',
      description: 'Rows, columns, cell count, sum and average.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
