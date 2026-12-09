import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a26-f05.js';
import code from './_element/a26-f05.ts?raw';

export default {
  featureId: 'GRID-A26-F05',
  title: 'Cross-grid scroll synchronization',
  description: 'Only scrolling is shared.',
  expectedBehavior: 'Scroll one grid: the other scrolls with it.',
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
