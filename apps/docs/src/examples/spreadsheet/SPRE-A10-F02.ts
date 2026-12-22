import { spreadsheetExample } from '../../lib/spreadsheet-example.js';

export default spreadsheetExample({
  id: 'SPRE-A10-F02',
  title: 'Insert and delete rows and columns',
  description:
    'Toolbar buttons insert, delete, hide and show rows and columns; widths and heights resize by dragging the header edge.',
  expectedBehavior:
    'Formulas keep pointing at the same data; a deleted reference shows #REF!.',
});
