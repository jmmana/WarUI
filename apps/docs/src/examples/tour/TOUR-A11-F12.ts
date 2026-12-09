import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F12',
  'Visual regression and diagnostics',
  'Reduced motion and a fixed locale give the same picture every run; getDiagnostics() and getStats() describe it locally and send nothing anywhere.',
  {
    setup: ({ s, log, button, show }) => {
      s.locale = 'en-US';
      s.timeZone = 'UTC';
      show();
      button('Next step', async () => {
        if (!s.next()) await s.start();
        await s.updateComplete;
      });
      button('Diagnostics', () =>
        log(
          `${JSON.stringify(s.getDiagnostics())} stats ${JSON.stringify(s.getStats())}`,
        ),
      );
    },
    code: "s.locale = 'en-US';\ns.timeZone = 'UTC';\nshow();\nbutton('Next step', async () => { if (!s.next()) await s.start(); await s.updateComplete; });\nbutton('Diagnostics', () => log(`${JSON.stringify(s.getDiagnostics())} stats ${JSON.stringify(s.getStats())}`));",
  },
);
