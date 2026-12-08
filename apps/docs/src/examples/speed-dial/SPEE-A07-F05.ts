import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A07-F05',
  'RTL arrow-key navigation consistency (ArrowLeft / ArrowRight)',
  'Left and Right arrows follow the writing direction.',
  {
    setup: async ({ d, button }) => {
      d.style.margin = '3rem 14rem';
      d.dir = 'rtl';
      d.dialDirection = 'end';
      button('Open, then use the arrows', async () => {
        d.openDial();
        await d.updateComplete;
        d.focusFirstAction();
      });
    },
    code: "d.style.margin = '3rem 14rem';\nd.dir = 'rtl';\nd.dialDirection = 'end';\nbutton('Open, then use the arrows', async () => { d.openDial(); await d.updateComplete; d.focusFirstAction(); });",
  },
);
