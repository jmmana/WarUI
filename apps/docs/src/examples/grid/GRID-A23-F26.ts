import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f26.js';
import code from './_element/a23-f26.ts?raw';

export default {
  featureId: 'GRID-A23-F26',
  title: 'Target size, zoom and reflow',
  description:
    'Cells and header buttons keep a minimum target size of 24 or 44 pixels.',
  expectedBehavior:
    'With the large target size every cell and header is at least 44 pixels tall and wide; the grid still scrolls at 400 % zoom.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'access.targetSize',
      description: 'default, minimum (24 px) or large (44 px).',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
