import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f21.js';
import code from './_element/a04-f21.ts?raw';

export default {
  featureId: 'GRID-A04-F21',
  title: 'Selection across unloaded rows',
  description:
    'Selected rows are kept by id, so rows in blocks that are not in memory stay selected.',
  expectedBehavior:
    'Select a row, scroll far away and come back: it is still selected, and the count counts rows that are not loaded. Select all keeps the rows you take out.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'api.selectRows(ids)',
      description: 'Selects by id, loaded or not.',
    },
    {
      kind: 'Property',
      name: 'api.getSelection()',
      description: 'ids, or inclusive false with the except list.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
