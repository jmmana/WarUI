import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F12',
  'Step Tooltips',
  'tooltip shows on hovering a header.',
  {
    setup: ({ s, log, button }) => {
      s.updateStep('pay', { tooltip: 'Cards and bank transfer' });
      button('Read', async () => {
        await new Promise((done) => setTimeout(done, 60));
        log(
          s.shadowRoot!.querySelector<HTMLElement>('[data-header="pay"]')!
            .title,
        );
      });
    },
    code: "s.updateStep('pay', { tooltip: 'Cards and bank transfer' });\nbutton('Read', async () => { await new Promise((done) => setTimeout(done, 60)); log(s.shadowRoot!.querySelector<HTMLElement>('[data-header=\"pay\"]')!.title); });",
  },
);
