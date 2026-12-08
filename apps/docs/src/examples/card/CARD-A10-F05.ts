import { cardExample, check, choice } from '../../lib/card-example.js';
import { withTools } from '../../lib/card-integration-demo.js';

export default cardExample({
  featureId: 'CARD-A10-F05',
  title: 'Plain JavaScript',
  expectedBehavior:
    'createElement, property setting and addEventListener behave like the framework wrappers.',
  controls: [
    check('collapsible', 'Collapsible', true),
    choice('tone', 'Tone', 'neutral', ['neutral', 'primary', 'success']),
  ],
  attributes: { heading: 'Vanilla card' },
  markup: '<p slot="body">Answers stay in the card until it is opened.</p>',
  group: (card) =>
    withTools(
      card,
      [
        {
          label: 'Set heading by property',
          run: (el) => {
            el.heading = `Set at ${new Date().toLocaleTimeString()}`;
          },
        },
      ],
      ['war-expand-change'],
    ),
});
