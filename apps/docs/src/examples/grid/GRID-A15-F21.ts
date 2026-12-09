import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f21.js';
import code from './_element/a15-f21.ts?raw';

export default {
  featureId: 'GRID-A15-F21',
  title: 'Server conflict detection',
  description:
    'Two users edit the same row; the second save does not overwrite the first.',
  expectedBehavior:
    'Edit row 1 in both grids and save both: the second shows a conflict. With concurrency none the last write wins.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'changes.sync.versionField',
      description: 'Sent with each update.',
    },
    {
      kind: 'Property',
      name: 'changes.sync.concurrency',
      description: 'version or none.',
    },
    {
      kind: 'Method',
      name: 'changesApi.getConflicts',
      description: 'Base, local and server values.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
