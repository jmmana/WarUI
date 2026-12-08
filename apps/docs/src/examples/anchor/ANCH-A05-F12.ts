import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  "ANCH-A05-F12",
  "Descriptions of change over time",
  "describeChanges() says what changed since the last call.",
  {
    setup: ({ d, log, button }) => {
      button('describeChanges()', () => log(d.describeChanges()));
      button('Go to Reference', () => d.scrollTo('reference'));
    },
    code: "button('describeChanges()', () => log(d.describeChanges()));\nbutton('Go to Reference', () => d.scrollTo('reference'));",
  },
);
