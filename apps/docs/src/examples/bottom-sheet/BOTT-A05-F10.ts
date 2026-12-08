import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F10',
  title: 'Content anchor preservation',
  expected:
    'Scroll down, then add or remove rows above: the row you read stays in place.',
  props: { snapPoints: 'half:65%', preserveAnchor: true },
  body: (k) => k.rows(40),
  inside: [
    [
      'Insert above',
      (s, k) => s.prepend(...k.rows(3, `New${s.childElementCount}`)),
    ],
    ['Remove first', (s) => s.querySelector('[id]')?.remove()],
  ],
});
