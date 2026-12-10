import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a12-f41.js';
import code from './_element/a12-f41.ts?raw';

export default {
  featureId: 'GRID-A12-F41',
  title: 'Tunable auto-scroll during drag selection',
  description:
    'While you drag a range near the edge, the grid scrolls by the amount you choose.',
  expectedBehavior:
    'Start a drag in the first rows and move the pointer to the bottom edge: the grid scrolls 24 pixels per move and the range grows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'spreadsheet.autoScroll',
      description: 'true or { edge, speed } in pixels.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
