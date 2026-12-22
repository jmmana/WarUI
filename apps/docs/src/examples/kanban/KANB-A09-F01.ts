import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A09-F01',
  title: 'Add, rename and delete cards and columns',
  description: 'Quick-add at the end of a column and edit titles in place.',
  expectedBehavior:
    'Add card opens an input; Enter saves and keeps it open. The pencil or F2 renames, the cross or Delete removes. Every change can be cancelled by the app.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'editable',
      type: 'boolean',
      description: 'Shows the add, rename and delete controls.',
    },
    {
      kind: 'Event',
      name: 'war-card-add',
      type: 'KanbanCardAddDetail',
      description: 'Cancelable; replace detail.card to set your own id.',
    },
    {
      kind: 'Event',
      name: 'war-card-delete',
      type: 'KanbanCardDeleteDetail',
      description: 'Cancelable.',
    },
    {
      kind: 'Event',
      name: 'war-column-delete',
      type: 'KanbanColumnChangeDetail',
      description: 'Cancelable; deletes the column and its cards.',
    },
  ],
  sources: workSources('board.editable = true;'),
  render(target) {
    createWorkBoard(target, { editable: true });
  },
} satisfies Example;
