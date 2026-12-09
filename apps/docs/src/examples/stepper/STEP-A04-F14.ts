import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F14',
  'Mobile Stepper: Progress',
  'Only a progress bar.',
  {
    attributes: [['variant', 'mobile-progress']],
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('Default', () => {
        s.variant = 'default';
      });
      button('mobile-progress', () => {
        s.variant = 'mobile-progress';
        log('variant mobile-progress');
      });
    },
    code: "button('Next', () => s.next());\nbutton('Default', () => { s.variant = 'default'; });\nbutton('mobile-progress', () => { s.variant = 'mobile-progress'; log('variant mobile-progress'); });",
  },
);
