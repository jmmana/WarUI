import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f10.js';
import code from './_element/a23-f10.ts?raw';

export default {
  featureId: 'GRID-A23-F10',
  title: 'Selection state and selection announcements',
  description:
    'Selected rows are exposed as aria-selected and the grid speaks how many rows are selected.',
  expectedBehavior:
    'Select rows with Space or the mouse: a live region says 1 row selected, 2 rows selected, and Selection cleared when none is left.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'access.announceSelection',
      description: 'Speaks the selection count after each change.',
    },
    {
      kind: 'Property',
      name: 'selectionMode',
      description: 'multiple allows several rows.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
