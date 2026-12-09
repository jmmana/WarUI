import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F03',
  title: 'Scroll-to-sheet handoff',
  expected:
    'Pull down with the list scrolled and it scrolls; at the top the same pull moves the sheet.',
  props: { snapPoints: 'half:55%,full:90%', defaultSnapPoint: 'full' },
  controls: [
    {
      type: 'checkbox',
      name: 'scrollHandoff',
      label: 'Hand off to sheet',
      default: true,
    },
  ],
  body: (k) => k.rows(40),
});
