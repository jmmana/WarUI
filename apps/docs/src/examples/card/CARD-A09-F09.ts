import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F09',
  title: 'Hybrid LTR/RTL page support',
  expectedBehavior:
    'A card keeps its own dir even when the page direction differs.',
  controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl'])],
  attributes: { heading: 'Own direction', accent: 'info' },
  markup:
    '<p slot="body">This card ignores the page direction when dir is set.</p>',
});
