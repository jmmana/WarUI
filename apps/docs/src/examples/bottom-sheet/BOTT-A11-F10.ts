import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A11-F10',
  title: 'Pointer capture & multi-touch drag safety on sheet & handle',
  expected:
    'Only the first primary pointer drags; it is captured and settles on release or cancel.',
  props: { snapPoints: 'peek:200px,full:90%' },
  inside: [
    [
      'Right button drag',
      (s, k) => {
        const h = s.shadowRoot!.querySelector('[part=handle]')!;
        for (const [type, y] of [
          ['pointerdown', 400],
          ['pointermove', 100],
          ['pointerup', 100],
        ] as const)
          h.dispatchEvent(
            new PointerEvent(type, {
              pointerId: 9,
              button: 2,
              clientY: y,
              bubbles: true,
              composed: true,
            }),
          );
        k.log(`secondary button ignored: ${s.snapPoint}`);
      },
    ],
  ],
});
