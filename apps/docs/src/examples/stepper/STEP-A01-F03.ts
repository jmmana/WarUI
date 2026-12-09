import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A01-F03',
  'Step Identifiers',
  'Every step has an id used by events, state and goTo.',
  {
    setup: ({ s, log, button }) => {
      button('goTo("pay")', async () => {
        await s.goTo('pay');
        log(s.getState().id);
      });
      button('Ids', () =>
        log(
          s.getState().count +
            ' steps, visited ' +
            s.getState().visited.join(', '),
        ),
      );
    },
    code: "button('goTo(\"pay\")', async () => { await s.goTo('pay'); log(s.getState().id); });\nbutton('Ids', () => log(s.getState().count + ' steps, visited ' + s.getState().visited.join(', ')));",
  },
);
