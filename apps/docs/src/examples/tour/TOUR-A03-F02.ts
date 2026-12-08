import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A03-F02',
  'Skip and close',
  'Skip and close end the tour; the event says which one happened.',
  {
    setup: ({ s, button, show }) => {
      show();
      button('Ask before closing', () => (s.confirmClose = true));
      button('skip()', () => s.skip());
    },
    code: "show();\nbutton('Ask before closing', () => (s.confirmClose = true));\nbutton('skip()', () => s.skip());",
  },
);
