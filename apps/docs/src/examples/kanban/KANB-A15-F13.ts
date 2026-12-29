import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import { createPagedAdapter } from '../../lib/kanban-paged-adapter.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A15-F13',
  title: 'Pages per column',
  description:
    'A long column shows one page at a time with previous and next controls.',
  expectedBehavior:
    'The Backlog shows Page 1 of 120; changing the page loads it. The header count is the server total.',
  status: 'experimental',
  controls: [
    {
      name: 'size',
      label: 'Page size',
      type: 'number',
      default: 25,
      min: 10,
      max: 50,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'pagination',
      type: "{ mode: 'page' | 'cursor', pageSize?, columns? }",
      description:
        'loadItems gets page and pageSize and answers { items, totalCount }. Set it before dataAdapter.',
    },
  ],
  sources: workSources(
    "board.pagination = { mode: 'page', pageSize: 25, columns: ['todo'] };\nboard.dataAdapter = adapter;",
  ),
  render(target, values) {
    createWorkBoard(target, {
      columns: [],
      cards: [],
      showColumnCount: true,
      pagination: {
        mode: 'page',
        pageSize: Number(values.size),
        columns: ['todo'],
      },
      dataAdapter: createPagedAdapter(3000),
    });
  },
} satisfies Example;
