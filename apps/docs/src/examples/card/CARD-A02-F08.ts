import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F08',
  title: 'Hover and active surface feedback',
  expectedBehavior:
    'Surface feedback appears on hover and press and disappears when not interactive.',
  controls: [
    check('interactive', 'Interactive', true),
    check('disabled', 'Disabled', false),
  ],
  attributes: { heading: 'Press me' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
