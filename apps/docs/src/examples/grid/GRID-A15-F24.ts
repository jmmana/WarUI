import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f24.js';
import code from './_element/a15-f24.ts?raw';

export default {
  featureId: 'GRID-A15-F24',
  title: 'Undo across saved changes',
  description: 'Undoing saved data sends a compensating update.',
  expectedBehavior:
    'Save the increase, then Undo: a confirmation explains the update. After a remote change the undo is blocked.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'changes.sync.undoSaved',
      description: 'off, on or confirm.',
    },
    {
      kind: 'Property',
      name: 'changes.onUndoBlocked',
      description: 'Why the undo was refused.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
