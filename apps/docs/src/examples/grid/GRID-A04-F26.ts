import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f26.js';
import code from './_element/a04-f26.ts?raw';

export default {
  featureId: 'GRID-A04-F26',
  title: 'Remote request lifecycle diagnostics panel',
  description:
    'A small panel counts the requests: sent, running, failed, cancelled and the time of the last one.',
  expectedBehavior:
    'Change pages quickly: the counters grow, running returns to 0 and the last request time updates.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'serverData.diagnostics',
      description: 'Shows the panel under the grid.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
