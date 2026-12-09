import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F13',
  'Mobile Stepper: Text',
  'Only the Step X of Y text.',
  {
    attributes: [['variant', 'mobile-text']],
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('Default', () => {
        s.variant = 'default';
      });
      button('mobile-text', () => {
        s.variant = 'mobile-text';
        log('variant mobile-text');
      });
    },
    code: "button('Next', () => s.next());\nbutton('Default', () => { s.variant = 'default'; });\nbutton('mobile-text', () => { s.variant = 'mobile-text'; log('variant mobile-text'); });",
  },
);
