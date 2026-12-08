import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F02',
  'Zoom controls and presets',
  'Buttons and methods jump to zoom levels.',
  {
    setup: ({ s, button }) => {
      button('zoomIn()', () => {
        s.open();
        s.zoomIn();
      });
      button('zoomOut()', () => s.zoomOut());
      button('zoomTo(3)', () => {
        s.open();
        s.zoomTo(3);
      });
      button('Fit', () => s.resetView());
    },
    code: "button('zoomIn()', () => { s.open(); s.zoomIn(); });\nbutton('zoomOut()', () => s.zoomOut());\nbutton('zoomTo(3)', () => { s.open(); s.zoomTo(3); });\nbutton('Fit', () => s.resetView());",
  },
);
