import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import { createPagedAdapter } from '../../lib/kanban-paged-adapter.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A15-F15',
  title: 'Infinite scroll per column',
  description:
    'Scrolling to the end of a column loads the next part by itself.',
  expectedBehavior:
    'Near the end of the column more cards arrive; after the automatic limit only the button remains. ArrowDown on the last card loads and moves on.',
  status: 'experimental',
  controls: [
    {
      name: 'threshold',
      label: 'Threshold (px)',
      type: 'number',
      default: 120,
      min: 0,
      max: 600,
    },
    {
      name: 'auto',
      label: 'maxAutoPages',
      type: 'number',
      default: 3,
      min: 0,
      max: 20,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'infiniteScroll',
      type: 'boolean | { threshold?, maxAutoPages? }',
      description:
        'Needs cursor pagination. It stops after a failure and waits while a card is dragged.',
    },
  ],
  sources: workSources(
    "board.pagination = { mode: 'cursor', pageSize: 30 };\nboard.infiniteScroll = { maxAutoPages: 3 };",
  ),
  render(target, values) {
    createWorkBoard(target, {
      columns: [],
      cards: [],
      pagination: { mode: 'cursor', pageSize: 30 },
      infiniteScroll: {
        threshold: Number(values.threshold),
        maxAutoPages: Number(values.auto),
      },
      dataAdapter: createPagedAdapter(1000),
    });
  },
} satisfies Example;
