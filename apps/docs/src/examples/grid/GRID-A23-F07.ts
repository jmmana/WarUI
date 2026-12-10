import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f07.js';
import code from './_element/a23-f07.ts?raw';

export default {
  featureId: 'GRID-A23-F07',
  title: 'aria-colindex under column virtualization',
  description:
    'With columns virtualized, every drawn cell keeps its real column index and the grid reports the full column count.',
  expectedBehavior:
    'Scroll sideways: the cells drawn carry aria-colindex of their real place and aria-colcount stays at 40.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columnVirtualization',
      description: 'Draws only the columns in view; aria-colindex stays exact.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
