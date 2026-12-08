import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F10',
  title: 'Viewport resize reconciliation',
  expected:
    'Resize the box: the active id survives and one geometry event is logged.',
  props: { snapPoints: 'peek:30%,half:60%' },
  inside: [
    [
      'Resize host',
      (s, k) => {
        k.stage.style.minBlockSize =
          k.stage.style.minBlockSize === '22rem' ? '30rem' : '22rem';
        s.refresh();
        k.log(`active ${s.snapPoint} ${s.height}px`);
      },
    ],
  ],
});
