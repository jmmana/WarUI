import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  "ANCH-A02-F07",
  "Multiple active items",
  "multiple highlights every section that is on screen.",
  {
    setup: ({ d, log }) => {
      d.multiple = true;
      d.addEventListener('war-change', () => log(d.getState().values));
    },
    code: "d.multiple = true;\nd.addEventListener('war-change', () => log(d.getState().values));",
  },
);
