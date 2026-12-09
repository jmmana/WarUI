import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F09',
  'Fan / arc radial-style spread option (layout="linear" | "arc")',
  'layout="radial" spreads the actions along an arc.',
  {
    setup: ({ d, button }) => {
      d.style.margin = '9rem';
      d.layout = 'radial';
      d.arc = 180;
      d.staticLabels = false;
      button('Quarter', () => {
        d.arc = 90;
        d.openDial();
      });
      button('Half', () => {
        d.arc = 180;
        d.openDial();
      });
      button('Full circle', () => {
        d.arc = 360;
        d.openDial();
      });
    },
    code: "d.style.margin = '9rem';\nd.layout = 'radial';\nd.arc = 180;\nd.staticLabels = false;\nbutton('Quarter', () => { d.arc = 90; d.openDial(); });\nbutton('Half', () => { d.arc = 180; d.openDial(); });\nbutton('Full circle', () => { d.arc = 360; d.openDial(); });",
  },
);
