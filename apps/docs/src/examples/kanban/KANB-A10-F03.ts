import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A10-F03',
  title: 'Select and move several cards',
  description:
    'Select with checkboxes, Ctrl or Cmd click, Shift click or the keyboard.',
  expectedBehavior:
    'Select two cards, then drag one of them or use Move to. Escape clears the selection.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'selectionMode',
      type: '"none" | "multiple"',
      description: 'Turns selection on.',
    },
    {
      kind: 'Property',
      name: 'selectedIds',
      type: 'readonly string[]',
      description: 'The selected cards.',
    },
    {
      kind: 'Event',
      name: 'war-selection-change',
      type: 'CustomEvent',
      description: 'Carries detail.selectedIds.',
    },
  ],
  sources: workSources(
    'board.selectionMode = "multiple";\nboard.reorderable = true;',
  ),
  render(target) {
    createWorkBoard(target, { selectionMode: 'multiple', reorderable: true });
  },
} satisfies Example;
