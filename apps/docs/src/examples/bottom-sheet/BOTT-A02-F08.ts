import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F08',
  title: 'Bottom anchor offset',
  expected:
    'The sheet floats above a bottom bar by the offset; zero restores ordinary anchoring.',
  props: { snapPoints: 'half:50%', bottomOffset: 56, modal: false },
  inside: [
    [
      'Offset 0',
      (s) => {
        s.bottomOffset = 0;
      },
    ],
    [
      'Offset 56',
      (s) => {
        s.bottomOffset = 56;
      },
    ],
  ],
});
