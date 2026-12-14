import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A06-F07',
  'Stylus buttons and gestures',
  'The pen buttons and a double tap run the actions you map; a hint lists them and a switch turns the mapping off.',
  {
    attributes: [['stylus-hint', true]],
    setup: ({ s, log, button }) => {
      s.stylusButtons = { barrel: 'undo', eraser: 'erase', double: 'redo' };
      s.addEventListener('war-stylus', (event) =>
        log(
          `stylus action: ${(event as CustomEvent<{ action: string }>).detail.action}`,
        ),
      );
      const press = (init: PointerEventInit) => {
        const surface = s.shadowRoot!.querySelector('svg[role="application"]')!;
        surface.dispatchEvent(
          new PointerEvent('pointerdown', {
            bubbles: true,
            cancelable: true,
            pointerId: 7,
            pointerType: 'pen',
            ...init,
          }),
        );
        surface.dispatchEvent(
          new PointerEvent('pointerup', {
            bubbles: true,
            pointerId: 7,
            pointerType: 'pen',
          }),
        );
      };
      button('Sign', () =>
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]),
      );
      button('Press the side button', () => press({ button: 2 }));
      button('Press the eraser end', () =>
        press({ button: 5, clientX: 0, clientY: 0 }),
      );
      button('Switch mapping off or on', () => {
        s.noStylusButtons = !s.noStylusButtons;
        log(`mapping ${s.noStylusButtons ? 'off' : 'on'}`);
      });
    },
    code: "s.stylusButtons = { barrel: 'undo', eraser: 'erase', double: 'redo' };\ns.addEventListener('war-stylus', (e) => log(e.detail.action));\ns.noStylusButtons = true; // the buttons draw like the tip",
  },
);
