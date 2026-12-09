import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f06.js';
import code from './_element/a23-f06.ts?raw';

export default {
  featureId: 'GRID-A23-F06',
  title: 'aria-rowindex under row virtualization',
  description:
    'A grid with many rows draws a window of them and still numbers each one by its place in the whole set.',
  expectedBehavior:
    'Scroll down: the rows drawn keep their true aria-rowindex and aria-rowcount counts every row plus the header.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'rowData',
      description:
        'aria-rowcount follows the full data set; aria-rowindex is set on each drawn row.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
