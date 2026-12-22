import { spreadsheetExample } from '../../lib/spreadsheet-example.js';

export default spreadsheetExample({
  id: 'SPRE-A22-F02',
  title: 'CSV and XLSX files',
  description:
    'Imports CSV and XLSX and exports both; the code loads on first use. Files have size and cell limits.',
  expectedBehavior:
    'An exported CSV neutralises text that would start a formula.',
  properties: { fileName: 'orders' },
  attributes: ' file-name="orders"',
});
