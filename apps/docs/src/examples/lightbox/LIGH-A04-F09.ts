import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F09',
  'Keep view between slides',
  'Zoom and position stay between slides, or reset.',
  {
    setup: ({ s, log, button }) => {
      button('Zoom x2 and next', () => {
        s.open();
        s.zoomTo(2);
        s.next();
        log(`zoom now ${s.zoomLevel}`);
      });
      button('Toggle keep view', () => {
        s.keepView = !s.keepView;
        log(`keepView: ${s.keepView}`);
      });
    },
    code: "button('Zoom x2 and next', () => { s.open(); s.zoomTo(2); s.next(); log(`zoom now ${s.zoomLevel}`); });\nbutton('Toggle keep view', () => { s.keepView = !s.keepView; log(`keepView: ${s.keepView}`); });",
  },
);
