import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f22.js';
import code from './_element/a04-f22.ts?raw';

export default {
  featureId: 'GRID-A04-F22',
  title: 'Delta streaming (add, update, remove)',
  description:
    'A stream pushes new, changed and deleted rows, and the grid applies them without a reload.',
  expectedBehavior:
    'Every second one order changes its total, one is added at the top and one removed; the rows move in place.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'serverData.subscribe',
      description: 'Receives push(change) with add, update and remove.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
