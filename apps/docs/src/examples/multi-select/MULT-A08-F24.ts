import { msSheetSnap } from '@warlockcode/warui';
import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F24',
  'Bottom sheet mobile variant',
  'mobileVariant sheet opens a bottom sheet; msSheetSnap picks the snap point.',
  [],
  {
    setup: (f) => {
      f.fullscreenBreakpoint = 100000;
      f.mobileVariant = 'sheet';
    },
    actions: [['Snap', () => ({ snap: msSheetSnap(0.6, [0.5, 1]) })]],
  },
);
