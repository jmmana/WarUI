import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F01',
  'Right-to-left mirroring',
  'Layout and arrow keys mirror in right-to-left languages.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Right to left', async () => {
        s.dir = 'rtl';
        s.requestUpdate();
        await s.updateComplete;
        log(s.keys);
      });
      button('Left to right', () => {
        s.dir = 'ltr';
        s.requestUpdate();
      });
    },
    code: "show();\nbutton('Right to left', async () => { s.dir = 'rtl'; s.requestUpdate(); await s.updateComplete; log(s.keys); });\nbutton('Left to right', () => { s.dir = 'ltr'; s.requestUpdate(); });",
  },
);
