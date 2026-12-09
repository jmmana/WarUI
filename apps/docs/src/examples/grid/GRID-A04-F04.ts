import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f04.js';
import code from './_element/a04-f04.ts?raw';

export default {
  featureId: 'GRID-A04-F04',
  title: 'Infinite scroll blocks with unknown total',
  description:
    'The next block is appended while scrolling, until a short block ends the list.',
  expectedBehavior:
    'Scroll to the bottom: more orders are appended, up to 230.',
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
