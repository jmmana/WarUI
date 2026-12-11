import { nextSelectEditable } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F07',
  'Tab Navigation Between Editable Cells',
  'Tab commits and moves to the next editable cell.',
  {
    attributes: [['label', 'Tab Navigation Between Editable Cells']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `'from 0: ' + String(nextSelectEditable([true, false, true], 0))`,
  },
);
