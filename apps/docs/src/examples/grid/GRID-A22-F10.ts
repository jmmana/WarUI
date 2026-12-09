import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f10.js';
import code from './_element/a22-f10.ts?raw';

export default {
  featureId: 'GRID-A22-F10',
  title: 'Density toggle',
  description: 'Switch between compact, standard and comfortable rows.',
  expectedBehavior: 'Changing the selector changes the row height.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'toolbar.density',
      description: 'Adds the selector.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
