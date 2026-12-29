import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F14',
  title: 'Apply a remote change quietly',
  description: 'silent and bypassHooks.',
  expectedBehavior: 'With silent on the echo count stays at 0.',
  status: 'experimental',
  controls: [
    check('silent', 'silent', true),
    check('bypass', 'bypassHooks', true),
  ],
  api: [
    {
      kind: 'Option',
      name: 'silent',
      type: 'boolean',
      default: '-',
      description: 'No after-events.',
    },
    {
      kind: 'Option',
      name: 'bypassHooks',
      type: 'boolean',
      default: '-',
      description: 'Skips before events and limits for this call.',
    },
  ],
  sources: apiSources(
    "await api.moveCard(id, { columnId: 'done', silent: true, bypassHooks: true });",
  ),
  render(target, values) {
    const demo = createApiDemo(target);
    let echoes = 0;
    void demo.api.then((api) =>
      api.on('cardMoved', () => demo.log(`echo ${(echoes += 1)}`)),
    );
    demo.addButton('Remote move', (api) => {
      const card = demo.board.cards[0]!;
      return api.moveCard(card.id, {
        columnId: card['columnId'] === 'done' ? 'todo' : 'done',
        silent: values.silent !== false,
        bypassHooks: values.bypass !== false,
      });
    });
  },
} satisfies Example;
