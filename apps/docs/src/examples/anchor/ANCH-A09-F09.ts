import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  "ANCH-A09-F09",
  "Resize and container responsiveness",
  "The list adapts as its box is resized.",
  {
    setup: ({ d, log }) => {
      d.collapseBelow = 180;
      d.style.resize = 'horizontal';
      d.style.overflow = 'auto';
      d.style.minInlineSize = '8rem';
      log('drag the corner of the list');
    },
    code: "d.collapseBelow = 180;\nd.style.resize = 'horizontal';\nd.style.overflow = 'auto';\nd.style.minInlineSize = '8rem';\nlog('drag the corner of the list');",
  },
);
