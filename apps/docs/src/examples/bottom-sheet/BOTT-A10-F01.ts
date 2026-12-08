import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A10-F01',
  title:
    'Plain JavaScript & TypeScript Custom Element API (<war-bottom-sheet>)',
  expected:
    'Drive the element from plain script with openSheet, closeSheet, toggleSheet and snapTo.',
  props: { snapPoints: 'peek:200px,full:90%', modal: false },
  outside: [
    ['toggleSheet', (s) => s.toggleSheet()],
    ['snapTo(1)', (s, k) => k.log(JSON.stringify(s.snapTo(1)))],
    ['closeSheet', (s) => s.closeSheet()],
  ],
});
