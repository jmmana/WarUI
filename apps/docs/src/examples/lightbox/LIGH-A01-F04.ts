import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F04',
  'Scroll locking',
  'The page cannot scroll while the viewer is open, without shifting sideways.',
  {
    attributes: [['mode', 'overlay']],
    setup: ({ s, doc, log, button }) => {
      button('Open and read overflow', () => {
        s.open();
        void s.updateComplete.then(() =>
          log(`page overflow: ${doc.documentElement.style.overflow}`),
        );
      });
      button('Do not lock', () => {
        s.lockScroll = false;
        s.open();
      });
    },
    code: "button('Open and read overflow', () => { s.open(); void s.updateComplete.then(() => log(`page overflow: ${doc.documentElement.style.overflow}`)); });\nbutton('Do not lock', () => { s.lockScroll = false; s.open(); });",
  },
);
