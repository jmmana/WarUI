import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f12.js';
import code from './_element/a22-f12.ts?raw';

export default {
  featureId: 'GRID-A22-F12',
  title: 'Custom toolbar items',
  description:
    'Add your own buttons to the toolbar. It wraps on narrow screens.',
  expectedBehavior: 'Export CSV and Reset appear after the built-in controls.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'toolbar.items',
      description: 'id, label and run(element).',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
