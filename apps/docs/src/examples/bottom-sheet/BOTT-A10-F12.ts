import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A10-F12',
  title:
    'Headless bottom-sheet physics & detent controller (createBottomSheetController)',
  expected:
    'The headless controller gives the same detents to your own markup; destroy removes its listeners.',
  body: (k) => {
    const grip = k.el(
      'div',
      {
        style:
          'cursor:grab;padding:0.5rem;background:#334155;color:#fff;touch-action:none',
      },
      'Drag my own markup',
    );
    const surface = k.el(
      'div',
      { style: 'overflow:hidden;border:2px solid #334155' },
      grip,
      'Plain div',
    );
    const box = k.el(
      'div',
      { style: 'height:12rem;display:flex;align-items:flex-end' },
      surface,
    );
    surface.style.inlineSize = '100%';
    let controller:
      { snapTo(id: string): boolean; destroy(): void } | undefined;
    void import('@warlockcode/warui').then(
      ({ createBottomSheetController }) => {
        controller = createBottomSheetController({
          surface,
          handle: grip,
          snapPoints: 'low:60px,high:180px',
          available: () => 200,
          onSettle: (id) => k.log(`controller ${id}`),
        });
      },
    );
    return [
      box,
      k.button('Snap high', () => controller?.snapTo('high')),
      k.button('destroy()', () => controller?.destroy()),
    ];
  },
});
