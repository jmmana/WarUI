import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a26-f06.js';
import code from './_element/a26-f06.ts?raw';

export default {
  featureId: 'GRID-A26-F06',
  title: 'Cross-grid selection synchronization',
  description: 'Only the selection is shared, matched by row id.',
  expectedBehavior:
    'Click a row: the same order is selected in the other grid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'syncGroup',
      description:
        'Grids with the same name mirror each other. Attribute sync-group.',
    },
    {
      kind: 'Property',
      name: 'syncOptions',
      description: 'selection, sort, filter and scroll; all on by default.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
