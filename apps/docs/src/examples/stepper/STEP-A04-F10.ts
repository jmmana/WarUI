import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F10',
  'Progress-Bar Style',
  'A progress bar sits above the headers.',
  {
    attributes: [['variant', 'progress']],
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('Default', () => {
        s.variant = 'default';
      });
      button('progress', () => {
        s.variant = 'progress';
        log('variant progress');
      });
    },
    code: "button('Next', () => s.next());\nbutton('Default', () => { s.variant = 'default'; });\nbutton('progress', () => { s.variant = 'progress'; log('variant progress'); });",
  },
);
