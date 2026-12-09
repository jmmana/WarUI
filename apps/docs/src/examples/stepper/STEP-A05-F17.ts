import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A05-F17',
  'Status Theming Tokens and Forced Colors',
  'Tokens colour each status; forced colours use the system palette.',
  {
    setup: ({ s, button }) => {
      button('Tokens', () => {
        s.style.setProperty('--war-stepper-completed-color', 'teal');
        s.style.setProperty('--war-stepper-error-color', 'deeppink');
        s.setCompleted('cart', true);
        s.updateStep('pay', { error: true });
      });
      button('Forced colours', () => {
        s.forcedColors = 'active';
      });
    },
    code: "button('Tokens', () => { s.style.setProperty('--war-stepper-completed-color', 'teal'); s.style.setProperty('--war-stepper-error-color', 'deeppink'); s.setCompleted('cart', true); s.updateStep('pay', { error: true }); });\nbutton('Forced colours', () => { s.forcedColors = 'active'; });",
  },
);
