import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f16.js';
import code from './_element/a23-f16.ts?raw';

export default {
  featureId: 'GRID-A23-F16',
  title: 'Multi-level column group headers',
  description:
    'Column groups draw a band of headers above the columns, and each band can open and close.',
  expectedBehavior:
    'Press the toggle of a group header: the columns of that group hide and aria-expanded changes on the toggle.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columnGroups',
      description: 'Options per group path: collapsible, collapsed.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
