import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F04',
  'Unit Test Harness',
  'WarStepperHarness reads steps and drives the stepper as a user would.',
  {
    setup: ({ s, log, button }) => {
      const load = () => import('@warlockcode/warui');
      button('getSteps()', async () => {
        const { WarStepperHarness } = await load();
        const steps = new WarStepperHarness(s).getSteps();
        log(steps.map((step) => `${step.id}: ${step.status}`).join(', '));
      });
      button('next()', async () => {
        const { WarStepperHarness } = await load();
        const harness = new WarStepperHarness(s);
        log(
          `next -> ${await harness.next()}, active ${harness.getActiveIndex()}`,
        );
      });
      button('getStep("cart").isCompleted()', async () => {
        const { WarStepperHarness } = await load();
        log(String(new WarStepperHarness(s).getStep('cart').isCompleted()));
      });
    },
    code: "const harness = new WarStepperHarness(stepper);\nawait harness.next();\nexpect(harness.getStep('cart').isCompleted()).toBe(true);",
  },
);
