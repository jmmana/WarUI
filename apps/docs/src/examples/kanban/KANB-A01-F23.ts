import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F23',
  title: 'Scroll to a column and snap',
  description:
    'Bring a column into view and let scrolling settle on column edges.',
  expectedBehavior:
    'The button scrolls to Done; a manual scroll settles on a column.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'scrollToColumn(id, { align, expand, focus, behavior })',
      type: 'Promise<void>',
      description: 'Rejects for an unknown id.',
    },
    {
      kind: 'Property',
      name: 'snapToColumns',
      type: 'boolean',
      description: 'CSS scroll snapping.',
    },
    {
      kind: 'Property',
      name: 'scrollBehavior',
      type: "'smooth' | 'instant'",
      description: 'Instant when reduced motion is preferred.',
    },
  ],
  sources: workSources(
    "board.snapToColumns = true;\nawait board.scrollToColumn('done', { align: 'end', focus: true });",
  ),
  render(target) {
    const board = createWorkBoard(target, {
      columnWidth: 420,
      snapToColumns: true,
    });
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Go to Done';
    button.addEventListener(
      'click',
      () => void board.scrollToColumn('done', { align: 'end' }),
    );
    target.prepend(button);
  },
} satisfies Example;
