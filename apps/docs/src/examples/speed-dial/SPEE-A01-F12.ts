import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A01-F12',
  'Bounded open/select history log (getActionHistory(), clearActionHistory())',
  'trackHistory keeps a bounded log of openings and selections.',
  {
    setup: ({ d, log, button }) => {
      d.trackHistory = true;
      button('getActionHistory()', () =>
        log(d.getActionHistory().map((entry) => `${entry.type} ${entry.id}`)),
      );
      button('clearActionHistory()', () => d.clearActionHistory());
    },
    code: "d.trackHistory = true;\nbutton('getActionHistory()', () => log(d.getActionHistory().map((entry) => `${entry.type} ${entry.id}`)));\nbutton('clearActionHistory()', () => d.clearActionHistory());",
  },
);
