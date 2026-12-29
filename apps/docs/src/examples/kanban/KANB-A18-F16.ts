import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F16',
  title: 'Focus a card',
  description: 'focusCard moves focus and the tab stop.',
  expectedBehavior:
    'The card has focus, arrows continue from it and focusChanged is logged.',
  status: 'experimental',
  controls: [check('prevent', 'preventScroll', false)],
  api: [
    {
      kind: 'Method',
      name: 'focusCard(id, options)',
      type: 'Promise<boolean>',
      default: '-',
      description: 'preventScroll, focusVisible.',
    },
    {
      kind: 'Event',
      name: 'focusChanged',
      type: '{ previousId, currentId }',
      default: '-',
      description: 'Card focus moved.',
    },
  ],
  sources: apiSources("await api.focusCard(id, { focusVisible: 'always' });"),
  render(target, values) {
    const demo = createApiDemo(target, { keyboard: {} });
    demo.watch('focusChanged');
    demo.addButton('Focus last card', (api) =>
      api.focusCard(demo.board.cards.at(-1)!.id, {
        focusVisible: 'always',
        preventScroll: values.prevent === true,
      }),
    );
  },
} satisfies Example;
