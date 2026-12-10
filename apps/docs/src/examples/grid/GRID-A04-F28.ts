import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f28.js';
import code from './_element/a04-f28.ts?raw';

export default {
  featureId: 'GRID-A04-F28',
  title: 'Retain prior rows during remote refresh',
  description:
    'While the next page loads, the rows in view stay and dim instead of being replaced by a blank message.',
  expectedBehavior:
    'Go to the next page: the old rows stay visible, dimmed, with a message at the top until the new rows arrive.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'serverData.retainRows',
      description: 'Keeps the rows in view while loading.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
