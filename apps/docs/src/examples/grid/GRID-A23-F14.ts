import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f14.js';
import code from './_element/a23-f14.ts?raw';

export default {
  featureId: 'GRID-A23-F14',
  title: 'Treegrid pattern for hierarchical data',
  description:
    'Hierarchical data uses role treegrid with level, set size, position and expanded state on every row.',
  expectedBehavior:
    'Open a node with the arrow right key or the toggle: aria-expanded changes and the children appear one level deeper.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'treeData',
      description:
        'getParentId and defaultExpandedLevel build the tree; the role becomes treegrid.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
