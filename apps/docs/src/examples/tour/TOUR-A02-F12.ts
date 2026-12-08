import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F12',
  'Mobile and small-screen layout',
  'On small screens the card becomes a bottom sheet and swipes move between steps.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Use sheet layout', () => {
        s.mobileBreakpoint = 100000;
        log(`sheet: ${s.isSheet}`);
      });
      button('Use popover layout', () => {
        s.mobileBreakpoint = 0;
        log(`sheet: ${s.isSheet}`);
      });
    },
    code: "show();\nbutton('Use sheet layout', () => { s.mobileBreakpoint = 100000; log(`sheet: ${s.isSheet}`); });\nbutton('Use popover layout', () => { s.mobileBreakpoint = 0; log(`sheet: ${s.isSheet}`); });",
  },
);
