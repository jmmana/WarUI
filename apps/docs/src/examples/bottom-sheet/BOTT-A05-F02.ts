import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F02',
  title: 'Modal background scroll lock',
  expected:
    'The page behind cannot scroll while the modal is open, the body can, and the position is restored.',
  page: true,
  body: (k) => k.rows(30),
  inside: [
    [
      'Report page overflow',
      (_s, k) =>
        k.log(`html overflow: ${k.doc.documentElement.style.overflow}`),
    ],
  ],
});
