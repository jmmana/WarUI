import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F07',
  'Auto-advance and timed steps',
  'Steps advance on a timer that pauses while the card is hovered or focused.',
  {
    setup: ({ s, button }) => {
      s.autoAdvance = true;
      s.delay = 2500;
      button('Start timed tour', () => s.start());
      button('1 second', () => (s.delay = 1000));
    },
    code: "s.autoAdvance = true;\ns.delay = 2500;\nbutton('Start timed tour', () => s.start());\nbutton('1 second', () => (s.delay = 1000));",
  },
);
