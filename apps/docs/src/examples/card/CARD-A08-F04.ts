import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F04',
  title: 'Density token presets',
  expectedBehavior:
    'Padding, font size and action spacing change together; touch targets stay at the minimum.',
  controls: [
    choice('density', 'Density', 'compact', [
      'compact',
      'comfortable',
      'spacious',
    ]),
  ],
  attributes: { heading: 'Density' },
  markup:
    '<p slot="body">Quarterly report, ready to review.</p><button slot="actions">Open</button>',
});
