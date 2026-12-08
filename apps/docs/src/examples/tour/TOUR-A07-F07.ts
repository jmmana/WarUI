import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F07',
  'Pointer-free alternatives',
  'Swipes and overlay clicks all have button and key equivalents.',
  {
    setup: ({ s, button, show }) => {
      s.overlayClick = 'next';
      s.progress = 'dots';
      s.showKeymap = true;
      show();
      button('next()', () => s.next());
      button('previous()', () => s.previous());
    },
    code: "s.overlayClick = 'next';\ns.progress = 'dots';\ns.showKeymap = true;\nshow();\nbutton('next()', () => s.next());\nbutton('previous()', () => s.previous());",
  },
);
