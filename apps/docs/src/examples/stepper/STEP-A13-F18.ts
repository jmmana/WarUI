import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F18',
  'TypeScript Generics: Typed Step Ids, Data and Event Map',
  'Steps and state have exported types; ids are plain strings, with no generics.',
  {
    setup: ({ s, log }) => {
      const steps: import('@warlockcode/warui').WarStepperStep[] = [
        { id: 'typed', label: 'Typed step', data: { n: 1 } },
      ];
      const state: import('@warlockcode/warui').WarStepperState = s.getState();
      s.steps = steps;
      log(Object.keys(state).join(', '));
    },
    code: "const steps: import('@warlockcode/warui').WarStepperStep[] = [{ id: 'typed', label: 'Typed step', data: { n: 1 } }];\nconst state: import('@warlockcode/warui').WarStepperState = s.getState();\ns.steps = steps;\nlog(Object.keys(state).join(', '));",
  },
);
