import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F17',
  'Unstyled (Headless) Mode',
  'unstyled drops the visual design to a plain list.',
  {
    attributes: [['unstyled', true]],
    setup: ({ s, button }) => {
      button('Unstyled', () => {
        s.unstyled = true;
      });
      button('Styled', () => {
        s.unstyled = false;
      });
    },
    code: "button('Unstyled', () => { s.unstyled = true; });\nbutton('Styled', () => { s.unstyled = false; });",
  },
);
