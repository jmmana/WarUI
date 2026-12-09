import { cardExample } from '../../lib/card-example.js';
import { reliabilityDemo } from '../../lib/card-reliability-demo.js';

export default cardExample({
  featureId: 'CARD-A11-F06',
  title: 'Test IDs and deterministic queries',
  expectedBehavior:
    'The card is found by its test id and its expand control, body and actions by derived ids; no selector on markup details is needed.',
  controls: [],
  attributes: { heading: 'FAQ', collapsible: '', 'data-testid': 'faq' },
  markup: '<p slot="body">Answer</p><button slot="actions">Helpful</button>',
  group: (card) =>
    reliabilityDemo(card, {
      tools: [
        {
          label: 'Click faq-toggle',
          run: (c) =>
            c.shadowRoot
              ?.querySelector<HTMLElement>('[data-testid="faq-toggle"]')
              ?.click(),
        },
      ],
      report: (c) =>
        `test ids: ${[...(c.shadowRoot?.querySelectorAll('[data-testid]') ?? [])].map((e) => e.getAttribute('data-testid')).join(', ')}`,
    }),
});
