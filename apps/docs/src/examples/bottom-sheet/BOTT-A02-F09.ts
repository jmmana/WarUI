import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F09',
  title: 'Width and alignment constraints',
  expected:
    'The width is capped and never exceeds a narrow host; alignment changes keep the height.',
  props: {
    snapPoints: 'half:50%',
    desktopMaxWidth: '20rem',
    minWidth: '16rem',
  },
  inside: [
    [
      'Start',
      (s) => {
        s.align = 'start';
      },
    ],
    [
      'Center',
      (s) => {
        s.align = 'center';
      },
    ],
    [
      'End',
      (s) => {
        s.align = 'end';
      },
    ],
  ],
});
