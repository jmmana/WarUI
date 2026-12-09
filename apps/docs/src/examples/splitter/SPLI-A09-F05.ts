import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A09-F05',
  'Bidirectional text',
  'Titles from data are isolated with bdi so mixed directions stay in order.',
  {
    setup: ({ s, log, button }) => {
      s.replaceChildren();
      s.panes = [
        { title: 'ملف report.pdf', text: 'نص 25% (new)' },
        { title: 'Plain', text: 'Text' },
      ];
      button('Count isolates', async () => {
        await s.updateComplete;
        log(`${s.shadowRoot!.querySelectorAll('bdi').length} bdi elements`);
      });
      button('Off', async () => {
        s.bidi = 'off';
        await s.updateComplete;
        log(`${s.shadowRoot!.querySelectorAll('bdi').length} bdi elements`);
      });
    },
    code: "s.replaceChildren();\ns.panes = [{ title: 'ملف report.pdf', text: 'نص 25% (new)' }, { title: 'Plain', text: 'Text' }];\nbutton('Count isolates', async () => { await s.updateComplete; log(`${s.shadowRoot!.querySelectorAll('bdi').length} bdi elements`); });\nbutton('Off', async () => { s.bidi = 'off'; await s.updateComplete; log(`${s.shadowRoot!.querySelectorAll('bdi').length} bdi elements`); });",
  },
);
