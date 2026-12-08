import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F05',
  title: 'Velocity-based settlement',
  expected:
    'A quick flick advances even over a short distance; a slow drag falls back to distance.',
  props: { snapPoints: 'peek:160px,half:55%,full:90%' },
  controls: [
    {
      type: 'number',
      name: 'velocityThreshold',
      label: 'Flick speed px/ms',
      default: 0.5,
      min: 0.1,
      max: 3,
    },
    {
      type: 'number',
      name: 'velocityWindow',
      label: 'Sample window ms',
      default: 100,
      min: 20,
      max: 400,
    },
  ],
});
