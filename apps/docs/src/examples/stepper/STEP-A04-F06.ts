import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F06',
  'Compact Variant',
  'Compact markers and no sublabels.',
  {
    attributes: [['variant', 'compact']],
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('Default', () => {
        s.variant = 'default';
      });
      button('compact', () => {
        s.variant = 'compact';
        log('variant compact');
      });
    },
    code: "button('Next', () => s.next());\nbutton('Default', () => { s.variant = 'default'; });\nbutton('compact', () => { s.variant = 'compact'; log('variant compact'); });",
  },
);
