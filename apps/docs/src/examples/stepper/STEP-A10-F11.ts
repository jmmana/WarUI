import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F11',
  'Connector and Progress Styling Tokens',
  'Connector colours and size are tokens.',
  {
    setup: ({ s, button }) => {
      button('Colours', () => {
        s.style.setProperty('--war-stepper-connector-color', 'plum');
        s.style.setProperty('--war-stepper-connector-active-color', 'purple');
      });
      button('Next', () => s.next());
    },
    code: "button('Colours', () => { s.style.setProperty('--war-stepper-connector-color', 'plum'); s.style.setProperty('--war-stepper-connector-active-color', 'purple'); });\nbutton('Next', () => s.next());",
  },
);
