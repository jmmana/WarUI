import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F11',
  'Smooth animation and inertia',
  'Zoom animates with a chosen duration and easing.',
  {
    setup: ({ s, button }) => {
      button('Slow ease', () => {
        s.duration = 700;
        s.easing = 'ease-in-out';
        s.open();
        s.zoomTo(2.5);
      });
      button('Instant', () => {
        s.duration = 0;
        s.resetView();
      });
    },
    code: "button('Slow ease', () => { s.duration = 700; s.easing = 'ease-in-out'; s.open(); s.zoomTo(2.5); });\nbutton('Instant', () => { s.duration = 0; s.resetView(); });",
  },
);
