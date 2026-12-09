import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A14-F06',
  'Deterministic Test Mode',
  'A fixed clock and reduced motion give repeatable output.',
  {
    setup: ({ s, log, button }) => {
      s.clock = () => 1000;
      s.motion = 'reduce';
      button('Next', async () => {
        await s.next();
        log(s.getSnapshot().at);
        log(
          s
            .getEventLog()
            .slice(-2)
            .map((e) => `${e.type}@${e.at}`)
            .join(),
        );
      });
    },
    code: "s.clock = () => 1000;\ns.motion = 'reduce';\nbutton('Next', async () => { await s.next(); log(s.getSnapshot().at); log(s.getEventLog().slice(-2).map((e) => `${e.type}@${e.at}`).join()); });",
  },
);
