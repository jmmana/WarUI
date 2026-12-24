import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A11-F01',
  title: 'Search and filter cards',
  description: 'A search box and label chips narrow the cards shown.',
  expectedBehavior:
    'Type in the box or press a label. Columns show matches of the total and the result is announced.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'searchable',
      type: 'boolean',
      description: 'Shows the search box and label chips.',
    },
    {
      kind: 'Property',
      name: 'searchText',
      type: 'string',
      description: 'The text searched in titles, labels and assignees.',
    },
    {
      kind: 'Property',
      name: 'filter',
      type: '(card) => boolean',
      description: 'An extra filter of your own.',
    },
    {
      kind: 'Event',
      name: 'war-search-change',
      type: 'CustomEvent',
      description: 'Carries detail.searchText.',
    },
  ],
  sources: workSources('board.searchable = true;'),
  render(target) {
    createWorkBoard(target, { searchable: true });
  },
} satisfies Example;
