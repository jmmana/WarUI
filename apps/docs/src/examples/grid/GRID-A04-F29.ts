import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f29.js';
import code from './_element/a04-f29.ts?raw';

export default {
  featureId: 'GRID-A04-F29',
  title: 'Rolling stream buffer',
  description: 'A live feed keeps only the newest rows in memory.',
  expectedBehavior:
    'New rows arrive at the bottom every second; the list never holds more than 30 rows, and the oldest ones go.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'serverData.rollingBuffer',
      description: 'Rows kept in infinite mode.',
    },
    {
      kind: 'Property',
      name: 'serverData.addAt',
      description: 'end adds pushed rows at the bottom.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
