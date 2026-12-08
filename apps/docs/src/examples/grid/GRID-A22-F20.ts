import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f20.js';
import code from './_element/a22-f20.ts?raw';

export default {
  featureId: 'GRID-A22-F20',
  title: 'Custom status bar panels',
  description: 'Add your own text to the status bar.',
  expectedBehavior:
    'The last panel shows the total stock value and follows edits.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'statusBar.custom',
      description: 'id and text(element), read again on every change.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
