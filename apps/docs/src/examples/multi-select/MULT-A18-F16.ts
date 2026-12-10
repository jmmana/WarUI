import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msDirection } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A18-F16',
  'Direction inheritance and auto-detection',
  'The direction follows the locale, or the first strong character of the text.',
  [['locale', 'es']],
  {
    actions: [
      ['ar', (f) => msDirection('ar-EG')],
      ['Hebrew text', (f) => msDirection('שלום')],
      ['en', (f) => msDirection('en-US')],
    ],
  },
);
