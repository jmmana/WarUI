import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F04',
  title: 'Veto a move',
  description: 'beforeCardMove with preventDefault(reason).',
  expectedBehavior:
    'A card dropped on Done goes back and cardMoveCancelled carries the reason.',
  status: 'experimental',
  controls: [check('rule', 'Block moves to Done', true)],
  api: [
    {
      kind: 'Event',
      name: 'beforeCardMove',
      type: 'cancelable',
      default: '-',
      description: 'preventDefault(reason) keeps the board as it was.',
    },
    {
      kind: 'Event',
      name: 'cardMoveCancelled',
      type: '{ reason }',
      default: '-',
      description: 'After a veto.',
    },
  ],
  sources: apiSources(
    "api.on('beforeCardMove', (e) => e.preventDefault('no-skip'));",
  ),
  render(target, values) {
    const demo = createApiDemo(target, { reorderable: true });
    demo.watch('cardMoved cardMoveCancelled');
    void demo.api.then((api) =>
      api.on('beforeCardMove', (event) => {
        if (values.rule !== false && event.detail['toColumnId'] === 'done')
          event.preventDefault('no skip to Done');
      }),
    );
  },
} satisfies Example;
