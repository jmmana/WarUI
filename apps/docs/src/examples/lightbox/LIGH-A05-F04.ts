import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F04',
  'Share and copy link',
  'Share or copy the slide link, with a confirmation.',
  {
    setup: async ({ s, log, button }) => {
      s.toolbarItems = ['share', 'copy'];
      button('copyLink()', async () => {
        s.open();
        log(`copied: ${await s.copyLink()}`);
      });
      button('share()', async () => {
        s.open();
        log(`shared: ${await s.share()}`);
      });
    },
    code: "s.toolbarItems = ['share', 'copy'];\nbutton('copyLink()', async () => { s.open(); log(`copied: ${await s.copyLink()}`); });\nbutton('share()', async () => { s.open(); log(`shared: ${await s.share()}`); });",
  },
);
