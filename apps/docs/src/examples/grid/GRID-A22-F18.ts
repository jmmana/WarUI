import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f18.js';
import code from './_element/a22-f18.ts?raw';

export default {
  featureId: 'GRID-A22-F18',
  title: 'Status bar with row counts',
  description: 'Total and filtered row counts under the grid.',
  expectedBehavior: 'Searching changes the count to shown of total.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'statusBar',
      description: 'true or { panels, custom, texts }.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
