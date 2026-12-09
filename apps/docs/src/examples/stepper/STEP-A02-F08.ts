import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A02-F08',
  'Synchronous beforeLeave Guard',
  'A guard that returns false keeps the user on the step.',
  {
    setup: ({ s, log, button }) => {
      let agreed = false;
      s.updateStep('cart', { beforeLeave: () => agreed });
      button('Next', async () => {
        log(`moved: ${await s.next()}`);
      });
      button('Accept terms', () => {
        agreed = true;
        log('accepted');
      });
    },
    code: "let agreed = false;\ns.updateStep('cart', { beforeLeave: () => agreed });\nbutton('Next', async () => { log(`moved: ${await s.next()}`); });\nbutton('Accept terms', () => { agreed = true; log('accepted'); });",
  },
);
