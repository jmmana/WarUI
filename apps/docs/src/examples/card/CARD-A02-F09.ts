import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F09',
  title: 'Glass and translucent surface treatments',
  expectedBehavior:
    'Background content is visible and blurred behind the card.',
  controls: [
    choice('surface', 'Surface', 'glass', ['solid', 'glass']),
    {
      name: 'blur-radius',
      label: 'Blur (px)',
      type: 'number',
      default: 12,
      min: 0,
      max: 40,
    },
  ],
  attributes: { heading: 'Glass card' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
