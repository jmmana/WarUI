import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F02',
  'Overlay backdrop',
  'The backdrop colour and opacity change, and clicking it can close the viewer.',
  {
    attributes: [['mode', 'overlay']],
    setup: ({ s, button }) => {
      button('Light backdrop', () => {
        s.backdropOpacity = 0.2;
        s.open();
      });
      button('Opaque backdrop', () => {
        s.backdropOpacity = 1;
        s.open();
      });
      button('Backdrop click does not close', () => {
        s.closeOnBackdrop = false;
        s.open();
      });
    },
    code: "button('Light backdrop', () => { s.backdropOpacity = 0.2; s.open(); });\nbutton('Opaque backdrop', () => { s.backdropOpacity = 1; s.open(); });\nbutton('Backdrop click does not close', () => { s.closeOnBackdrop = false; s.open(); });",
  },
);
