import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F19',
  'Step Model Validation and Dev Diagnostics',
  'audit() and debug report duplicate ids and missing labels.',
  {
    attributes: [['debug', true]],
    setup: ({ s, log, button }) => {
      button('Break the model', async () => {
        s.steps = [{ id: 'a', label: 'A' }, { id: 'a' }];
        await new Promise((done) => setTimeout(done, 60));
        for (const problem of s.audit()) log(problem.message);
      });
    },
    code: "button('Break the model', async () => { s.steps = [{ id: 'a', label: 'A' }, { id: 'a' }]; await new Promise((done) => setTimeout(done, 60)); for (const problem of s.audit()) log(problem.message); });",
  },
);
