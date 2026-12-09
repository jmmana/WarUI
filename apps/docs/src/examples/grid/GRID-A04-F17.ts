import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f17.js';
import code from './_element/a04-f17.ts?raw';

export default {
  featureId: 'GRID-A04-F17',
  title: 'Concurrency limit and request backpressure',
  description:
    'At most two requests run at once; the others wait and leave the queue when scrolled away.',
  expectedBehavior:
    'Scroll quickly down the list: the diagnostics show never more than 2 running, and cancelled requests grow instead of overloading the server.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'serverData.maxConcurrent',
      description: 'Requests running at once.',
    },
    {
      kind: 'Property',
      name: 'serverData.diagnostics',
      description: 'Shows the counters.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
