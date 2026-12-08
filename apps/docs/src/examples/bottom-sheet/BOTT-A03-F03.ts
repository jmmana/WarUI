import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F03',
  title: 'Directional intent lock',
  expected:
    'Tiny movements do nothing and sideways drags are ignored; once vertical, the drag stays vertical.',
  props: {
    snapPoints: 'peek:200px,full:90%',
    inputProfiles: { mouse: { slop: 12 }, touch: { slop: 16 } },
  },
});
