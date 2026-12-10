import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f13.js';
import code from './_element/a12-f13.ts?raw';

export default {
  featureId: 'GRID-A12-F13',
  title: 'Google Sheets interop',
  description:
    'A table copied from Google Sheets pastes as cells, even when only its HTML reaches the grid.',
  expectedBehavior:
    'Copy cells in Google Sheets and press Ctrl+V on a cell: the block fills the grid from that cell. Markup in cells is never kept.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet.interop',
      description: 'Reads the first HTML table when no plain text is sent.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
