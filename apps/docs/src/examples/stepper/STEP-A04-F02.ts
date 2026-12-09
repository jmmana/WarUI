import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A04-F02',
  'Vertical Orientation',
  'Headers stack beside the panel.',
  {
    attributes: [['orientation', 'vertical']],
    setup: ({ s, log, button }) => {
      button('Next', () => s.next());
      button('Orientation', () => log(s.shownOrientation));
    },
    code: "button('Next', () => s.next());\nbutton('Orientation', () => log(s.shownOrientation));",
  },
);
