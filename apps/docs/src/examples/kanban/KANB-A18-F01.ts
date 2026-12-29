import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check, choice } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F01',
  title: 'Know when the board is ready',
  description: 'whenReady and the three lifecycle events.',
  expectedBehavior:
    'The log shows boardRendered, then boardReady once the data arrives. A call made before is queued. Destroy logs boardDestroyed.',
  status: 'experimental',
  controls: [
    choice('delay', 'Simulated load delay (ms)', '800', ['0', '800', '2000']),
    check('early', 'Call API before ready', true),
  ],
  api: [
    {
      kind: 'Method',
      name: 'whenReady()',
      type: 'Promise<void>',
      default: '-',
      description: 'Resolves after the first data render.',
    },
    {
      kind: 'Event',
      name: 'boardReady / boardRendered / boardDestroyed',
      type: 'KanbanApiEvent',
      default: '-',
      description: 'Once per mount.',
    },
    {
      kind: 'Method',
      name: 'destroy()',
      type: 'void',
      default: '-',
      description:
        'Removes the board; later calls reject with BOARD_DESTROYED.',
    },
  ],
  sources: apiSources('await api.whenReady();'),
  render(target, values) {
    const delay = Number(values.delay ?? 800);
    const demo = createApiDemo(
      target,
      { loading: true },
      {
        on: Object.fromEntries(
          ['boardRendered', 'boardReady', 'boardDestroyed'].map((type) => [
            type,
            () => demo.log(type),
          ]),
        ),
      },
    );
    setTimeout(() => (demo.board.loading = false), delay);
    if (values.early !== false)
      void demo.api
        .then((api) => api.addCard({ title: 'Added before ready' }))
        .then((result) => demo.log(`early call: ${result.status}`))
        .catch((error: unknown) => demo.log(String(error)));
    demo.addButton('Destroy board', (api) => api.destroy());
  },
} satisfies Example;
