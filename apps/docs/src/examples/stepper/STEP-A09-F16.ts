import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F16',
  'Bidirectional Text Isolation in Labels',
  'Labels are wrapped in bdi.',
  {
    setup: ({ s, log, button }) => {
      s.updateStep('cart', { label: 'السلة (3 items)' });
      button('Count', async () => {
        await new Promise((done) => setTimeout(done, 60));
        log(`${s.shadowRoot!.querySelectorAll('bdi').length} bdi elements`);
      });
    },
    code: "s.updateStep('cart', { label: 'السلة (3 items)' });\nbutton('Count', async () => { await new Promise((done) => setTimeout(done, 60)); log(`${s.shadowRoot!.querySelectorAll('bdi').length} bdi elements`); });",
  },
);
