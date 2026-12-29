import {
  createWorkBoard,
  workCards,
  workColumns,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A15-F09',
  title: 'State per column',
  description:
    'One column can be loading, empty or empty because of a filter while the others work.',
  expectedBehavior:
    'A loading column shows a placeholder and refuses dropped cards. A filtered column offers to clear the filters. An empty one shows your template.',
  status: 'experimental',
  controls: [
    {
      name: 'state',
      label: 'State of Done',
      type: 'select',
      default: 'loading',
      options: ['loaded', 'loading', 'empty', 'filtered'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'setColumnLoading()',
      type: '(columnId, isLoading) => void',
      description: 'Marks one column as loading.',
    },
    {
      kind: 'Property',
      name: 'columnState / columnLoadingTemplate',
      type: "Record<string, 'loaded' | 'loading'>",
      description: 'The same state as data, and its own placeholder.',
    },
    {
      kind: 'Property',
      name: 'columns[].emptyTemplate',
      type: '(context) => unknown',
      description:
        'Gets columnId, cardCount, totalCount, isFiltered and isCollapsed.',
    },
  ],
  sources: workSources("board.setColumnLoading('done', true);"),
  render(target, values) {
    const state = String(values.state);
    createWorkBoard(target, {
      reorderable: true,
      searchable: true,
      columnState: { done: state === 'loading' ? 'loading' : 'loaded' },
      columns: workColumns.map((column) => ({
        ...column,
        emptyTemplate: ({ columnId }) => `No cards in ${columnId ?? ''} yet`,
      })),
      cards:
        state === 'empty'
          ? workCards.filter((card) => card.columnId !== 'done')
          : workCards,
      searchText: state === 'filtered' ? 'no such card' : '',
    });
  },
} satisfies Example;
