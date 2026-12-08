import { cardExample, check } from '../../lib/card-example.js';

export default cardExample({
  featureId: 'CARD-A08-F12',
  title: 'Print-specific token set',
  expectedBehavior:
    'Print preview applies the print tokens: no shadows or blur and a clear border.',
  controls: [check('data-print-preview', 'Print preview', true)],
  attributes: {
    heading: 'Print',
    elevation: '4',
    surface: 'glass',
    gradient: '',
  },
  markup: '<p slot="body">Quarterly report, ready to review.</p>',
});
