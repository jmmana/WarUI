import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F03',
  'Download and open original',
  'Download the file or open the original.',
  {
    setup: ({ s, log, button }) => {
      s.toolbarItems = ['download', 'original'];
      button('openOriginal()', () => {
        s.open();
        log(s.openOriginal().slice(0, 40));
      });
    },
    code: "s.toolbarItems = ['download', 'original'];\nbutton('openOriginal()', () => { s.open(); log(s.openOriginal().slice(0, 40)); });",
  },
);
