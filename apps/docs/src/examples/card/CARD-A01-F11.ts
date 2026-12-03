import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A01-F11',
  title: 'Nested card support',
  expectedBehavior: 'Inner card sits inside the body without style conflicts.',
  controls: [check('nested', 'Nested card', true)],
  attributes: { heading: 'Order summary', 'heading-level': '2' },
  markup:
    '<war-card heading="Related item" heading-level="3" body="Gift wrap"></war-card>',
  apply(card, values) {
    if (!values.nested) card.querySelector('war-card')?.remove();
  },
});
