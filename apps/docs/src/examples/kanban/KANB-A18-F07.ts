import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { choice } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F07',
  title: 'Confirm before deleting',
  description: 'waitUntil keeps the delete pending.',
  expectedBehavior:
    'The card is busy until the answer; a refusal or the timeout keeps it.',
  status: 'experimental',
  controls: [
    choice('answer', 'Server answers', 'confirm', ['confirm', 'deny']),
  ],
  api: [
    {
      kind: 'Method',
      name: 'event.waitUntil(promise)',
      type: 'void',
      default: '-',
      description: 'false or a rejection cancels.',
    },
    {
      kind: 'Option',
      name: 'vetoTimeout',
      type: 'number (ms)',
      default: '-',
      description: 'Cancels with reason timeout.',
    },
  ],
  sources: apiSources(
    "api.on('beforeCardDelete', (e) => e.waitUntil(confirmDelete()));",
  ),
  render(target, values) {
    const demo = createApiDemo(
      target,
      { editable: true },
      { vetoTimeout: 3000 },
    );
    demo.watch('cardDeleted cardDeleteCancelled');
    void demo.api.then((api) =>
      api.on('beforeCardDelete', (event) =>
        event.waitUntil(
          new Promise((resolve) =>
            setTimeout(() => resolve(values.answer !== 'deny'), 1000),
          ),
        ),
      ),
    );
    demo.addButton('Delete first card', (api) =>
      api.removeCard(demo.board.cards[0]!.id),
    );
  },
} satisfies Example;
