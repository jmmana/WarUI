import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F04',
  title: 'Expansion-first scrolling',
  expected:
    'Below the tallest detent an upward swipe on the list expands first; at the top it scrolls.',
  props: { snapPoints: 'half:50%,full:90%', expandOnScroll: true },
  controls: [
    {
      type: 'checkbox',
      name: 'expandOnScroll',
      label: 'Expand first',
      default: true,
    },
  ],
  body: (k) => k.rows(40),
});
