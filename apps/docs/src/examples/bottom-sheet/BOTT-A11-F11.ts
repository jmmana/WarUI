import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F11',
  title: 'Large scrollable list & media rendering inside sheet (1,000+ items)',
  expected:
    'A thousand rows open and drag smoothly because the body is layout-contained.',
  props: { snapPoints: 'half:60%,full:92%' },
  body: (k) => k.rows(1000),
});
