import { spreadsheetExample } from '../../lib/spreadsheet-example.js';

export default spreadsheetExample({
  id: 'SPRE-A27-F05',
  title: 'Separators by locale',
  description:
    'In es-CO formulas use ; between arguments and a decimal comma, and texts are Spanish.',
  expectedBehavior:
    'Typing =ROUND(2,345;2) shows 2,35.',
  lang: 'es-CO',
  attributes: ' lang="es-CO"',
});
