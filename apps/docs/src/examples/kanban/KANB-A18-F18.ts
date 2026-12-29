import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F18',
  title: 'Reload and keep the place',
  description: 'refresh keeps scroll, focus, selection and lanes by id.',
  expectedBehavior: 'refreshed lists added, removed and changed ids.',
  status: 'experimental',
  controls: [check('keep', 'Keep scroll, focus, selection and lanes', true)],
  api: [
    {
      kind: 'Method',
      name: 'refresh({ source, preserve })',
      type: 'Promise<KanbanActionResult>',
      default: '-',
      description: 'Waits for a drag; calls coalesce.',
    },
    {
      kind: 'Event',
      name: 'beforeRefresh / refreshed / refreshFailed',
      type: 'detail.diff',
      default: '-',
      description: 'Around the reload.',
    },
  ],
  sources: apiSources('await api.refresh({ source: () => fetchBoard() });'),
  render(target, values) {
    const demo = createApiDemo(target, { selectionMode: 'multiple' });
    let turn = 0;
    demo.watch('refreshed refreshFailed');
    demo.addButton('Refresh', (api) =>
      api.refresh({
        source: () => ({
          cards: [
            ...demo.board.cards.slice(1),
            {
              id: `new-${(turn += 1)}`,
              title: 'From server',
              columnId: 'todo',
            },
          ],
        }),
        preserve: values.keep === false ? [] : undefined,
      }),
    );
  },
} satisfies Example;
