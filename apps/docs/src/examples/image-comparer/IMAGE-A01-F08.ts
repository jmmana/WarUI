import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A01-F08',
  'Start and reset positions',
  'start sets where the divider begins; reset returns there.',
  {
    attributes: [['start', '30']],
    setup: ({ s, button }) => {
      button('Move', () => s.setPosition(90));
      button('Reset', () => s.reset());
    },
    code: "button('Move', () => s.setPosition(90));\nbutton('Reset', () => s.reset());",
  },
);
