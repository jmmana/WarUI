import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A03-F19',
  'Optional, skippable and conditional step semantics',
  'Optional steps can be skipped, conditional ones disappear and neither blocks finishing.',
  {
    setup: ({ s, log, button }) => {
      s.steps = [
        { id: 'a', label: 'Required' },
        { id: 'b', label: 'Optional', optional: true },
        { id: 'c', label: 'Only for teams', when: (v) => v.plan === 'team' },
        { id: 'd', label: 'Last' },
      ];
      button('Next then skip', async () => {
        await s.next();
        log(`skip: ${await s.skip()}`);
        log(s.getState().statuses);
      });
      button('Finish', async () => {
        await s.goTo(s.getState().count - 1);
        log(`finished: ${await s.finish()}`);
      });
    },
    code: "s.steps = [{ id: 'a', label: 'Required' }, { id: 'b', label: 'Optional', optional: true }, { id: 'c', label: 'Only for teams', when: (v) => v.plan === 'team' }, { id: 'd', label: 'Last' }];\nbutton('Next then skip', async () => { await s.next(); log(`skip: ${await s.skip()}`); log(s.getState().statuses); });\nbutton('Finish', async () => { await s.goTo(s.getState().count - 1); log(`finished: ${await s.finish()}`); });",
  },
);
