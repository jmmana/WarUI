import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f12.js';
import code from './_element/a12-f12.ts?raw';

export default {
  featureId: 'GRID-A12-F12',
  title: 'Excel interop',
  description:
    'Copy puts the range on the clipboard as text and as an HTML table, so Excel keeps the cells.',
  expectedBehavior:
    'Select a range and press Ctrl+C, then paste into Excel: the values arrive as cells. Text with Excel CRLF rows and quotes pastes back in.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet.interop',
      description:
        'Adds text/html on copy and reads it on paste. On by default.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
