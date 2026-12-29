import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F21',
  title: 'All or nothing',
  description: 'An atomic batch rolls back on a veto or an error.',
  expectedBehavior: 'With the rule on and atomic, neither card moves.',
  status: 'experimental',
  controls: [
    check('atomic', 'atomic', true),
    check('friday', 'Simulate Friday', true),
  ],
  api: [
    {
      kind: 'Option',
      name: 'atomic',
      type: 'boolean',
      default: '-',
      description: 'Any veto or throw undoes every change.',
    },
    {
      kind: 'Event',
      name: 'batchRolledBack',
      type: '{ cause }',
      default: '-',
      description: 'Instead of the after-events.',
    },
  ],
  sources: apiSources('await api.batch(swap, { atomic: true });'),
  render(target, values) {
    const demo = createApiDemo(target);
    demo.watch('cardMoved batchRolledBack');
    void demo.api.then((api) =>
      api.on('beforeCardMove', (event) => {
        if (values.friday !== false && event.detail['toColumnId'] === 'done')
          event.preventDefault('no moves into Done on Fridays');
      }),
    );
    demo.addButton('Swap two cards', (api) =>
      api.batch(
        () => {
          const [first] = demo.board.cards.filter(
            (c) => c['columnId'] === 'todo',
          );
          const [second] = demo.board.cards.filter(
            (c) => c['columnId'] === 'done',
          );
          void api.moveCard(second!.id, { columnId: 'todo' });
          void api.moveCard(first!.id, { columnId: 'done' });
        },
        { atomic: values.atomic !== false },
      ),
    );
  },
} satisfies Example;
