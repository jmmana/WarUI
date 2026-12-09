import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A12-F10',
  'Tree-Shakeable Modular Feature Imports',
  'The stepper registers from its own module.',
  {
    setup: ({ log, button }) => {
      button('Import', async () => {
        const module =
          await import('@warlockcode/warui/components/stepper/war-stepper');
        log(`exports: ${Object.keys(module).join()}`);
      });
    },
    code: "button('Import', async () => { const module = await import('@warlockcode/warui/components/stepper/war-stepper'); log(`exports: ${Object.keys(module).join()}`); });",
  },
);
