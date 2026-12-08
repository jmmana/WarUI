import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F05',
  'Bidirectional text',
  'Mixed-direction text keeps a stable order because it is isolated.',
  {
    attributes: [
      ['label', 'Mixed'],
      ['bidi', 'isolate'],
    ],
    setup: ({ s, button }) => {
      s.items = ['ملف report.pdf (2)', 'דוח 2026 final', 'Plain English'];
      button('Toggle direction', () => {
        s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
    code: "s.items = ['ملف report.pdf (2)', 'דוח 2026 final', 'Plain English'];\nbutton('Toggle direction', () => { s.dir = s.dir === 'rtl' ? 'ltr' : 'rtl'; });",
  },
);
