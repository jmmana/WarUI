import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f20.js';
import code from './_element/a04-f20.ts?raw';

export default {
  featureId: 'GRID-A04-F20',
  title: 'Out-of-order response handling',
  description:
    'A newer request aborts the older one, so a late answer never replaces fresh rows.',
  expectedBehavior:
    'Type "l", wait a moment and add "y": the slow answer for "l" is ignored. The button shows the error and its retry.',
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
