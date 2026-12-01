import { createKanban, kanbanSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F09',
  title: 'Size the board vertically',
  description:
    'Choose fixed height, natural height, or the containing panel height.',
  expectedBehavior:
    'Fixed and fill-parent modes size the viewport and scroll the card area. Auto mode grows with the cards until the optional limit.',
  status: 'experimental',
  controls: [
    {
      name: 'mode',
      label: 'Height mode',
      type: 'select',
      default: 'fixed',
      options: [
        { value: 'fixed', label: 'Fixed' },
        { value: 'auto', label: 'Auto' },
        { value: 'fill-parent', label: 'Fill parent' },
      ],
    },
    {
      name: 'height',
      label: 'Board height (px)',
      type: 'number',
      default: 480,
      min: 100,
      max: 1000,
    },
    {
      name: 'max',
      label: 'Maximum height (px, 0 for none)',
      type: 'number',
      default: 0,
      min: 0,
      max: 1000,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'heightMode',
      type: '"fixed" | "auto" | "fill-parent"',
      description:
        'Fixed uses an explicit size. Auto fits content. Fill-parent requires a parent with a definite block size, such as a fixed grid track or a sized flex item.',
    },
    {
      kind: 'Property',
      name: 'height / maxHeight',
      type: 'number | string',
      description:
        'Accepts pixels as a number or a CSS length such as 60vh. The maximum caps the resulting height.',
    },
  ],
  sources: kanbanSources('board.heightMode = "fixed";\nboard.height = 480;'),
  render(target, values) {
    const panel = target.ownerDocument.createElement('div');
    panel.style.height = values.mode === 'fill-parent' ? '360px' : '';
    target.append(panel);
    const board = createKanban(panel);
    board.heightMode =
      values.mode === 'fill-parent' || values.mode === 'auto'
        ? values.mode
        : 'fixed';
    board.height = Number(values.height);
    board.maxHeight = Number(values.max) || undefined;
    board.cards = Array.from({ length: 36 }, (_, index) => ({
      id: String(index),
      title: `Task ${index + 1}`,
      columnId: index < 30 ? 'todo' : 'doing',
    }));
  },
} satisfies Example;
