import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F03',
  'Memoised Step Headers',
  'Header nodes are reused across changes.',
  {
    setup: ({ s, log, button }) => {
      button('Next and compare', async () => {
        const before = s.shadowRoot!.querySelector('[data-header="review"]');
        await s.next();
        await s.updateComplete;
        log(
          `same node: ${before === s.shadowRoot!.querySelector('[data-header="review"]')}`,
        );
      });
    },
    code: "button('Next and compare', async () => { const before = s.shadowRoot!.querySelector('[data-header=\"review\"]'); await s.next(); await s.updateComplete; log(`same node: ${before === s.shadowRoot!.querySelector('[data-header=\"review\"]')}`); });",
  },
);
