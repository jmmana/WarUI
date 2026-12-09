import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f17.js';
import code from './_element/a15-f17.ts?raw';

export default {
  featureId: 'GRID-A15-F17',
  title: 'Optimistic updates with rollback',
  description: 'Edits show at once and revert when the server refuses them.',
  expectedBehavior:
    'The cell is marked while saving. With the checkbox on, the value returns to the last confirmed one with a notice.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'changes.sync.mode',
      description: 'auto saves each edit.',
    },
    {
      kind: 'Property',
      name: 'changes.sync.onFailure',
      description: 'rollback or keep.',
    },
    {
      kind: 'Method',
      name: 'changesApi.getRowSyncState',
      description: 'pending, synced, failed or conflict.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
