import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A05-F11',
  title: 'Programmatic body scroll commands',
  expected:
    'Scroll to a marker or an offset; out-of-range values are clamped and unknown markers fail.',
  props: { snapPoints: 'half:65%' },
  body: (k) => {
    const rows = k.rows(30);
    rows[19]?.setAttribute('data-war-marker', 'twenty');
    return [
      k.button('Marker', () => k.sheet.scrollBodyTo('twenty')),
      k.button('Offset 99999', () => k.sheet.scrollBodyTo(99999)),
      k.button('Unknown', () =>
        k.log(`found: ${k.sheet.scrollBodyTo('missing')}`),
      ),
      ...rows,
    ];
  },
});
