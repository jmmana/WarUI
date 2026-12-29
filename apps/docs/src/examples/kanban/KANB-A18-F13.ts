import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { choice } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F13',
  title: 'Move cards from code, under the rules',
  description: 'Results say what happened; vetoes do not reject.',
  expectedBehavior:
    'The automation moves cards to Done until the limit, then answers cancelled with wip-limit.',
  status: 'experimental',
  controls: [choice('limit', 'Limit of Done', '3', ['2', '3', '5'])],
  api: [
    {
      kind: 'Method',
      name: 'moveCard / addCard / updateCard / removeCard',
      type: 'Promise<KanbanActionResult>',
      default: '-',
      description: 'Reject only for invalid input.',
    },
    {
      kind: 'Option',
      name: 'announceApiChanges',
      type: 'boolean',
      default: '-',
      description: 'Says API changes to screen readers.',
    },
  ],
  sources: apiSources(
    "const { status, reason } = await api.moveCard(id, { columnId: 'done' });",
  ),
  render(target, values) {
    const demo = createApiDemo(target);
    demo.board.wipMode = 'block';
    demo.board.columns = demo.board.columns.map((column) =>
      column.id === 'done'
        ? { ...column, limit: Number(values.limit ?? 3) }
        : column,
    );
    demo.addButton('Run automation', async (api) => {
      const results = [];
      for (const card of demo.board.cards.filter(
        (c) => c['columnId'] !== 'done',
      ))
        results.push(await api.moveCard(card.id, { columnId: 'done' }));
      return results.map((r) => r.reason ?? r.status);
    });
  },
} satisfies Example;
