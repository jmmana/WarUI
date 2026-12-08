import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F02',
  title: 'Dedicated content drag zones',
  expected:
    'The coloured strip is a drag zone and its button still clicks; dragging elsewhere in the body does nothing.',
  props: { snapPoints: 'peek:260px,full:90%', scrollHandoff: false },
  body: (k) => [
    k.el(
      'div',
      {
        'data-war-drag': '',
        style:
          'touch-action:none;padding:0.75rem;background:color-mix(in srgb, currentColor 12%, transparent)',
      },
      'Drag me ',
      k.button('Still a button', () => k.log('button clicked')),
    ),
    k.p('This paragraph is not a drag zone.'),
  ],
});
