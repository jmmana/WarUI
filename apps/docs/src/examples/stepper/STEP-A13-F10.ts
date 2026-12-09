import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F10',
  'Cancellable beforeStepChange',
  'preventDefault keeps the step.',
  {
    setup: ({ s, log, button }) => {
      let block = true;
      s.on('before-step-change', (event) => {
        if (block) event.preventDefault();
      });
      button('Next', async () => {
        log(`moved: ${await s.next()}`);
      });
      button('Allow', () => {
        block = false;
      });
    },
    code: "let block = true;\ns.on('before-step-change', (event) => { if (block) event.preventDefault(); });\nbutton('Next', async () => { log(`moved: ${await s.next()}`); });\nbutton('Allow', () => { block = false; });",
  },
);
