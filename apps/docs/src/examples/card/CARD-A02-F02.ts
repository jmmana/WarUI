import { cardExample, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F02',
  title: 'Elevation levels',
  expectedBehavior: 'Shadow depth updates while the card stays in place.',
  controls: [
    choice('elevation', 'Elevation', '2', ['0', '1', '2', '3', '4', '5']),
    choice('variant', 'Variant', 'filled', ['filled', 'outlined']),
  ],
  attributes: { heading: 'Elevation' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
