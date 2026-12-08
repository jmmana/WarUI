import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F12',
  'Tour versioning',
  'A finished tour stays hidden until its version changes.',
  {
    setup: ({ s, log, button }) => {
      s.persistKey = 'tour-a01-f12';
      s.reset();
      button('Finish version 1', () => {
        s.start();
        s.goTo(2);
        s.next();
      });
      button('Auto start', () =>
        log(s.checkAutoStart() ? 'shown' : s.blockedReason()),
      );
      button('Publish version 2', () => {
        s.version = '2';
        log(s.checkAutoStart() ? 'shown again' : s.blockedReason());
      });
    },
    code: "s.persistKey = 'tour-a01-f12';\ns.reset();\nbutton('Finish version 1', () => { s.start(); s.goTo(2); s.next(); });\nbutton('Auto start', () => log(s.checkAutoStart() ? 'shown' : s.blockedReason()));\nbutton('Publish version 2', () => { s.version = '2'; log(s.checkAutoStart() ? 'shown again' : s.blockedReason()); });",
  },
);
