import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F07',
  title: 'prefers-reduced-motion instant snap & backdrop fade suppression',
  expected:
    'With reduced motion on in your system, opening, snapping and the scrim are instant and there is no overshoot.',
  props: { snapPoints: 'peek:200px,full:90%' },
  inside: [
    [
      'Report preference',
      (s, k) => {
        const m = k.doc.defaultView!.matchMedia(
          '(prefers-reduced-motion: reduce)',
        );
        k.log(`reduce=${m.matches} instant=${s.hasAttribute('data-instant')}`);
      },
    ],
  ],
});
