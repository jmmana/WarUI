import { selectSearchDirection } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A18-F17',
  'Bidi-aware search input',
  'The search direction follows the typed script.',
  {
    attributes: [['label', 'Bidi-aware search input']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `arabic: ${selectSearchDirection('مرحبا')}, latin: ${selectSearchDirection('hello', 'rtl')}`,
  },
);
