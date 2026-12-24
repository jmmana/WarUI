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
  featureId: 'KANB-A01-F20',
  title: 'Nested sub-columns',
  description: 'Split a stage into sub-columns under one shared header.',
  expectedBehavior:
    'Development spans Doing and Ready for review and counts their cards.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columns[].children',
      type: 'KanbanColumn[]',
      description: 'Sub-columns; only they hold cards.',
    },
    {
      kind: 'Property',
      name: 'groupHeaderTemplate',
      type: '(context) => TemplateResult',
      description:
        'Header of a column with sub-columns; context.columnPath names it.',
    },
    {
      kind: 'Property',
      name: 'maxNestingDepth',
      type: 'number',
      description: 'Levels drawn (2).',
    },
  ],
  sources: workSources(
    "board.columns = [{ id: 'dev', title: 'Development', children: [{ id: 'doing', title: 'Doing' }] }];",
  ),
  render(target) {
    createWorkBoard(target, { columns });
  },
} satisfies Example;
