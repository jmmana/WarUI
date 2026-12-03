import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F08',
  title: 'Custom content projection fallback',
  expectedBehavior: 'Default content appears in the body region.',
  controls: [check('structured', 'Use the body slot', false)],
  markup: '<p>Text placed directly inside the card.</p>',
  apply(card, values) {
    if (values.structured)
      card.insertAdjacentHTML(
        'beforeend',
        '<p slot="body">Structured body wins.</p>',
      );
  },
});
