import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f03.js';
import code from './_element/a04-f03.ts?raw';

export default {
  featureId: 'GRID-A04-F03',
  title: 'Loading placeholder rows',
  description:
    'The scrollbar covers 100,000 server rows; blocks load as they come into view.',
  expectedBehavior:
    'Drag the scrollbar far down: placeholder rows appear, then the orders of that position.',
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
