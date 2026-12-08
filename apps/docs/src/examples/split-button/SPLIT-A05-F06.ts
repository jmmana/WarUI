import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F06',
  'Windows High Contrast (forced-colors: active) system-color adaptation',
  'In forced-colours mode borders, divider and disabled use system colours.',
  {
    setup: ({ log, make }) => {
      make({ label: 'Disabled' }).disabled = true;
      log(
        `forced-colors active: ${window.matchMedia?.('(forced-colors: active)').matches}`,
      );
    },
    code: "make({ label: 'Disabled' }).disabled = true;\nlog(`forced-colors active: ${window.matchMedia?.('(forced-colors: active)').matches}`);",
  },
);
