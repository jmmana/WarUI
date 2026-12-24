import { createWorkBoard, workSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F13',
  title: 'Empty-board state',
  description: 'Guide the user when the board has no columns or no cards.',
  expectedBehavior:
    'The board has columns and no cards, so it shows the empty text under role status.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'emptyBoardMode',
      type: "'noColumns' | 'noCards' | 'any' | 'none'",
      description: 'When the empty state shows.',
    },
    {
      kind: 'Property',
      name: 'emptyBoardText',
      type: 'string',
      description: 'Default text.',
    },
    {
      kind: 'Property',
      name: 'emptyBoardTemplate',
      type: '({ reason }) => TemplateResult',
      description: 'Own content.',
    },
  ],
  sources: workSources(
    "board.cards = [];\nboard.emptyBoardMode = 'noCards';\nboard.emptyBoardText = 'No work yet';",
  ),
  render(target) {
    createWorkBoard(target, {
      cards: [],
      emptyBoardMode: 'noCards',
      emptyBoardText: 'No work yet',
    });
  },
} satisfies Example;
