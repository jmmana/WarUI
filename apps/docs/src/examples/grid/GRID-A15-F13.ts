import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a15-f13.js';
import code from './_element/a15-f13.ts?raw';

export default {
  featureId: 'GRID-A15-F13',
  title: 'Change tracking and batch transactions',
  description:
    'Review added, updated and deleted rows before keeping or discarding them.',
  expectedBehavior:
    'Edits mark cells and count in the badge. Discard all restores values, order and deleted rows.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Property', name: 'changes', description: 'Turns tracking on.' },
    {
      kind: 'Method',
      name: 'changesApi.getPendingChanges',
      description: 'Original and current value per field.',
    },
    {
      kind: 'Method',
      name: 'changesApi.rollbackTransaction',
      description: 'Back to the confirmed rows.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
