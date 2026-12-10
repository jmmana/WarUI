import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F07',
  'Async and Validation-Aware Harness',
  'The harness awaits an async validator, reports isValidating while it runs and reads the error text.',
  {
    setup: ({ s, log, button }) => {
      s.validators = {
        cart: () =>
          new Promise((resolve) =>
            setTimeout(() => resolve('Postal code invalid'), 600),
          ),
      };
      button('await harness.next()', async () => {
        const { WarStepperHarness } = await import('@warlockcode/warui');
        const harness = new WarStepperHarness(s);
        const moved = harness.next();
        await s.updateComplete;
        log(`isValidating: ${harness.isValidating()}`);
        log(`moved: ${await moved}`);
        log(`error: ${harness.getStep('cart').getErrorText()}`);
      });
    },
    code: "await harness.next();\nexpect(harness.getStep('cart').getErrorText()).toBe('Postal code invalid');",
  },
);
