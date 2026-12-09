import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/ug-218.js';
import code from './_element/ug-218.ts?raw';

export default {
  featureId: 'GRID-UG-218-F01',
  title: 'Empty base layer',
  description: 'A short grid is ruled down to its bottom.',
  expectedBehavior:
    'Three rows are followed by empty ruled rows to the bottom of the grid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'emptyRows',
      description: 'Attribute empty-rows.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
