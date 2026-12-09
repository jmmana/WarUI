import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a08-f15.js';
import code from './_element/a08-f15.ts?raw';

export default {
  featureId: 'GRID-A08-F15',
  title: 'Multi-Level Grouped Headers',
  description:
    'Columns list their groups from the outermost in, and a group can be collapsed to a summary column.',
  expectedBehavior:
    'Press the button on Q1 or Q2 (or Alt+Left and Alt+Right on a header): months give way to the quarter total and back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columns[].group',
      description: 'A name, or a path of names from the outermost group.',
    },
    {
      kind: 'Property',
      name: 'columns[].groupShow',
      description: 'open or closed: when the column is visible.',
    },
    {
      kind: 'Property',
      name: 'columnGroups',
      description: 'collapsible and collapsed by group path.',
    },
    {
      kind: 'Method',
      name: 'toggleColumnGroup(key, collapsed?)',
      description: 'Also reported by war-column-group-change.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
