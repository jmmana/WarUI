import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A07-F06',
  title: 'Controls inside a card',
  description: 'Enter a card to reach its own buttons.',
  expectedBehavior:
    'Focus a card and press F2: its buttons take Tab. Escape returns to the card.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'keyboard',
      type: 'KanbanKeyboardOptions',
      description: "interiorFocusKey: 'F2' or 'Enter'.",
    },
  ],
  sources: workSources(
    "Object.assign(board, { editable: true, keyboard: { interiorFocusKey: 'F2' } });",
  ),
  render(target) {
    createWorkBoard(target, {
      editable: true,
      keyboard: { interiorFocusKey: 'F2' },
    });
  },
} satisfies Example;
