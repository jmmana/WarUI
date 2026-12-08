import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F06',
  title: 'Minimum and maximum height',
  expected:
    'The low detent clamps to the minimum and the high one to the maximum; invert them for a configuration error.',
  props: { snapPoints: 'low:40px,high:100%', minHeight: 180, maxHeight: 340 },
  inside: [
    [
      'Invert limits',
      (s) => {
        s.minHeight = 400;
      },
    ],
  ],
});
