import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F01',
  'Automatic RTL direction & label placement mirroring (dir="rtl")',
  'In right-to-left text the horizontal direction and labels mirror.',
  {
    setup: ({ d, button }) => {
      d.style.margin = '3rem 14rem';
      d.dialDirection = 'end';
      d.closeOnOutsideClick = false;
      button('Toggle dir', () => {
        d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl';
        d.openDial();
      });
    },
    code: "d.style.margin = '3rem 14rem';\nd.dialDirection = 'end';\nd.closeOnOutsideClick = false;\nbutton('Toggle dir', () => { d.dir = d.dir === 'rtl' ? 'ltr' : 'rtl'; d.openDial(); });",
  },
);
