import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A04-F07',
  'Minimap and position indicator',
  'A minimap shows which part is in view.',
  {
    attributes: [
      ['mode', 'dock'],
      ['minimap', true],
    ],
    setup: ({ s, button }) => {
      button('Zoom x3', () => {
        s.open();
        s.zoomTo(3);
      });
      button('Move to top end', () => {
        s.minimapPosition = 'top-end';
      });
    },
    code: "button('Zoom x3', () => { s.open(); s.zoomTo(3); });\nbutton('Move to top end', () => { s.minimapPosition = 'top-end'; });",
  },
);
