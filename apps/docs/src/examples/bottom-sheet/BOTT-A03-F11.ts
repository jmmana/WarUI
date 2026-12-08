import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A03-F11',
  title: 'Multitouch arbitration',
  expected:
    'A second finger cannot steal the drag; only the first pointer settles it.',
  props: { snapPoints: 'peek:200px,full:90%' },
  inside: [
    [
      'Simulate two pointers',
      (s, k) => {
        const handle = s.shadowRoot?.querySelector('[part=handle]');
        const send = (type: string, id: number, y: number) =>
          handle?.dispatchEvent(
            new PointerEvent(type, {
              pointerId: id,
              button: 0,
              clientY: y,
              bubbles: true,
              composed: true,
            }),
          );
        send('pointerdown', 1, 400);
        send('pointerdown', 2, 400);
        send('pointermove', 2, 600);
        k.log('second pointer ignored');
        send('pointermove', 1, 100);
        send('pointerup', 1, 100);
      },
    ],
  ],
});
