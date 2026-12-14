import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F05',
  'Fixture Factories for Step Data',
  'createStepFixtures builds the same steps for the same seed, with optional and error steps.',
  {
    setup: ({ s, log, button }) => {
      const build = async (seed: number) => {
        const { createStepFixtures } = await import('@warlockcode/warui');
        s.steps = createStepFixtures({
          count: 8,
          optional: [2, 5],
          error: [4],
          seed,
        });
        log(`seed ${seed}: ${s.steps.map((step) => step.label).join(', ')}`);
      };
      button('Seed 1', () => build(1));
      button('Seed 2', () => build(2));
    },
    code: 'stepper.steps = createStepFixtures({ count: 12, optional: [3, 7], error: [5], seed: 1 });',
  },
);
