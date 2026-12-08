import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F03',
  'Pan with drag and keys',
  'A zoomed picture pans by drag or arrows, within limits, with optional glide.',
  {
    attributes: [
      ['mode', 'dock'],
      ['inertia', true],
      ['keyboard-alternatives', true],
    ],
    setup: ({ s, log, button }) => {
      button('Zoom x3', () => {
        s.open();
        s.zoomTo(3);
      });
      button('Pan far (stops at the edge)', () => {
        s.panBy(5000, 0);
        log(Math.round(s.getState().x));
      });
      button('Unlimited pan', () => {
        s.panLimit = false;
      });
    },
    code: "button('Zoom x3', () => { s.open(); s.zoomTo(3); });\nbutton('Pan far (stops at the edge)', () => { s.panBy(5000, 0); log(Math.round(s.getState().x)); });\nbutton('Unlimited pan', () => { s.panLimit = false; });",
  },
);
