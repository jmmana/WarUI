import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A07-F02',
  title: 'Keyboard activation for clickable cards',
  expectedBehavior:
    'Tab reaches the card, Enter and Space fire war-activate and a focus ring shows on keyboard focus.',
  controls: [
    check('interactive', 'Clickable', true),
    check('disabled', 'Disabled', false),
  ],
  attributes: { heading: 'Open this product' },
  markup: 'Press Enter or Space.',
});
