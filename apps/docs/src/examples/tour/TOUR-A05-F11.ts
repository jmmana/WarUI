import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F11',
  'Resume reminders',
  'A later visit offers to resume an unfinished tour, with snooze and stop.',
  {
    setup: ({ s, log, button }) => {
      s.persistKey = 'tour-a05-f11';
      s.reset();
      button('Start and leave halfway', () => {
        s.start();
        s.next();
        setTimeout(() => s.stop('closed'), 50);
      });
      button('Come back later', () =>
        log(`reminder shown: ${s.checkReminder()}`),
      );
    },
    code: "s.persistKey = 'tour-a05-f11';\ns.reset();\nbutton('Start and leave halfway', () => { s.start(); s.next(); setTimeout(() => s.stop('closed'), 50); });\nbutton('Come back later', () => log(`reminder shown: ${s.checkReminder()}`));",
  },
);
