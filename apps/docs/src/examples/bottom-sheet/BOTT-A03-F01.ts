import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F01',
  title: 'Handle drag',
  expected: 'Drag the handle up and down: one drag-end is logged per release.',
  props: { snapPoints: 'peek:160px,half:55%,full:90%' },
});
