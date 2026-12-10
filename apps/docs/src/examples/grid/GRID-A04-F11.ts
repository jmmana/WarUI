import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a04-f11.js';
import code from './_element/a04-f11.ts?raw';

export default {
  featureId: 'GRID-A04-F11',
  title: 'Remote filtering limitations explained',
  description:
    'When the server does not filter, a note under the grid tells users the filter only covers loaded rows.',
  expectedBehavior:
    'A note under the table reads: Filters apply to the rows loaded, not to the whole data set. You can set your own text.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'serverData.notes',
      description: 'Your own text for the note of sort or filter.',
    },
    {
      kind: 'Property',
      name: 'serverData.operations',
      description: 'filter: false shows the note.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
