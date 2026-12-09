import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F09',
  'Acquiring the Instance in Each Framework',
  'Query the element, or use a framework ref to the same object.',
  {
    setup: ({ s, stage, log, button }) => {
      button('Query', () => {
        const found = stage.querySelector('war-stepper')!;
        log(`${found === s}: ${found.getState().id}`);
      });
    },
    code: "button('Query', () => { const found = stage.querySelector('war-stepper')!; log(`${found === s}: ${found.getState().id}`); });",
  },
);
