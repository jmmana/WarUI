import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F03',
  'Attribute injection protection',
  'Option labels containing quotes and markup are shown as text, never executed.',
  [],
  {
    options: [
      '"><img src=x onerror=alert(1)>',
      "' onmouseover='alert(1)",
      '<b>bold</b>',
    ],
  },
);
