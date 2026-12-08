import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A03-F02',
  'Keyboard navigation',
  'Keys act on the viewer and are logged.',
  {
    setup: ({ s, log, button }) => {
      s.addEventListener('war-keymap', (event) =>
        log((event as CustomEvent).detail),
      );
      s.keymap = { n: 'next', p: 'previous' };
      button('Disable keys', () => {
        s.keyboard = !s.keyboard;
      });
    },
    code: "s.addEventListener('war-keymap', (event) => log((event as CustomEvent).detail));\ns.keymap = { n: 'next', p: 'previous' };\nbutton('Disable keys', () => { s.keyboard = !s.keyboard; });",
  },
);
