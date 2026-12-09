import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A01-F05',
  'Open and close transitions',
  'Opening fades, zooms from the thumbnail or appears at once.',
  {
    attributes: [['mode', 'overlay']],
    setup: ({ s, button }) => {
      button('Fade, 600 ms', () => {
        s.zoomFromThumb = false;
        s.transition = 'fade';
        s.duration = 600;
        s.open();
      });
      button('None', () => {
        s.zoomFromThumb = false;
        s.transition = 'none';
        s.open();
      });
      const from = button('Zoom from this button', () => {
        s.zoomFromThumb = true;
        s.duration = 400;
        s.open(0, 'trigger', from);
      });
    },
    code: "button('Fade, 600 ms', () => { s.zoomFromThumb = false; s.transition = 'fade'; s.duration = 600; s.open(); });\nbutton('None', () => { s.zoomFromThumb = false; s.transition = 'none'; s.open(); });\nconst from = button('Zoom from this button', () => { s.zoomFromThumb = true; s.duration = 400; s.open(0, 'trigger', from); });",
  },
);
