import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F20',
  'Live Theme Builder with CSS Export',
  'brand derives a theme and exportTokens() returns CSS.',
  {
    setup: ({ s, log, button }) => {
      for (const colour of ['#7c3aed', '#0f766e'])
        button(colour, () => {
          s.brand = colour;
        });
      button('Export CSS', () => log(s.exportTokens().slice(0, 120)));
    },
    code: "for (const colour of ['#7c3aed', '#0f766e']) button(colour, () => { s.brand = colour; });\nbutton('Export CSS', () => log(s.exportTokens().slice(0, 120)));",
  },
);
