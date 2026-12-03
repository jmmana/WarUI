import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F01',
  title: 'Filled, outlined and soft surface variants',
  expectedBehavior:
    'Switching the variant updates background, border and shadow together.',
  controls: [
    choice('variant', 'Variant', 'filled', [
      'filled',
      'outlined',
      'soft',
      'elevated',
    ]),
    choice('tone', 'Tone (soft)', 'primary', [
      'primary',
      'neutral',
      'success',
      'warning',
      'danger',
      'info',
    ]),
  ],
  attributes: { heading: 'Variant' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
