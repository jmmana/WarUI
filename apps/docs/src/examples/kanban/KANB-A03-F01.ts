import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A03-F01',
  title: 'Group cards in swimlanes',
  description: 'Rows grouped by any card field, each with a count.',
  expectedBehavior:
    'Cards are grouped by priority. A lane heading collapses its row; dragging to another lane changes the field.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'swimlaneField',
      type: 'string',
      description: 'Card field that groups the rows.',
    },
    {
      kind: 'Property',
      name: 'swimlanes',
      type: 'KanbanSwimlane[]',
      description: 'Optional order and titles of the lanes.',
    },
  ],
  sources: workSources(
    'board.swimlaneField = "priority";\nboard.swimlanes = [{ id: "High", title: "High" }, { id: "Low", title: "Low" }];',
  ),
  render(target) {
    createWorkBoard(target, {
      swimlaneField: 'priority',
      swimlanes: [
        { id: 'High', title: 'High priority' },
        { id: 'Low', title: 'Low priority' },
      ],
      reorderable: true,
    });
  },
} satisfies Example;
