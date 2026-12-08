import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A04-F01',
  'Start on first visit',
  'auto-start opens the tour on the first visit only.',
  {
    setup: ({ s, log, button }) => {
      s.persistKey = 'tour-a04-f01';
      s.reset();
      button('Visit the page', () =>
        log(
          s.checkAutoStart()
            ? 'tour opened'
            : `not shown: ${s.blockedReason()}`,
        ),
      );
      button('Finish it', () => {
        s.goTo(2);
        s.next();
      });
    },
    code: "s.persistKey = 'tour-a04-f01';\ns.reset();\nbutton('Visit the page', () => log(s.checkAutoStart() ? 'tour opened' : `not shown: ${s.blockedReason()}`));\nbutton('Finish it', () => { s.goTo(2); s.next(); });",
  },
);
