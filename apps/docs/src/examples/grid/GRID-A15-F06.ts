import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f06.js';
import code from './_element/a15-f06.ts?raw';

export default {
  featureId: 'GRID-A15-F06',
  title: 'Asynchronous validators with pending state',
  description:
    'A validator can return a promise. The cell shows a pending state, and a newer edit supersedes the older check.',
  expectedBehavior:
    'Editing a SKU dims the cell while it is checked. SKU-TAKEN is refused after the delay.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'validation.validators',
      description:
        'Per column; may return a promise and receives an AbortSignal.',
    },
    {
      kind: 'Method',
      name: 'validationApi.isPending',
      description: 'True while a cell is being checked.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
