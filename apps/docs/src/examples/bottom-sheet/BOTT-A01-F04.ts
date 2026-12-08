import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A01-F04',
  title: 'Uncontrolled open state',
  expected:
    'default-open applies once; calling openSheet twice starts one transition and later default changes are ignored.',
  props: { defaultOpen: true },
  outside: [
    [
      'Open twice',
      (s) => {
        void s.openSheet();
        void s.openSheet();
      },
    ],
    [
      'Change default',
      (s, k) => {
        s.defaultOpen = !s.defaultOpen;
        k.log(`default=${s.defaultOpen} open=${s.open}`);
      },
    ],
  ],
});
