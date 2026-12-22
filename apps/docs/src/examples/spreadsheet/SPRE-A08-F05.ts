import { spreadsheetExample } from '../../lib/spreadsheet-example.js';

export default spreadsheetExample({
  id: 'SPRE-A08-F05',
  title: 'Number and currency formats',
  description:
    'Formats number, currency, percent, date and text, with decimals, from the toolbar or the format panel.',
  expectedBehavior:
    'The stored value stays unrounded while the cell shows the chosen format.',
  properties: { currency: 'EUR' },
  attributes: ' currency="EUR"',
});
