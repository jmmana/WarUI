import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a26-f07.js';
import code from './_element/a26-f07.ts?raw';

export default {
  featureId: 'GRID-A26-F07',
  title: 'Cross-grid filter synchronization',
  description: 'Only the filters are shared.',
  expectedBehavior: 'Type in a filter box: both grids show the same customers.',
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
