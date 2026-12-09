import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f23.js';
import code from './_element/a04-f23.ts?raw';

export default {
  featureId: 'GRID-A04-F23',
  title: 'Stream batching, coalescing and backpressure',
  description:
    'Pushes are applied together; many updates of one row keep only the last, and a flood makes the grid load again.',
  expectedBehavior:
    'A burst of 500 pushes is applied in a few batches. Over 100 pending pushes the grid reloads instead of replaying them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'serverData.flushMs',
      description: 'Pushes are applied together after this time.',
    },
    {
      kind: 'Property',
      name: 'serverData.maxPending',
      description:
        'More pushes than this between flushes make the grid load again.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
