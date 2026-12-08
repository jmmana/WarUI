import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F12',
  title: 'Gesture input profiling',
  expected:
    'Mouse dragging is off so text can be selected; touch and pen use their own thresholds.',
  props: {
    snapPoints: 'peek:200px,full:90%',
    inputProfiles: {
      mouse: { enabled: false },
      touch: { slop: 10 },
      pen: { slop: 4 },
    },
  },
});
