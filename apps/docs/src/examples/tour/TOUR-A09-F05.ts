import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F05',
  'Bidirectional text',
  'Mixed-direction labels are isolated and the text is never altered.',
  {
    setup: ({ s, log, button, show }) => {
      s.steps = [{ title: 'שלום ACME (v2.0)', text: 'مرحبا 123 — report.pdf' }];
      show();
      button('Toggle isolation', async () => {
        s.bidi = s.bidi === 'off' ? 'auto' : 'off';
        await s.updateComplete;
        log(`${s.shadowRoot!.querySelectorAll('bdi').length} isolated runs`);
      });
    },
    code: "s.steps = [{ title: '\u05e9\u05dc\u05d5\u05dd ACME (v2.0)', text: '\u0645\u0631\u062d\u0628\u0627 123 \u2014 report.pdf' }];\nshow();\nbutton('Toggle isolation', async () => { s.bidi = s.bidi === 'off' ? 'auto' : 'off'; await s.updateComplete; log(`${s.shadowRoot!.querySelectorAll('bdi').length} isolated runs`); });",
  },
);
