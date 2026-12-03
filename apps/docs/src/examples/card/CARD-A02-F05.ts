import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F05',
  title: 'Accent colour and left-border highlight',
  expectedBehavior:
    'An accent bar appears on the chosen edge in the chosen tone.',
  controls: [
    choice('accent', 'Accent', 'danger', [
      'none',
      'primary',
      'success',
      'warning',
      'danger',
      'info',
    ]),
    choice('accent-position', 'Position', 'start', [
      'start',
      'end',
      'top',
      'bottom',
    ]),
  ],
  attributes: { heading: 'High priority' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
