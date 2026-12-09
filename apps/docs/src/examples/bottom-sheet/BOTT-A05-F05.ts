import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F05',
  title: 'Nested scroll target arbitration',
  expected:
    'The inner editor consumes its own scrolling; only when it is exhausted does the sheet move.',
  props: { snapPoints: 'half:60%,full:90%' },
  body: (k) => [
    k.el(
      'div',
      { style: 'overflow:auto;block-size:8rem;border:1px solid currentColor' },
      ...k.rows(15, 'Line'),
    ),
    ...k.rows(6),
  ],
});
