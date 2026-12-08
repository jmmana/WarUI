import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F07',
  'Gap and spacing options',
  'Parts join into one box or separate with a gap.',
  {
    attributes: [
      ['label', 'Coupon'],
      ['prefix', '#'],
      ['action-label', 'Apply'],
    ],
    setup: ({ g, button }) => {
      button('Join / separate', () => (g.unjoined = !g.unjoined));
      button('Wider gap', () => {
        g.unjoined = true;
        g.gap = '1.5rem';
      });
    },
    code: "button('Join / separate', () => (g.unjoined = !g.unjoined));\nbutton('Wider gap', () => { g.unjoined = true; g.gap = '1.5rem'; });",
  },
);
