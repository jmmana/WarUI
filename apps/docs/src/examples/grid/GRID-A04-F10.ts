import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f10.js';
import code from './_element/a04-f10.ts?raw';

export default {
  featureId: 'GRID-A04-F10',
  title: 'Server-side filtering',
  description:
    'Column filters and the search box are sent to the server, which returns the matching page.',
  expectedBehavior:
    'Type in a filter: after a short pause one request is sent and the pager shows the new total.',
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
