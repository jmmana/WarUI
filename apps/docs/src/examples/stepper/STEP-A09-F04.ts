import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A09-F04',
  'Native Digit Systems for Step Numbers',
  'numbering-system writes numbers in other digits.',
  {
    setup: ({ s, log, button }) => {
      const marks = () =>
        log(
          [...s.shadowRoot!.querySelectorAll('.marker')]
            .map((m) => m.textContent!.trim())
            .join(' '),
        );
      for (const system of ['latn', 'arab', 'deva', 'thai'])
        button(system, async () => {
          s.numberingSystem = system;
          await s.updateComplete;
          marks();
        });
    },
    code: "const marks = () => log([...s.shadowRoot!.querySelectorAll('.marker')].map((m) => m.textContent!.trim()).join(' '));\nfor (const system of ['latn', 'arab', 'deva', 'thai']) button(system, async () => { s.numberingSystem = system; await s.updateComplete; marks(); });",
  },
);
