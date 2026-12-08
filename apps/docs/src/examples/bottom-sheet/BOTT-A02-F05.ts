import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A02-F05',
  title: 'Content-sized detent updates',
  expected:
    'Add rows: the content detent grows with them and stops at the maximum height.',
  props: { snapPoints: 'content', maxHeight: 400 },
  body: (k) => k.rows(2),
  inside: [['Add rows', (s, k) => s.append(...k.rows(3, 'New'))]],
});
