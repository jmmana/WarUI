import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F15',
  'Swipe Gestures on Touch Devices',
  'swipe moves between steps with a horizontal drag.',
  {
    attributes: [['swipe', true]],
    setup: ({ s, log, button }) => {
      const swipe = async (dx: number) => {
        await s.updateComplete;
        const node = s.shadowRoot!.querySelector<HTMLElement>(
          '.panel:not([hidden])',
        )!;
        const fire = (type: string, x: number) =>
          node.dispatchEvent(
            new PointerEvent(type, {
              pointerId: 5,
              clientX: x,
              bubbles: true,
              composed: true,
            }),
          );
        fire('pointerdown', 200);
        fire('pointermove', 200 + dx);
        const over = s.style.getPropertyValue('--_over');
        fire('pointerup', 200 + dx);
        await new Promise((done) => setTimeout(done, 40));
        log(`followed finger by ${over}, now ${s.getState().id}`);
      };
      button('Swipe left', () => swipe(-120));
      button('Swipe right', () => swipe(120));
    },
    code: "const swipe = async (dx: number) => { await s.updateComplete; const node = s.shadowRoot!.querySelector<HTMLElement>('.panel:not([hidden])')!; const fire = (type: string, x: number) => node.dispatchEvent(new PointerEvent(type, { pointerId: 5, clientX: x, bubbles: true, composed: true })); fire('pointerdown', 200); fire('pointermove', 200 + dx); const over = s.style.getPropertyValue('--_over'); fire('pointerup', 200 + dx); await new Promise((done) => setTimeout(done, 40)); log(`followed finger by ${over}, now ${s.getState().id}`); };\nbutton('Swipe left', () => swipe(-120));\nbutton('Swipe right', () => swipe(120));",
  },
);
