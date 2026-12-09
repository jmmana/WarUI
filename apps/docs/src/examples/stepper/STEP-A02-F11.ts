import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F11',
  'Cancellable Navigation Events',
  'war-before-step-change can be prevented.',
  {
    setup: ({ s, log, button }) => {
      s.on('before-step-change', (event) => {
        if (event.detail.step === 'pay') {
          event.preventDefault();
          log('payment is closed');
        }
      });
      button('goTo cart', () => s.goTo('cart'));
      button('goTo pay', async () => {
        log(`moved: ${await s.goTo('pay')}`);
      });
    },
    code: "s.on('before-step-change', (event) => { if (event.detail.step === 'pay') { event.preventDefault(); log('payment is closed'); } });\nbutton('goTo cart', () => s.goTo('cart'));\nbutton('goTo pay', async () => { log(`moved: ${await s.goTo('pay')}`); });",
  },
);
