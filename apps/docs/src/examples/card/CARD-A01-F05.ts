import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F05',
  title: 'Action area for buttons and links',
  expectedBehavior:
    'Actions render in the designated region with consistent spacing.',
  controls: [check('second', 'Second action', true)],
  attributes: { heading: 'Headphones', body: 'Wireless, 30 hours of battery.' },
  markup:
    '<war-button slot="actions" variant="tertiary">Learn more</war-button><war-button slot="actions">Add to cart</war-button>',
  apply(card, values) {
    if (!values.second) card.querySelectorAll('war-button')[1]?.remove();
  },
});
