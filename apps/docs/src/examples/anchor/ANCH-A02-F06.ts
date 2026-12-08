import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A02-F06',
  'Active state on click versus scroll',
  'A clicked link stays active while the page glides there.',
  {
    setup: ({ d, log, button }) => {
      d.duration = 1000;
      button('Toggle lockOnClick', () => {
        d.lockOnClick = !d.lockOnClick;
        log(`lockOnClick: ${d.lockOnClick}`);
      });
      button('Glide to Reference', () => d.scrollTo('reference'));
    },
    code: "d.duration = 1000;\nbutton('Toggle lockOnClick', () => { d.lockOnClick = !d.lockOnClick; log(`lockOnClick: ${d.lockOnClick}`); });\nbutton('Glide to Reference', () => d.scrollTo('reference'));",
  },
);
