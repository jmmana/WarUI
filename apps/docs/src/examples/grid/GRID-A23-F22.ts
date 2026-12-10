import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f22.js';
import code from './_element/a23-f22.ts?raw';

export default {
  featureId: 'GRID-A23-F22',
  title: 'Keyboard column resizing',
  description: 'Columns can be resized without a pointer from the header cell.',
  expectedBehavior:
    'Focus a header and press Shift+ArrowRight or Shift+ArrowLeft: the column grows or shrinks by 16 pixels.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columns[].width',
      description: 'Width of the column in pixels.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
