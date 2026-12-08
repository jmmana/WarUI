import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A03-F04',
  'Fixed viewport floating mode (fixed="true") & stacking z-index (zIndex)',
  'fixed floats the dial over the viewport with its own z-index.',
  {
    setup: ({ d, button }) => {
      d.zIndex = 1200;
      button('Float in the corner', () => {
        d.dialPlacement = 'bottom-end';
        d.fixed = true;
      });
      button('Back in the page', () => {
        d.fixed = false;
        d.dialPlacement = undefined;
      });
    },
    code: "d.zIndex = 1200;\nbutton('Float in the corner', () => { d.dialPlacement = 'bottom-end'; d.fixed = true; });\nbutton('Back in the page', () => { d.fixed = false; d.dialPlacement = undefined; });",
  },
);
