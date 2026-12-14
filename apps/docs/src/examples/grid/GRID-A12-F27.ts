import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f27.js';
import code from './_element/a12-f27.ts?raw';

export default {
  featureId: 'GRID-A12-F27',
  title: 'Range announcements',
  description:
    'The size of the selected range is spoken in a polite live region.',
  expectedBehavior:
    'Shift+ArrowDown on a cell: a live region says how many rows, columns and cells are selected and where the range starts and ends.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet.announce',
      description: 'Speaks the range after each change.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
