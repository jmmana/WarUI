import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A10-F06',
  title:
    'Native Top-Layer stacking (useTopLayer) & nested stacked bottom sheets',
  expected:
    'The modal sits above any z-index; nested sheets close top first and parents scale back.',
  page: true,
  props: { snapPoints: 'half:60%' },
  body: (k) => {
    const child = k.el(
      'war-bottom-sheet',
      { heading: 'On top', 'scale-parents': '', 'snap-points': '220px' },
      k.p('Escape closes me first.'),
    );
    return [k.button('Open nested', () => child.openSheet()), child];
  },
  setup: (_s, k) =>
    k.stage.append(
      k.el(
        'div',
        {
          style:
            'position:relative;z-index:2147483647;padding:0.5rem;background:#facc15;color:#000',
        },
        'z-index 2147483647',
      ),
    ),
});
