import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F05',
  'Print current slide',
  'A print view shows the slide and opens the print dialog.',
  {
    setup: ({ s, button }) => {
      s.toolbarItems = ['print'];
      button('print()', () => {
        s.open();
        s.print();
      });
    },
    code: "s.toolbarItems = ['print'];\nbutton('print()', () => { s.open(); s.print(); });",
  },
);
