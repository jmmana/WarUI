import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F02',
  title:
    'Seamless scroll-vs-drag gesture handoff inside scrollable sheet bodies',
  expected:
    'Scroll the list freely; at the top a downward pull drags the sheet, and the header always does.',
  props: { snapPoints: 'half:55%,full:90%', defaultSnapPoint: 'full' },
  body: (k) => k.rows(50),
});
