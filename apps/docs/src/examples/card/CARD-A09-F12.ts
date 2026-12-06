import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F12',
  title: 'Cultural preference for action order',
  expectedBehavior:
    'The primary action follows the order of the language or an explicit action-order; keyboard order matches the visual order.',
  controls: [
    choice('lang', 'Language', 'ja', ['en', 'ja']),
    choice('action-order', 'Action order', 'auto', [
      'auto',
      'primary-first',
      'primary-last',
    ]),
  ],
  attributes: { heading: 'Order' },
  apply(card, values) {
    card.setAttribute('lang', String(values['lang']));
    card.setAttribute('action-order', String(values['action-order']));
    Object.assign(card, {
      primaryAction: { id: 'buy', label: 'Buy' },
      secondaryActions: [{ id: 'save', label: 'Save' }],
    });
  },
});
