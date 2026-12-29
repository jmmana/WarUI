import { createApiDemo, apiSources } from '../../lib/kanban-api-demo.js';
import { check } from '../../lib/element-example.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A18-F15',
  title: 'Scroll to a card',
  description: 'scrollToCard opens what hides it.',
  expectedBehavior:
    'The board scrolls and the card pulses; with expand off a hidden card answers hidden.',
  status: 'experimental',
  controls: [
    check('expand', 'expand', true),
    check('instant', 'Instant scroll', false),
  ],
  api: [
    {
      kind: 'Method',
      name: 'scrollToCard(id, options)',
      type: 'Promise<KanbanActionResult>',
      default: '-',
      description: 'block, inline, behavior, expand, highlight.',
    },
  ],
  sources: apiSources(
    'await api.scrollToCard(id, { expand: true, highlight: true });',
  ),
  render(target, values) {
    const demo = createApiDemo(target, { collapsible: true });
    demo.addButton('Collapse last column', (api) =>
      api.collapseColumn(demo.board.columns.at(-1)!.id),
    );
    demo.addButton('Show last card', (api) =>
      api.scrollToCard(demo.board.cards.at(-1)!.id, {
        block: 'center',
        behavior: values.instant ? 'instant' : 'smooth',
        expand: values.expand !== false,
        highlight: true,
      }),
    );
  },
} satisfies Example;
