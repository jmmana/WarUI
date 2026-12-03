import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F11',
  title: 'Orientation-aware elevation and shadow direction',
  expectedBehavior: 'The shadow moves to match the new light source.',
  controls: [
    choice('light-direction', 'Light direction', 'top', [
      'top',
      'bottom',
      'start',
      'end',
      'top-start',
      'top-end',
    ]),
    choice('elevation', 'Elevation', '4', ['1', '2', '3', '4', '5']),
  ],
  attributes: { heading: 'Light' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
