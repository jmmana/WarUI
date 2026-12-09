import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f14.js';
import code from './_element/a22-f14.ts?raw';

export default {
  featureId: 'GRID-A22-F14',
  title: 'Columns tool panel',
  description:
    'A sidebar panel searches, shows, hides, reorders and groups by columns.',
  expectedBehavior:
    'The check boxes show and hide columns, the arrows move them and the group button adds the column to the row groups, in order. A chip removes its group.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'sideBar.panels',
      description: 'Include columns.',
    },
    {
      kind: 'Property',
      name: 'sideBar.columnsPanel',
      description: 'suppressSearch, suppressSelectAll and suppressRowGroups.',
    },
    {
      kind: 'Property',
      name: 'columns[].groupable',
      description: 'false keeps a column out of the row groups.',
    },
    {
      kind: 'Property',
      name: 'groupingApi',
      description: 'setGroupBy and getGroupBy.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
