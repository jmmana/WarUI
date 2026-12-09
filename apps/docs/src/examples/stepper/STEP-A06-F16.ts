import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A06-F16',
  'Guarded Swipe with Rubber-Band Feedback',
  'Where there is no step to go to, the panel resists and springs back.',
  {
    attributes: [
      ['swipe', true],
      ['linear', true],
    ],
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
      button('Swipe right on step 1', () => swipe(120));
      button('Swipe left', () => swipe(-120));
    },
    code: "const swipe = async (dx: number) => { await s.updateComplete; const node = s.shadowRoot!.querySelector<HTMLElement>('.panel:not([hidden])')!; const fire = (type: string, x: number) => node.dispatchEvent(new PointerEvent(type, { pointerId: 5, clientX: x, bubbles: true, composed: true })); fire('pointerdown', 200); fire('pointermove', 200 + dx); const over = s.style.getPropertyValue('--_over'); fire('pointerup', 200 + dx); await new Promise((done) => setTimeout(done, 40)); log(`followed finger by ${over}, now ${s.getState().id}`); };\nbutton('Swipe right on step 1', () => swipe(120));\nbutton('Swipe left', () => swipe(-120));",
  },
);
