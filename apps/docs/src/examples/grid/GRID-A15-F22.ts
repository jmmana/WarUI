import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f22.js';
import code from './_element/a15-f22.ts?raw';

export default {
  featureId: 'GRID-A15-F22',
  title: 'Conflict resolution',
  description: 'Choose per field which value wins, then save again.',
  expectedBehavior:
    'Save, then Review conflict: pick Mine or Theirs per field. Fields changed on one side only are already merged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'changesApi.resolveConflict',
      description: 'mine, theirs or per field.',
    },
    {
      kind: 'Property',
      name: 'changes.sync.autoMerge',
      description: 'Merge changes that do not overlap.',
    },
    {
      kind: 'Property',
      name: 'changes.sync.resolver',
      description: 'Resolve without UI.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
