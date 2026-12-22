import { spreadsheetExample } from '../../lib/spreadsheet-example.js';

export default spreadsheetExample({
  id: 'SPRE-A14-F01',
  title: 'Sort and filter a range',
  description:
    'Sorts the block around the active cell by its column, and filters it by the values of a column.',
  expectedBehavior:
    'The header row stays first; filtered rows are hidden until the filter is cleared.',
});
