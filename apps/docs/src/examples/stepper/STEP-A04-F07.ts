import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F07',
  'Dot Variant',
  'Small dots instead of numbers.',
  {
    attributes: [['variant', 'dot']],
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('Default', () => {
        s.variant = 'default';
      });
      button('dot', () => {
        s.variant = 'dot';
        log('variant dot');
      });
    },
    code: "button('Next', () => s.next());\nbutton('Default', () => { s.variant = 'default'; });\nbutton('dot', () => { s.variant = 'dot'; log('variant dot'); });",
  },
);
