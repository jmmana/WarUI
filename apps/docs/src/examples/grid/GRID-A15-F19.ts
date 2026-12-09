import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f19.js';
import code from './_element/a15-f19.ts?raw';

export default {
  featureId: 'GRID-A15-F19',
  title: 'Save cancellation',
  description: 'Cancel a slow save; the unsent rows stay pending.',
  expectedBehavior:
    'Cancel stops the save. Rows already stored stay saved and the rest remain changed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'changesApi.save',
      description: 'Accepts an AbortSignal.',
    },
    {
      kind: 'Method',
      name: 'changesApi.cancelSave',
      description: 'Safe to call twice.',
    },
    {
      kind: 'Method',
      name: 'changesApi.getProgress',
      description: 'Done and total.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
