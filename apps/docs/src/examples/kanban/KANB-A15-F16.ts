import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import { createSearchAdapter } from '../../lib/kanban-search-adapter.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A15-F16',
  title: 'Search and sort on the server',
  description:
    'With queryMode server the search box, label chips and query go to loadItems, and the board stops filtering by itself.',
  expectedBehavior:
    'Typing waits, then every column is read again from its first page. Under a sort other than rank, cards move between columns but not within one. In client mode only loaded cards are searched.',
  status: 'experimental',
  controls: [
    {
      name: 'mode',
      label: 'Query mode',
      type: 'select',
      default: 'server',
      options: ['server', 'client'].map((value) => ({ value, label: value })),
    },
    {
      name: 'debounce',
      label: 'Debounce (ms)',
      type: 'number',
      default: 300,
      min: 0,
      max: 2000,
    },
    {
      name: 'sort',
      label: 'Sort by',
      type: 'select',
      default: 'rank',
      options: ['rank', 'due', 'priority'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'queryMode / query / defaultQuery',
      type: "'client' | 'server', { search?, filters?, sort? }",
      description: 'Set query to hold it yourself.',
    },
    {
      kind: 'Property',
      name: 'onQueryChange',
      type: '(query) => void',
      description: 'What the user asked for.',
    },
    {
      kind: 'Property',
      name: 'queryDebounceMs',
      type: 'number',
      description: 'Quiet time after typing (300).',
    },
  ],
  sources: workSources(
    "board.queryMode = 'server';\nboard.defaultQuery = { sort: { field: 'due' } };",
  ),
  render(target, values) {
    let log: (line: string) => void = () => {};
    createWorkBoard(target, {
      columns: [],
      cards: [],
      searchable: true,
      reorderable: true,
      queryMode: values.mode === 'client' ? 'client' : 'server',
      defaultQuery: { sort: { field: String(values.sort) } },
      queryDebounceMs: Number(values.debounce),
      dataAdapter: createSearchAdapter(
        (line) => log(line),
        () => 300,
      ),
    });
    log = createLog(target);
  },
} satisfies Example;
