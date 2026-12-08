import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F07',
  title: 'Elastic edge resistance',
  expected:
    'Pull past the ends: movement is damped and capped, then settles on a legal detent.',
  props: { snapPoints: 'half:50%', dismissible: false },
  controls: [
    {
      type: 'number',
      name: 'resistance',
      label: 'Resistance factor',
      default: 0.35,
      min: 0,
      max: 1,
    },
    {
      type: 'number',
      name: 'resistanceCap',
      label: 'Cap px',
      default: 48,
      min: 0,
      max: 160,
    },
  ],
});
