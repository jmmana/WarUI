import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A05-F02',
  title: 'Show labels, assignees, due dates and progress',
  description: 'The default card draws these fields; a template replaces it.',
  expectedBehavior:
    'Cards show coloured labels, assignee avatars, a due date marked when overdue and a progress bar. With the custom template only your markup is drawn.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'cards[].labels',
      type: '(string | KanbanLabel)[]',
      description: 'Label chips.',
    },
    {
      kind: 'Property',
      name: 'cards[].assignees',
      type: '(string | KanbanAssignee)[]',
      description: 'Avatar stack.',
    },
    {
      kind: 'Property',
      name: 'cards[].dueDate',
      type: 'string',
      description: 'ISO date.',
    },
    {
      kind: 'Property',
      name: 'cards[].progress',
      type: 'number',
      description: '0 to 100.',
    },
    {
      kind: 'Property',
      name: 'cardTemplate',
      type: '(card) => TemplateResult',
      description: 'Replaces the card content.',
    },
    {
      kind: 'Event',
      name: 'war-card-open',
      type: 'CustomEvent',
      description:
        'A card was clicked or Enter pressed; open your detail view.',
    },
  ],
  sources: workSources(
    'board.addEventListener("war-card-open", (event) => console.log(event.detail.card));',
  ),
  render(target) {
    const board = createWorkBoard(target, { editable: true });
    const log = createLog(target);
    board.addEventListener('war-card-open', (event) =>
      log(`Open ${(event as CustomEvent).detail.card.title}`),
    );
  },
} satisfies Example;
