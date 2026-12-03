import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F06',
  title: 'Selected and checked visual state',
  expectedBehavior:
    'Visual state updates immediately and is exposed to assistive technology.',
  controls: [
    check('selectable', 'Selectable', true),
    check('selected', 'Selected', true),
    choice('variant', 'Variant', 'filled', [
      'filled',
      'outlined',
      'soft',
      'elevated',
    ]),
  ],
  attributes: { heading: 'Product card' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
