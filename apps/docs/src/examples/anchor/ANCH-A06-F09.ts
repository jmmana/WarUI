import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A06-F09',
  'Typography and number styling',
  'Font family, scale and number format are configurable.',
  {
    setup: ({ d, button }) => {
      d.items = d.items?.map((item, i) => ({
        ...item,
        amount: 1234.567 * (i + 1),
      }));
      d.numberFormat = { maximumFractionDigits: 0 };
      button('Serif, larger', () => {
        d.style.setProperty('--war-anchor-font-family', 'Georgia, serif');
        d.style.setProperty('--war-anchor-font-scale', '1.25');
      });
    },
    code: "d.items = d.items?.map((item, i) => ({ ...item, amount: 1234.567 * (i + 1) }));\nd.numberFormat = { maximumFractionDigits: 0 };\nbutton('Serif, larger', () => { d.style.setProperty('--war-anchor-font-family', 'Georgia, serif'); d.style.setProperty('--war-anchor-font-scale', '1.25'); });",
  },
);
