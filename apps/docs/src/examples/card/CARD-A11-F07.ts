import { cardExample } from '../../lib/card-example.js';
import { reliabilityDemo } from '../../lib/card-reliability-demo.js';

export default cardExample({
  featureId: 'CARD-A11-F07',
  title: 'Error boundary and fallback rendering',
  expectedBehavior:
    'A failing component inside the card shows an announced fallback with a retry button; the rest of the page keeps working and the handler hears about it once.',
  controls: [],
  attributes: {
    heading: 'Widget',
    'fallback-text': 'This widget is unavailable.',
  },
  markup: '<p slot="body">Widget content</p>',
  group: (card) =>
    reliabilityDemo(card, {
      prepare: (c) => {
        c.errorHandler = (error, info) => {
          c.dataset['last'] = `${info.source}: ${String(error)}`;
        };
      },
      tools: [
        {
          label: 'Trigger error',
          run: (c) => c.reportContentError(new Error('widget crashed')),
        },
        { label: 'Retry', run: (c) => c.retry() },
      ],
      events: ['war-content-error'],
      report: (c) =>
        c.failed
          ? `fallback shown (${c.dataset['last'] ?? ''})`
          : 'content shown',
    }),
});
