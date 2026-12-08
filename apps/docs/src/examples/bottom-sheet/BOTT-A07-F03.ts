import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F03',
  title: 'Focus restoration to the originating trigger element on close',
  expected:
    'Focus returns to the button that opened the sheet, or to the override you choose.',
  page: true,
  setup: (sheet, k) => {
    k.stage.prepend(
      k.el('input', { id: 'bott-a07-f03', 'aria-label': 'Return target' }),
    );
  },
  inside: [
    [
      'Return to the input instead',
      (s) => {
        s.returnFocusTo = '#bott-a07-f03';
      },
    ],
  ],
});
