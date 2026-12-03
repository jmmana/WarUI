import { createKanban, kanbanSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

const columns = [
  { id: 'todo', title: 'Ideas', width: 180 },
  { id: 'ready', title: 'Ready', width: 0 },
  { id: 'doing', title: 'In Progress', width: 0 },
  { id: 'review', title: 'Review', width: 0 },
  { id: 'done', title: 'Done', width: 320 },
];

const controls = columns.flatMap<Example['controls'][number]>(
  ({ id, title, width }) => [
    {
      name: `${id}-mode`,
      label: `${title} width mode`,
      type: 'select',
      default: width ? 'fixed' : 'fluid',
      options: [
        { value: 'fixed', label: 'Fixed' },
        { value: 'fluid', label: 'Fluid' },
      ],
    },
    {
      name: `${id}-value`,
      label: `${title} width or weight`,
      type: 'number',
      default: width || 1,
      min: 1,
    },
  ],
);

export default {
  featureId: 'KANB-A01-F05',
  title: 'Mix fixed and fluid columns',
  description:
    'Give individual columns a fixed width while the rest share the available space.',
  expectedBehavior:
    'Ideas and Done retain their configured widths. Ready, In Progress and Review share the remaining space by weight.',
  status: 'experimental',
  controls: [
    {
      name: 'width',
      label: 'Panel width (px)',
      type: 'number',
      default: 840,
      min: 320,
      max: 1400,
    },
    ...controls,
  ],
  api: [
    {
      kind: 'Property',
      name: 'columns[].width',
      type: 'number',
      description:
        'A positive pixel width takes precedence over weight and bounds in fluid mode.',
    },
    {
      kind: 'Property',
      name: 'columns[].flex',
      type: 'number',
      description:
        'Relative share of the space left after fixed widths and gaps.',
    },
  ],
  sources: kanbanSources(
    `board.columnWidthMode = "fluid";\nboard.columns = ${JSON.stringify(columns)};`,
  ),
  render(target, values) {
    const board = createKanban(
      target,
      columns.map(({ id, title }) => {
        const value = Number(values[`${id}-value`]);
        return values[`${id}-mode`] === 'fixed'
          ? { id, title, width: value }
          : { id, title, flex: value };
      }),
    );
    board.style.width = `min(100%, ${Number(values.width)}px)`;
    board.columnWidthMode = 'fluid';
    board.columnMinWidth = 84;
  },
} satisfies Example;
