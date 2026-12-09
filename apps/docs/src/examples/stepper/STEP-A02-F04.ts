import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F04',
  'Clickable Headers with Per-Step Enable Rules',
  'Disabled steps and canGoTo() say which headers respond.',
  {
    setup: ({ s, log, button }) => {
      s.updateStep('pay', { disabled: true });
      button('Rules', async () => {
        await new Promise((done) => setTimeout(done, 60));
        log(
          ['cart', 'address', 'pay', 'review']
            .map((id) => `${id}: ${s.canGoTo(id)}`)
            .join(', '),
        );
      });
      button('Headers off', () => {
        s.headerClickable = false;
        log('headerClickable false');
      });
    },
    code: "s.updateStep('pay', { disabled: true });\nbutton('Rules', async () => { await new Promise((done) => setTimeout(done, 60)); log(['cart', 'address', 'pay', 'review'].map((id) => `${id}: ${s.canGoTo(id)}`).join(', ')); });\nbutton('Headers off', () => { s.headerClickable = false; log('headerClickable false'); });",
  },
);
