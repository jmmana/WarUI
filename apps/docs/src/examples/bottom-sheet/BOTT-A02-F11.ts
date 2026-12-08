import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F11',
  title: 'Breakpoint-specific detent sets',
  expected:
    'Narrow hosts use one detent set and wide hosts another; the shared id stays selected.',
  props: {
    profiles: [
      { minWidth: 0, snapPoints: 'half:50%,full:90%' },
      { minWidth: 600, snapPoints: 'half:35%,side:70%', initial: 'half' },
    ],
  },
  inside: [
    [
      'Toggle narrow host',
      (s, k) => {
        k.stage.style.maxInlineSize = k.stage.style.maxInlineSize
          ? ''
          : '24rem';
        s.refresh();
        k.log(s.detents.map((d) => d.id).join(', '));
      },
    ],
  ],
});
