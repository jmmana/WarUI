import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A13-F15',
  'Programmatic Event Subscription: on, off and once',
  'on() returns its own off, and once() fires once.',
  {
    setup: ({ s, log, button }) => {
      s.once('step-change', () => log('once'));
      const off = s.on('step-change', () => log('on'));
      button('Next', () => s.next());
      button('off()', () => {
        off();
        log('removed');
      });
    },
    code: "s.once('step-change', () => log('once'));\nconst off = s.on('step-change', () => log('on'));\nbutton('Next', () => s.next());\nbutton('off()', () => { off(); log('removed'); });",
  },
);
