import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F06',
  'Virtualised Horizontal Header Strip',
  'virtualize draws a window of headers.',
  {
    attributes: [['virtualize', true]],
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
        list.scrollLeft = 14000;
        await new Promise((done) => setTimeout(done, 150));
        log(
          `first drawn: ${s.shadowRoot!.querySelector<HTMLElement>('[data-header]')!.dataset.header}`,
        );
      });
    },
    code: "s.steps = Array.from({ length: 500 }, (_, i) => ({ id: `s${i + 1}`, label: `Step ${i + 1}`, content: `Content ${i + 1}` }));\nbutton('Count', async () => { await s.updateComplete; log(`${s.shadowRoot!.querySelectorAll('[data-header]').length} of ${s.getState().count} drawn`); });\nbutton('Scroll', async () => { const list = s.shadowRoot!.querySelector('ol')!; list.scrollLeft = 14000; await new Promise((done) => setTimeout(done, 150)); log(`first drawn: ${s.shadowRoot!.querySelector<HTMLElement>('[data-header]')!.dataset.header}`); });",
  },
);
