import {
  createWorkBoard,
  workCards,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F14',
  title: 'Empty-column state',
  description:
    'Columns without cards show a placeholder and keep a minimum height.',
  expectedBehavior:
    'Two columns say Nothing here yet and are not counted as holding a card.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'emptyColumnText',
      type: 'string',
      description: 'Placeholder text.',
    },
    {
      kind: 'Property',
      name: 'emptyColumnTemplate',
      type: '(context) => TemplateResult',
      description: 'Own placeholder; columns[].emptyTemplate overrides it.',
    },
    {
      kind: 'Property',
      name: 'columnMinBodyHeight',
      type: 'number',
      description: 'Minimum height of a column list.',
    },
  ],
  sources: workSources(
    "board.cards = board.cards.slice(0, 2);\nboard.emptyColumnText = 'Nothing here yet';\nboard.columnMinBodyHeight = 120;",
  ),
  render(target) {
    createWorkBoard(target, {
      cards: workCards.slice(0, 2),
      emptyColumnText: 'Nothing here yet',
      columnMinBodyHeight: 120,
      showColumnCount: true,
    });
  },
} satisfies Example;
