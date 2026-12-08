import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A05-F08',
  'Tooltips and hover content',
  'A tooltip appears on hover and on keyboard focus.',
  {
    setup: ({ d, button }) => {
      d.items = d.items?.map((item) => ({
        ...item,
        tooltip: `About ${item.label}`,
      }));
      button('Focus the first link', () => d.focus());
    },
    code: "d.items = d.items?.map((item) => ({ ...item, tooltip: `About ${item.label}` }));\nbutton('Focus the first link', () => d.focus());",
  },
);
