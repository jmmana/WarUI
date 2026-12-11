import { msKeyboardInset } from '@warlockcode/warui';
import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F23',
  'Mobile virtual keyboard and back-button handling',
  'msKeyboardInset reads the space the keyboard covers from the visual viewport.',
  [],
  {
    setup: (f) => {
      f.fullscreenBreakpoint = 100000;
    },
    actions: [['Inset', () => ({ inset: msKeyboardInset(800, 500) })]],
  },
);
