import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F14',
  title: 'Lanes',
  description: 'Cross swimlanes with the keyboard.',
  expectedBehavior:
    'Arrow Down at the end of a lane goes to the next one; Ctrl+Arrow jumps lanes. Collapsed lanes are skipped and announced.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'swimlaneField',
      type: 'string',
      description: 'Field that splits the board into lanes.',
    },
    {
      kind: 'Event',
      name: 'war-card-move',
      type: '{ fromLaneId, toLaneId }',
      description: 'Both lanes of a move.',
    },
  ],
  sources: workSources(
    "Object.assign(board, { reorderable: true, swimlaneField: 'priority' });",
  ),
  render(target) {
    createWorkBoard(target, { reorderable: true, swimlaneField: 'priority' });
  },
} satisfies Example;
