import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F07',
  title: 'Disabled and read-only appearance',
  expectedBehavior: 'The card becomes non-interactive and visually muted.',
  controls: [
    check('interactive', 'Interactive', true),
    check('disabled', 'Disabled', true),
    check('read-only', 'Read-only', false),
  ],
  attributes: { heading: 'Subscription' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
