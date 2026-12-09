import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F07',
  'Virtualised Vertical Stepper',
  'The vertical list is windowed while scrolling.',
  {
    attributes: [
      ['virtualize', true],
      ['orientation', 'vertical'],
    ],
    setup: ({ s, log, button }) => {
      s.steps = Array.from({ length: 500 }, (_, i) => ({
        id: `s${i + 1}`,
        label: `Step ${i + 1}`,
        content: `Content ${i + 1}`,
      }));
      button('Count', async () => {
        await s.updateComplete;
        log(
          `${s.shadowRoot!.querySelectorAll('[data-header]').length} of ${s.getState().count} drawn`,
        );
      });
      button('Scroll', async () => {
        const list = s.shadowRoot!.querySelector('ol')!;
        list.scrollTop = 9600;
        await new Promise((done) => setTimeout(done, 150));
        log(
          `first drawn: ${s.shadowRoot!.querySelector<HTMLElement>('[data-header]')!.dataset.header}`,
        );
      });
    },
    code: "s.steps = Array.from({ length: 500 }, (_, i) => ({ id: `s${i + 1}`, label: `Step ${i + 1}`, content: `Content ${i + 1}` }));\nbutton('Count', async () => { await s.updateComplete; log(`${s.shadowRoot!.querySelectorAll('[data-header]').length} of ${s.getState().count} drawn`); });\nbutton('Scroll', async () => { const list = s.shadowRoot!.querySelector('ol')!; list.scrollTop = 9600; await new Promise((done) => setTimeout(done, 150)); log(`first drawn: ${s.shadowRoot!.querySelector<HTMLElement>('[data-header]')!.dataset.header}`); });",
  },
);
