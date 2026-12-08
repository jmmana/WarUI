import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F09',
  'Static label side mirroring (start vs. end) in LTR and RTL',
  'Static labels sit on the logical side and swap in right-to-left.',
  {
    setup: ({ d, button }) => {
      d.style.margin = '9rem 14rem';
      d.closeOnOutsideClick = false;
      d.openDial();
      button('Toggle dir', () => {
        d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl';
      });
    },
    code: "d.style.margin = '9rem 14rem';\nd.closeOnOutsideClick = false;\nd.openDial();\nbutton('Toggle dir', () => { d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl'; });",
  },
);
