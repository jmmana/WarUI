import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f01.js';
import code from './_element/a22-f01.ts?raw';

export default {
  featureId: 'GRID-A22-F01',
  title: 'Column header menu: built-in actions',
  description: 'Sort, hide and show columns from a menu on each header.',
  expectedBehavior: 'Right click a header, or focus it and press Shift+F10.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'headerMenu',
      description: 'true for the built-in items.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
