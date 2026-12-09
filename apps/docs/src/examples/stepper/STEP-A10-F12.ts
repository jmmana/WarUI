import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F12',
  'Themable Indicator Icons',
  'statusIcons and step icons change the glyphs.',
  {
    setup: ({ s, button }) => {
      button('Stars', () => {
        s.statusIcons = { completed: '★' };
      });
      button('Next', () => s.next());
    },
    code: "button('Stars', () => { s.statusIcons = { completed: '★' }; });\nbutton('Next', () => s.next());",
  },
);
