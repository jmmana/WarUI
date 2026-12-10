import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f20.js';
import code from './_element/a23-f20.ts?raw';

export default {
  featureId: 'GRID-A23-F20',
  title: 'Keyboard alternative for column reordering',
  description:
    'Alt+Shift+Arrow on a header moves the column, speaks the new place and keeps the focus on it.',
  expectedBehavior:
    'Focus the Name header and press Alt+Shift+ArrowRight: Name moves after Age and a live region says Name moved to position 2 of 3.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'access.moveColumns',
      description: 'Alt+Shift+ArrowLeft and ArrowRight on a header.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
