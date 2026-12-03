import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F10',
  title: 'Gradient and multi-tone surfaces',
  expectedBehavior:
    'The background becomes a token-based gradient that matches the theme.',
  controls: [
    check('gradient', 'Gradient', true),
    choice('surface-tone', 'Tone', 'info', [
      'primary',
      'neutral',
      'success',
      'warning',
      'danger',
      'info',
    ]),
  ],
  attributes: { heading: 'Promotion' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
