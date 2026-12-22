import { orders, spreadsheetExample } from '../../lib/spreadsheet-example.js';

export default spreadsheetExample({
  id: 'SPRE-A01-F01',
  title: 'Sheets with tabs',
  description:
    'A workbook with two sheets. Tabs add, rename (double-click or F2), reorder (drag or Ctrl+arrows) and delete sheets.',
  expectedBehavior:
    'Switching tabs shows each sheet; the summary reads the other sheet, also after a rename.',
  value: {
    sheets: [
      ...orders.sheets,
      { name: 'Summary', cells: { A1: 'Total', B1: '=Orders!D5' } },
    ],
  },
});
