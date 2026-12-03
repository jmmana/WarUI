import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F04',
  title: 'Border radius control',
  expectedBehavior: 'Corners reflect the chosen radius.',
  controls: [
    choice('radius', 'Radius', 'md', [
      'none',
      'sm',
      'md',
      'lg',
      'xl',
      'full',
      '2rem',
    ]),
  ],
  attributes: { heading: 'Radius' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
