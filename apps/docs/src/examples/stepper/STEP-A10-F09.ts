import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F09',
  'Per-Step Class and Style Overrides',
  'className and style apply to one header.',
  {
    setup: ({ s, log, button }) => {
      button('Mark Payment', async () => {
        s.updateStep('pay', {
          className: 'vip',
          style: 'border:2px solid goldenrod',
        });
        await new Promise((done) => setTimeout(done, 60));
        log(s.shadowRoot!.querySelector('[data-header="pay"]')!.className);
      });
    },
    code: "button('Mark Payment', async () => { s.updateStep('pay', { className: 'vip', style: 'border:2px solid goldenrod' }); await new Promise((done) => setTimeout(done, 60)); log(s.shadowRoot!.querySelector('[data-header=\"pay\"]')!.className); });",
  },
);
