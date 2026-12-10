import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a23-f15.js';
import code from './_element/a23-f15.ts?raw';

export default {
  featureId: 'GRID-A23-F15',
  title: 'Accessible row grouping',
  description:
    'Group rows state whether they are open and at which level, so a screen reader can walk the groups.',
  expectedBehavior:
    'Open and close a group with Enter: the group row has aria-expanded and aria-level, and its toggle names the group.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'grouping',
      description:
        'groupBy and defaultExpanded; group rows carry aria-expanded and aria-level.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
