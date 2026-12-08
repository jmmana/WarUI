import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F12',
  'Test mode and preview',
  'Preview mode ignores saved progress and marks step ids.',
  {
    setup: ({ s, log, button }) => {
      s.persistKey = 'tour-a04-f12';
      button('Finish once', () => {
        s.start();
        s.goTo(2);
        s.next();
      });
      button('Auto start normally', () =>
        log(s.start('', 'auto') ? 'shown' : s.blockedReason()),
      );
      button('Preview', () => {
        s.preview = true;
        s.start('', 'auto');
      });
    },
    code: "s.persistKey = 'tour-a04-f12';\nbutton('Finish once', () => { s.start(); s.goTo(2); s.next(); });\nbutton('Auto start normally', () => log(s.start('', 'auto') ? 'shown' : s.blockedReason()));\nbutton('Preview', () => { s.preview = true; s.start('', 'auto'); });",
  },
);
