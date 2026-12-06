import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A09-F04',
  title: 'Bidirectional text isolation',
  expectedBehavior:
    'Title, subtitle and body render each script in its own direction inside both LTR and RTL cards.',
  controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl'])],
  attributes: { heading: 'مرحبا Hello 123', subtitle: 'Hello مرحبا' },
  markup: '<p slot="body" dir="auto">العربية and English مختلطة.</p>',
});
