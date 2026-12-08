import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f02.js';
import code from './_element/a22-f02.ts?raw';

export default {
  featureId: 'GRID-A22-F02',
  title: 'Customizing header menu items',
  description: 'Add, remove or reorder the header menu items per column.',
  expectedBehavior:
    'The Quantity menu ends with an own item; the SKU menu cannot hide the column.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'headerMenu',
      description: '(columnId, defaults) => items',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
