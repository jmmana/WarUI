import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F03',
  title: 'High-contrast theme variant',
  expectedBehavior:
    'Borders thicken, shadows disappear and the focus ring grows.',
  controls: [check('interactive', 'Focusable', true)],
  attributes: {
    heading: 'High contrast',
    theme: 'high-contrast',
    elevation: '3',
  },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
