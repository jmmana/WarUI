import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F08',
  title: 'Lifecycle events',
  expected:
    'The log shows opening before after-open and closing before after-close; reversing skips the stale completion.',
  inside: [
    [
      'Close then reopen at once',
      (s) => {
        void s.closeSheet();
        void s.openSheet();
      },
    ],
  ],
});
