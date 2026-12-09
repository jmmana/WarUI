import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F13',
  'Logical Properties and RTL-Safe Styling',
  'Layout uses logical properties, so dir flips it without overrides.',
  {
    setup: ({ s, log, button }) => {
      button('Flip', () => {
        s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl';
        s.requestUpdate();
        log(`dir ${s.dir}`);
      });
    },
    code: "button('Flip', () => { s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl'; s.requestUpdate(); log(`dir ${s.dir}`); });",
  },
);
