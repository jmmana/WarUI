import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F02',
  title: 'Light and dark colour schemes',
  expectedBehavior:
    'Surfaces, text and borders change together; auto follows the system, explicit values win.',
  controls: [choice('theme', 'Scheme', 'dark', ['auto', 'light', 'dark'])],
  attributes: { heading: 'Colour scheme' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
