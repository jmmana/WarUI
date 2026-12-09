import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F21',
  'Dev-Mode Theming Diagnostics',
  'A bad brand value is reported through war-error.',
  {
    setup: ({ s, button }) => {
      button('Invalid brand', () => {
        s.brand = 'not-a-colour';
      });
    },
    code: "button('Invalid brand', () => { s.brand = 'not-a-colour'; });",
  },
);
