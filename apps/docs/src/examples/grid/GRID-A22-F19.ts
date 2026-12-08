import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f19.js';
import code from './_element/a22-f19.ts?raw';

export default {
  featureId: 'GRID-A22-F19',
  title: 'Status bar selection count and aggregates',
  description:
    'The number of selected rows and the sum and average of their numeric columns.',
  expectedBehavior:
    'Selecting two or more rows shows Quantity and Price totals.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'statusBar',
      description: 'The selected and aggregates panels.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
