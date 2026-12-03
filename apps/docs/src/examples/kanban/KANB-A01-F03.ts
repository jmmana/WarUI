import { createKanban, kanbanSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F03',
  title: 'Distribute fluid column widths',
  description: 'Allocate the available width by each column’s flex weight.',
  expectedBehavior:
    'In fluid mode, columns fill the panel. Increasing the In Progress weight gives that column more space. Fixed mode restores the default pixel width.',
  status: 'experimental',
  controls: [
    {
      name: 'mode',
      label: 'Width mode',
      type: 'select',
      default: 'fluid',
      options: [
        { value: 'fluid', label: 'Fluid' },
        { value: 'fixed', label: 'Fixed' },
      ],
    },
    {
      name: 'weight',
      label: 'In Progress weight',
      type: 'number',
      default: 2,
      min: 1,
      max: 8,
    },
    {
      name: 'width',
      label: 'Panel width (px)',
      type: 'number',
      default: 720,
      min: 320,
      max: 1000,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'columnWidthMode',
      type: '"fixed" | "fluid"',
      description:
        'Fluid mode distributes the panel width after reserving column gaps.',
    },
    {
      kind: 'Property',
      name: 'columns[].flex',
      type: 'number',
      description:
        'Positive relative width. Missing and invalid weights resolve to 1.',
    },
  ],
  sources: kanbanSources(
    'board.columnWidthMode = "fluid";\nboard.columns = board.columns.map(column => column.id === "doing" ? { ...column, flex: 2 } : column);',
  ),
  render(target, values) {
    const board = createKanban(target);
    board.style.width = `min(100%, ${Number(values.width)}px)`;
    board.columnWidthMode = values.mode === 'fixed' ? 'fixed' : 'fluid';
    board.columns = [
      ...board.columns.map((column) =>
        column.id === 'doing'
          ? { ...column, flex: Number(values.weight) }
          : column,
      ),
      { id: 'review', title: 'Review' },
    ];
  },
} satisfies Example;
