import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a06-f02.js';
import code from './_element/a06-f02.ts?raw';

export default {
  featureId: 'GRID-A06-F02',
  title: 'Column virtualization',
  description:
    'A grid with 500 columns draws only the ones in view, plus the pinned and the active column.',
  expectedBehavior:
    'Scrolling sideways draws new columns while the station column stays. Arrow keys and End reach every column.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columnVirtualization',
      description: 'true, or { overscan } columns drawn beyond each edge.',
    },
    {
      kind: 'Attribute',
      name: 'column-virtualization',
      description: 'Turns it on in HTML.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
