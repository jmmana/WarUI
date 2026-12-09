import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F12',
  'Mobile Stepper: Dots',
  'Only dots, for small screens.',
  {
    attributes: [['variant', 'mobile-dots']],
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('Default', () => {
        s.variant = 'default';
      });
      button('mobile-dots', () => {
        s.variant = 'mobile-dots';
        log('variant mobile-dots');
      });
    },
    code: "button('Next', () => s.next());\nbutton('Default', () => { s.variant = 'default'; });\nbutton('mobile-dots', () => { s.variant = 'mobile-dots'; log('variant mobile-dots'); });",
  },
);
