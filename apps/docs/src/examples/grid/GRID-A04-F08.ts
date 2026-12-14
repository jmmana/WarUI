import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f08.js';
import code from './_element/a04-f08.ts?raw';

export default {
  featureId: 'GRID-A04-F08',
  title: 'Capability negotiation: server vs client operations',
  description:
    'Say which operations your server runs; the grid does not send the others.',
  expectedBehavior:
    'The request log shows the sort sent to the server, and an empty filter: the server runs only sorting, and a note says filters apply to the loaded rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'serverData.operations',
      description:
        '{ sort, filter } set to false for what the server does not run.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
