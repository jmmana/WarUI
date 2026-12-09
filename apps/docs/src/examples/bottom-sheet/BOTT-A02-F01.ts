import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F01',
  title: 'Mixed-unit snap points',
  expected:
    'Step the handle through a pixel, a percentage and a content-sized detent.',
  props: { snapPoints: 'pixels:150px,percent:60%,content' },
  body: (k) => k.rows(8),
});
