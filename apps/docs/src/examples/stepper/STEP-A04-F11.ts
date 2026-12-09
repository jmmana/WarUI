import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F11',
  'Segmented Style',
  'Headers become equal segments.',
  {
    attributes: [['variant', 'segmented']],
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('Default', () => {
        s.variant = 'default';
      });
      button('segmented', () => {
        s.variant = 'segmented';
        log('variant segmented');
      });
    },
    code: "button('Next', () => s.next());\nbutton('Default', () => { s.variant = 'default'; });\nbutton('segmented', () => { s.variant = 'segmented'; log('variant segmented'); });",
  },
);
