import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import { createPagedAdapter } from '../../lib/kanban-paged-adapter.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A15-F14',
  title: 'Load more per column',
  description: 'Each column reads a part and offers the next one.',
  expectedBehavior:
    'Load more appends the next cards, shows Loading while it waits and goes away at the end.',
  status: 'experimental',
  controls: [
    {
      name: 'size',
      label: 'Limit',
      type: 'number',
      default: 20,
      min: 5,
      max: 50,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'pagination.mode',
      type: "'cursor'",
      description:
        'loadItems gets cursor and limit and answers { items, nextCursor, hasMore }.',
    },
    {
      kind: 'Method',
      name: 'loadMore()',
      type: '(columnId) => Promise<void>',
      description: 'Appends the next part.',
    },
    {
      kind: 'Event',
      name: 'war-column-load-more',
      type: '{ columnId }',
      description: 'A part was appended.',
    },
  ],
  sources: workSources(
    "board.pagination = { mode: 'cursor', pageSize: 20 };\nboard.dataAdapter = adapter;",
  ),
  render(target, values) {
    createWorkBoard(target, {
      columns: [],
      cards: [],
      pagination: { mode: 'cursor', pageSize: Number(values.size) },
      dataAdapter: createPagedAdapter(120),
    });
  },
} satisfies Example;
