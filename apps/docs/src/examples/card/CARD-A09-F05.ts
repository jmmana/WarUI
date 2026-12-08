import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F05',
  title: 'Locale-aware number and date formatting',
  expectedBehavior:
    'The price and the publish date are formatted with Intl for the chosen language, and only when amount or published is set.',
  controls: [choice('lang', 'Language', 'de', ['en', 'de', 'ja', 'ar'])],
  attributes: {
    heading: 'Headphones',
    amount: '1234.5',
    currency: 'EUR',
    published: '2026-03-04T12:00:00Z',
    'date-style': 'long',
  },
});
