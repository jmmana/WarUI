import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F01',
  title: 'Body scroll ownership',
  expected:
    'Scroll the body: the header stays put and the viewport follows the detent.',
  props: { snapPoints: 'half:55%,full:90%' },
  body: (k) => k.rows(40),
});
