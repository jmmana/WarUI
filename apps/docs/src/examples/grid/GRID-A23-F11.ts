import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f11.js';
import code from './_element/a23-f11.ts?raw';

export default {
  featureId: 'GRID-A23-F11',
  title: 'Loading and busy state',
  description:
    'While the data loads the grid is marked aria-busy and announces Loading and Loaded.',
  expectedBehavior:
    'Press Reload: aria-busy turns true, the live region says Loading, and Loaded when the rows are back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'access.announceBusy',
      description: 'Speaks Loading and Loaded when aria-busy changes.',
    },
    {
      kind: 'Property',
      name: 'serverData',
      description: 'Rows loaded on demand.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
