import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F12',
  'Export and print of sets',
  'The set exports as a contact sheet and prints as one.',
  {
    attributes: [
      ['mode', 'dock'],
      ['print-layout', 'sheet'],
    ],
    setup: ({ s, log, button }) => {
      button('exportSet()', () => {
        const html = s.exportSet();
        log(
          `${html.match(/<figure>/g)!.length} figures, ${html.length} characters`,
        );
      });
      button('Print sheet', () => {
        s.open();
        s.print();
      });
    },
    code: "button('exportSet()', () => { const html = s.exportSet(); log(`${html.match(/<figure>/g)!.length} figures, ${html.length} characters`); });\nbutton('Print sheet', () => { s.open(); s.print(); });",
  },
);
