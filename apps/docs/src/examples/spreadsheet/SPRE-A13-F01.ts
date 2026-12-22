import { spreadsheetExample } from '../../lib/spreadsheet-example.js';

export default spreadsheetExample({
  id: 'SPRE-A13-F01',
  title: 'Clipboard and fill handle',
  description:
    'Copy, cut and paste as TSV and HTML tables to and from other spreadsheets. Drag the handle of the selection to fill.',
  expectedBehavior:
    'Pasted formulas move their relative references; pasted HTML is read as text only.',
});
