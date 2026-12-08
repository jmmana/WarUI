import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F09',
  title: 'Interrupted transitions',
  expected:
    'Reverse mid-transition: the motion continues from where it is and one scrim remains.',
  setup: (sheet) => sheet.style.setProperty('--war-sheet-duration', '1200ms'),
  outside: [
    [
      'Open and reverse',
      (s) => {
        void s.openSheet();
        setTimeout(() => void s.closeSheet(), 400);
      },
    ],
  ],
});
