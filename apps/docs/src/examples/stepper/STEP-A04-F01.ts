import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F01',
  'Horizontal Orientation (Default Layout)',
  'Headers run in a row above the panel.',
  {
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('Orientation', () => log(s.shownOrientation));
    },
    code: "button('Next', () => s.next());\nbutton('Orientation', () => log(s.shownOrientation));",
  },
);
