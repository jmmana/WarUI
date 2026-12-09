import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a26-f04.js';
import code from './_element/a26-f04.ts?raw';

export default {
  featureId: 'GRID-A26-F04',
  title: 'Grid sync groups',
  description: 'Two grids in one group mirror each other.',
  expectedBehavior:
    'Select, sort, filter or scroll one grid: the other follows.',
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
