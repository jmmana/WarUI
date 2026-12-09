import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F18',
  'Batched Resize Observation',
  'All steppers share one ResizeObserver.',
  {
    setup: async ({ log, button, make }) => {
      const { WarStepper } = await import('@warlockcode/warui');
      button('Add 5', async () => {
        const many = Array.from({ length: 5 }, () => make());
        await many.at(-1)!.updateComplete;
        log(WarStepper.getSharedObserverStats());
      });
    },
    code: "const { WarStepper } = await import('@warlockcode/warui');\nbutton('Add 5', async () => { const many = Array.from({ length: 5 }, () => make()); await many.at(-1)!.updateComplete; log(WarStepper.getSharedObserverStats()); });",
  },
);
