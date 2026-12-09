import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F12',
  title: 'Scroll boundary events',
  expected: 'The log reports reaching and leaving each end, once per change.',
  props: { snapPoints: 'half:55%' },
  body: (k) => k.rows(30),
});
