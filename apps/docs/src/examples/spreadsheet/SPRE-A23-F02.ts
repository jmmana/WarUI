import { orders, spreadsheetExample } from '../../lib/spreadsheet-example.js';

export default spreadsheetExample({
  id: 'SPRE-A23-F02',
  title: 'Protected sheet',
  description:
    'A protected sheet where only the units can be edited.',
  expectedBehavior:
    'Typing over any other cell announces that it is read-only.',
  value: {
    sheets: [
      {
        ...orders.sheets[0]!,
        protected: true,
        cells: {
          ...orders.sheets[0]!.cells,
          B2: { v: 12, locked: false },
          B3: { v: 3, locked: false },
          B4: { v: 25, locked: false },
        },
      },
    ],
  },
});
