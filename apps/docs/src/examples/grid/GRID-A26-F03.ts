import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a26-f03.js';
import code from './_element/a26-f03.ts?raw';

export default {
  featureId: 'GRID-A26-F03',
  title: 'Cancelable before-events',
  description: 'An edit can be refused before it is written.',
  expectedBehavior:
    'Edit a total to a negative number: the old value stays and the message explains why.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Event',
      name: 'war-before-cell-edit',
      description: 'Cancelable. rowId, columnId, oldValue and newValue.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
