import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F01',
  'Rendering cost and frame budget',
  'Render count and time are measured against a budget.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Change', () => {
        if (!s.next()) s.start();
      });
      button('Measure', async () => {
        await s.updateComplete;
        log(s.getDiagnostics());
      });
    },
    code: "show();\nbutton('Change', () => { if (!s.next()) s.start(); });\nbutton('Measure', async () => { await s.updateComplete; log(s.getDiagnostics()); });",
  },
);
