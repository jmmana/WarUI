import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f09.js';
import code from './_element/a04-f09.ts?raw';

export default {
  featureId: 'GRID-A04-F09',
  title: 'Server-side sorting',
  description:
    'Header clicks send the sort to the server, which returns the page in that order.',
  expectedBehavior:
    'Click Total: a loading message appears and the rows come back sorted, from page 1.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'serverData',
      description: 'load, pageSize and debounceMs.',
    },
    {
      kind: 'Event',
      name: 'war-server-state-change',
      description: 'Loading, error, page and total.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
