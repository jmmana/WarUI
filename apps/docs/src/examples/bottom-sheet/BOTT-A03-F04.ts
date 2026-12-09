import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F04',
  title: 'Distance-based settlement',
  expected:
    'Release before half way to return, past half way to reach the next detent.',
  props: { snapPoints: 'peek:160px,full:90%', velocityThreshold: 100 },
  controls: [
    {
      type: 'number',
      name: 'distanceThreshold',
      label: 'Cut-off share',
      default: 0.5,
      min: 0.1,
      max: 0.9,
    },
  ],
});
