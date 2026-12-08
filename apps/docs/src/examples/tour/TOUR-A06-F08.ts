import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F08',
  'Close icon and header controls',
  'Close, minimise and the counter sit in the header and can be hidden.',
  {
    setup: ({ s, button, show }) => {
      s.pausable = true;
      show();
      button('Toggle close icon', () => (s.hideClose = !s.hideClose));
      button('Toggle header', () => (s.hideHeader = !s.hideHeader));
    },
    code: "s.pausable = true;\nshow();\nbutton('Toggle close icon', () => (s.hideClose = !s.hideClose));\nbutton('Toggle header', () => (s.hideHeader = !s.hideHeader));",
  },
);
