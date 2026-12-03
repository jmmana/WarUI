import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F03',
  title: 'Interactive elevation on hover and focus',
  expectedBehavior: 'Elevation rises on hover and focus and returns smoothly.',
  controls: [
    check('interactive', 'Interactive', true),
    choice('hover-elevation', 'Hover elevation', '4', [
      '0',
      '1',
      '2',
      '3',
      '4',
      '5',
    ]),
    choice('focus-elevation', 'Focus elevation', '3', [
      '0',
      '1',
      '2',
      '3',
      '4',
      '5',
    ]),
    choice('elevation', 'Resting elevation', '1', ['0', '1', '2']),
  ],
  attributes: { heading: 'Hover or focus me' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
