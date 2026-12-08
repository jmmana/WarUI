import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A07-F10',
  'Reduced motion',
  'Motion is removed under the user preference, with a manual override.',
  {
    setup: ({ s, button, show }) => {
      show();
      button('Reduce', () => {
        s.motion = 'reduce';
      });
      button('Full', () => {
        s.motion = 'full';
      });
      button('Change', () => {
        if (!s.next()) s.start();
      });
    },
    code: "show();\nbutton('Reduce', () => { s.motion = 'reduce'; });\nbutton('Full', () => { s.motion = 'full'; });\nbutton('Change', () => { if (!s.next()) s.start(); });",
  },
);
