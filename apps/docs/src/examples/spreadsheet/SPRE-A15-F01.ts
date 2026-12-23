import { orders, spreadsheetExample } from '../../lib/spreadsheet-example.js';

export default spreadsheetExample({
  id: 'SPRE-A15-F01',
  title: 'List validation',
  description:
    'A column that only accepts values of a list, chosen from an in-cell dropdown.',
  expectedBehavior:
    'Editing a cell of column E offers the list; other entries are refused.',
  value: {
    sheets: [
      {
        ...orders.sheets[0]!,
        validations: [
          { range: 'E2:E4', type: 'list', options: ['approved', 'review'] },
        ],
      },
    ],
  },
});
