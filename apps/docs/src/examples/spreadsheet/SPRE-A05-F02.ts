import { spreadsheetExample } from '../../lib/spreadsheet-example.js';

export default spreadsheetExample({
  id: 'SPRE-A05-F02',
  title: 'Formulas and recalculation',
  description:
    'Relative, absolute and cross-sheet, whole-column (A:A, A1:A) and whole-row (1:1) references with about ninety functions. No code is ever evaluated.',
  expectedBehavior:
    'Changing a number of units updates the line total and the sum at once; a formula that reads itself shows #CIRC!.',
});
