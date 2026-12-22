import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A02-F14',
  title: 'Collapse and reorder columns',
  description: 'Fold columns away and change their order.',
  expectedBehavior:
    'The arrow collapses a column to its title. Drag a header, or focus its handle and use the left and right arrow keys, to reorder.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'collapsible',
      type: 'boolean',
      description: 'Shows a collapse button on each column.',
    },
    {
      kind: 'Property',
      name: 'collapsedColumnIds',
      type: 'readonly string[]',
      description: 'The collapsed columns.',
    },
    {
      kind: 'Event',
      name: 'war-column-toggle',
      type: 'CustomEvent',
      description: 'Cancelable.',
    },
    {
      kind: 'Event',
      name: 'war-column-move',
      type: 'KanbanColumnChangeDetail',
      description: 'Cancelable.',
    },
  ],
  sources: workSources('board.collapsible = true;\nboard.reorderable = true;'),
  render(target) {
    createWorkBoard(target, {
      collapsible: true,
      reorderable: true,
      collapsedColumnIds: ['done'],
    });
  },
} satisfies Example;
