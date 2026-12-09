import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f03.js';
import code from './_element/a22-f03.ts?raw';

export default {
  featureId: 'GRID-A22-F03',
  title: 'Cell context menu',
  description: 'A menu on the cells, with Copy built in.',
  expectedBehavior: 'Right click a cell, or focus it and press Shift+F10.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'contextMenu',
      description: '(cell, defaults) => items',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
