import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F05',
  'High-Contrast Theme and Forced-Colors Support',
  'A high-contrast theme and a forced-colours preview.',
  {
    setup: ({ s, button }) => {
      button('High contrast', () => {
        s.theme = 'high-contrast';
      });
      button('Forced colours', () => {
        s.forcedColors = 'active';
      });
      button('Reset', () => {
        s.theme = 'auto';
        s.forcedColors = 'auto';
      });
    },
    code: "button('High contrast', () => { s.theme = 'high-contrast'; });\nbutton('Forced colours', () => { s.forcedColors = 'active'; });\nbutton('Reset', () => { s.theme = 'auto'; s.forcedColors = 'auto'; });",
  },
);
