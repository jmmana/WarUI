import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F03',
  title:
    'Scrollbar-compensated body scroll lock (lockBodyScroll) with zero layout shift',
  expected:
    'The page lock keeps the page width and is reference counted across stacked sheets.',
  page: true,
  body: (k) => {
    const second = k.el(
      'war-bottom-sheet',
      { heading: 'Second lock', 'snap-points': '200px' },
      'Close me: the page stays locked.',
    );
    second.addEventListener('war-after-close', () =>
      k.log(`still locked: ${k.doc.documentElement.style.overflow}`),
    );
    return [k.button('Stack another', () => second.openSheet()), second];
  },
  setup: (sheet, k) =>
    sheet.addEventListener('war-after-close', () =>
      k.log(`unlocked: "${k.doc.documentElement.style.overflow}"`),
    ),
});
