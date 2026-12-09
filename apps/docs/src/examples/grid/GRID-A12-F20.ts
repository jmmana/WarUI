import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f20.js';
import code from './_element/a12-f20.ts?raw';

export default {
  featureId: 'GRID-A12-F20',
  title: 'Range deletion',
  description:
    'Delete or Backspace clears the editable cells of the selected range and leaves the read-only ones.',
  expectedBehavior:
    'Select Qty and Price for three rows and press Delete: those cells empty while the Item column keeps its text.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet.clear',
      description:
        'Delete and Backspace clear the editable cells. On by default.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
