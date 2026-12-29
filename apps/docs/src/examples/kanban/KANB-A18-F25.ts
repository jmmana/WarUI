import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F25',
  title: 'Order and reentrancy',
  description:
    'Priority, then registration; calls from handlers wait their turn.',
  expectedBehavior:
    'The high handler runs first and the nested edit comes after cardMoved. A throwing handler shows boardError.',
  status: 'experimental',
  controls: [check('fail', 'Throw in a handler', false)],
  api: [
    {
      kind: 'Option',
      name: 'priority',
      type: "'high' | 'normal' | 'low'",
      default: '-',
      description: 'Third argument of on.',
    },
    {
      kind: 'Event',
      name: 'boardError',
      type: '{ event, error }',
      default: '-',
      description: 'A handler threw.',
    },
  ],
  sources: apiSources("api.on('cardMoved', handler, { priority: 'high' });"),
  render(target, values) {
    const demo = createApiDemo(target);
    demo.watch('cardEdited boardError');
    void demo.api.then((api) => {
      api.on('cardMoved', () => demo.log('cardMoved: normal'));
      api.on('cardMoved', () => demo.log('cardMoved: high'), {
        priority: 'high',
      });
      api.on('cardMoved', (event) => {
        const [id] = event.detail['cardIds'] as string[];
        void api.updateCard(id!, { assignees: [`Owner ${Date.now() % 100}`] });
        if (values.fail) throw new Error('handler failed');
      });
    });
    demo.addButton('Move a card', (api) => {
      const card = demo.board.cards[0]!;
      return api.moveCard(card.id, {
        columnId: card['columnId'] === 'done' ? 'todo' : 'done',
      });
    });
  },
} satisfies Example;
