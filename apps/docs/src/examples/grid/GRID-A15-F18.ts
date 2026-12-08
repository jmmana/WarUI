import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f18.js';
import code from './_element/a15-f18.ts?raw';

export default {
  featureId: 'GRID-A15-F18',
  title: 'Server validation error mapping',
  description: 'Errors returned by the server are shown on their cells.',
  expectedBehavior:
    'Save marks the cells the server rejected. Editing one clears its mark.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'validationApi.save',
      description:
        'Errors resolved as { errors } by the sender are mapped to cells.',
    },
    {
      kind: 'Method',
      name: 'validationApi.setServerErrors',
      description: 'Marks cells directly.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
