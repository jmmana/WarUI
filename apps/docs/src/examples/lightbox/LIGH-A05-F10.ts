import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F10',
  'Keyboard shortcuts help',
  'A help panel lists the current keys.',
  {
    setup: ({ s, button }) => {
      s.keymap = { n: 'next' };
      s.toolbarItems = ['help'];
      button('showHelp()', () => {
        s.open();
        s.showHelp();
      });
    },
    code: "s.keymap = { n: 'next' };\ns.toolbarItems = ['help'];\nbutton('showHelp()', () => { s.open(); s.showHelp(); });",
  },
);
