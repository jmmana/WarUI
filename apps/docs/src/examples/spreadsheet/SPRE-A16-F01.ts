import { orders, spreadsheetExample } from '../../lib/spreadsheet-example.js';

export default spreadsheetExample({
  id: 'SPRE-A16-F01',
  title: 'Conditional formats',
  description:
    'Highlights cells by a numeric comparison. More rules are added in the rules panel.',
  expectedBehavior:
    'Totals above 40 are highlighted, and follow the values as they change.',
  value: {
    sheets: [
      {
        ...orders.sheets[0]!,
        conditionalFormats: [
          {
            range: 'D2:D4',
            when: 'greater',
            value: 40,
            style: { background: '#ffe08a' },
          },
        ],
      },
    ],
  },
});
