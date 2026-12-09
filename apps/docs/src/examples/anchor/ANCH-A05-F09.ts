import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A05-F09',
  'High contrast and forced colours',
  'In forced-colours mode the current link uses system highlight colours.',
  {
    setup: ({ log }) => {
      log(
        `forced-colors active: ${window.matchMedia?.('(forced-colors: active)').matches}`,
      );
    },
    code: "log(`forced-colors active: ${window.matchMedia?.('(forced-colors: active)').matches}`);",
  },
);
