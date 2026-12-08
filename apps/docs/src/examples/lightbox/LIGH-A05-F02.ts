import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F02',
  'Toolbar layout',
  'Choose the toolbar buttons and hide the bar until hover.',
  {
    setup: ({ s, button }) => {
      button('Many tools', () => {
        s.toolbarItems = ['zoom', 'rotate', 'play', 'download', 'info', 'help'];
        s.open();
      });
      button('Auto hide', () => {
        s.autoHide = !s.autoHide;
        s.open();
      });
      button('No toolbar', () => {
        s.toolbar = false;
      });
    },
    code: "button('Many tools', () => { s.toolbarItems = ['zoom', 'rotate', 'play', 'download', 'info', 'help']; s.open(); });\nbutton('Auto hide', () => { s.autoHide = !s.autoHide; s.open(); });\nbutton('No toolbar', () => { s.toolbar = false; });",
  },
);
