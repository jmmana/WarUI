import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f15.js';
import code from './_element/a15-f15.ts?raw';

export default {
  featureId: 'GRID-A15-F15',
  title: 'History grouping and limits',
  description:
    'A bulk action or a paste is one undo step, and the history is capped.',
  expectedBehavior:
    'One undo reverts the whole price increase. Past five steps the oldest are dropped.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'changesApi.beginHistoryGroup',
      description: 'Groups the operations that follow.',
    },
    {
      kind: 'Property',
      name: 'changes.maxSteps',
      description: 'Most steps kept.',
    },
    {
      kind: 'Property',
      name: 'changes.maxMemoryKb',
      description: 'Approximate size cap.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
