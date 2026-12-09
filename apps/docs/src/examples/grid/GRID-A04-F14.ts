import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f14.js';
import code from './_element/a04-f14.ts?raw';

export default {
  featureId: 'GRID-A04-F14',
  title: 'Cache invalidation and refresh',
  description:
    'The server pushes changed and new rows into the grid without a reload.',
  expectedBehavior:
    'Totals of the first orders change every second and a new order appears on top every few seconds.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'serverData',
      description:
        'load, mode, blockSize, maxCachedBlocks, addAt, subscribe, flushMs.',
    },
    {
      kind: 'Event',
      name: 'war-server-state-change',
      description: 'Loading, error, total and rows in memory.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
