import { cardExample, check, choice } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A02-F12',
  title: 'Print-friendly surface simplification',
  expectedBehavior: 'Cards become flat and high-contrast for print.',
  controls: [
    check('data-print-preview', 'Print preview', true),
    choice('print-variant', 'Print variant', 'simplified', [
      'simplified',
      'preserve',
    ]),
    choice('elevation', 'Elevation', '3', ['0', '3', '5']),
    check('gradient', 'Gradient', true),
  ],
  attributes: { heading: 'Report' },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
