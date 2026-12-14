import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f04.js';
import code from './_element/a12-f04.ts?raw';

export default {
  featureId: 'GRID-A12-F04',
  title: 'Header and select-all range selection',
  description:
    'Ctrl+click a header to select its whole column, Shift to extend, Ctrl+A to select every cell.',
  expectedBehavior:
    'Ctrl+click Qty: every Qty cell is selected and the total shows. Ctrl+Shift+click Price adds the next column. Ctrl+A selects the whole grid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet.headerSelect',
      description:
        'Ctrl/Cmd+click on a header selects the column. On by default.',
    },
    {
      kind: 'Property',
      name: 'spreadsheet.selectAll',
      description: 'Ctrl/Cmd+A selects every cell.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
