import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F10',
  title: 'Pointer cancellation recovery',
  expected:
    'A cancelled pointer returns to the committed detent without closing, and the next drag works.',
  props: { snapPoints: 'peek:200px,full:90%' },
  inside: [
    [
      'Simulate pointercancel',
      (s, k) => {
        const handle = s.shadowRoot?.querySelector('[part=handle]');
        const send = (type: string, y: number) =>
          handle?.dispatchEvent(
            new PointerEvent(type, {
              pointerId: 7,
              button: 0,
              clientY: y,
              bubbles: true,
              composed: true,
            }),
          );
        send('pointerdown', 400);
        send('pointermove', 200);
        send('pointercancel', 200);
        k.log(`after cancel: ${s.snapPoint}, open=${s.open}`);
      },
    ],
  ],
});
