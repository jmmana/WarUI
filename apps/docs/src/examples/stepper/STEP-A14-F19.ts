import { WarStepperHarness, warStepperRunInteraction } from '@warlockcode/warui';
import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample('STEP-A14-F19', 'Story Interaction Tests', 'Scripts drive the stepper through the harness and log each step.', {
  setup: ({ s, log, button }) => {
    const run = async (expectWrong: boolean) => {
      s.reset();
      const entries = await warStepperRunInteraction(new WarStepperHarness(s), [
        { name: 'next', run: (h) => h.next(), expectActive: 1 },
        { name: 'back', run: (h) => h.back(), expectActive: expectWrong ? 5 : 0 },
      ]);
      for (const e of entries) log(`#${e.index} ${e.name} ${e.ok ? 'pass' : `FAIL ${e.message}`}`);
    };
    button('Run script', () => run(false));
    button('Inject failure', () => run(true));
  },
  code: 'await warStepperRunInteraction(new WarStepperHarness(s), script);',
});
