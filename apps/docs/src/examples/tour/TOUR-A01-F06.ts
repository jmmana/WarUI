import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F06',
  'Multiple tours and tour registry',
  'Named tours are registered, started by name and remembered; one can require another.',
  {
    setup: ({ s, log, button }) => {
      s.register('basics', { title: 'Basics', steps: s.steps.slice(0, 1) });
      s.register('advanced', {
        title: 'Advanced',
        requires: ['basics'],
        steps: s.steps.slice(1),
      });
      button('Start advanced', () =>
        log(
          s.start('advanced') ? 'started' : s.blockedReason('advanced', 'api'),
        ),
      );
      button('Start basics', () => s.start('basics'));
      button('Finish', () => {
        s.next();
        log(`completed: ${s.getState().completed.join(', ')}`);
      });
    },
    code: "s.register('basics', { title: 'Basics', steps: s.steps.slice(0, 1) });\ns.register('advanced', { title: 'Advanced', requires: ['basics'], steps: s.steps.slice(1) });\nbutton('Start advanced', () => log(s.start('advanced') ? 'started' : s.blockedReason('advanced', 'api')));\nbutton('Start basics', () => s.start('basics'));\nbutton('Finish', () => { s.next(); log(`completed: ${s.getState().completed.join(', ')}`); });",
  },
);
