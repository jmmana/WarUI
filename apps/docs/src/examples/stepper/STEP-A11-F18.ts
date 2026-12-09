import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F18',
  'Unsaved-Changes Guard on Navigation',
  'A guard can refuse to leave a step with unsaved changes.',
  {
    setup: ({ s, log, button }) => {
      s.updateStep('cart', { beforeLeave: () => !s.isDirty('cart') });
      button('Change', () => s.setValue('cart', 2));
      button('Next', async () => {
        log(`moved: ${await s.next()}`);
      });
      button('Save', () => s.save());
    },
    code: "s.updateStep('cart', { beforeLeave: () => !s.isDirty('cart') });\nbutton('Change', () => s.setValue('cart', 2));\nbutton('Next', async () => { log(`moved: ${await s.next()}`); });\nbutton('Save', () => s.save());",
  },
);
