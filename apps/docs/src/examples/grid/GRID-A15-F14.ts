import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f14.js';
import code from './_element/a15-f14.ts?raw';

export default {
  featureId: 'GRID-A15-F14',
  title: 'Undo and redo history',
  description: 'Every edit, addition and deletion can be undone.',
  expectedBehavior:
    'Ctrl/Cmd+Z undoes, Ctrl+Y or Shift+Cmd+Z redoes. A new edit clears the redo stack.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'changesApi.undo / redo',
      description: 'Also on the keyboard.',
    },
    {
      kind: 'Property',
      name: 'changes.onHistoryChange',
      description: 'Stack sizes.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
