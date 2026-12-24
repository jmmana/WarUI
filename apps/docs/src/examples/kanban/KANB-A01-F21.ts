import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

const columns = [
  { id: 'todo', title: 'To Do' },
  {
    id: 'dev',
    title: 'Development',
    children: [
      { id: 'doing', title: 'Doing' },
      { id: 'done', title: 'Ready for review' },
    ],
  },
];

export default {
  featureId: 'KANB-A01-F21',
  title: 'Sticky group headers and group collapse',
  description:
    'Keep two tiers of headers in view and collapse a whole group into one rail.',
  expectedBehavior:
    'Both headers stay at the top while scrolling; collapsing the group shows the total.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'stickyColumnHeaders',
      type: 'boolean',
      description: 'Stacks the group header over the column headers.',
    },
    {
      kind: 'Property',
      name: 'collapsible',
      type: 'boolean',
      description: 'Adds the collapse buttons, also to groups.',
    },
    {
      kind: 'Method',
      name: 'collapseColumn(id)',
      type: 'void',
      description: 'Takes the id of a group too.',
    },
    {
      kind: 'Event',
      name: 'war-column-toggle',
      type: '{ columnId, collapsed }',
      description: 'Cancelable.',
    },
  ],
  sources: workSources(
    "board.collapsible = true;\nboard.stickyColumnHeaders = true;\nboard.scrollMode = 'board';",
  ),
  render(target) {
    createWorkBoard(target, {
      columns,
      collapsible: true,
      stickyColumnHeaders: true,
      scrollMode: 'board',
      heightMode: 'fixed',
      height: 240,
    });
  },
} satisfies Example;
