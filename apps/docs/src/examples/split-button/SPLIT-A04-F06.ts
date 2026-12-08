import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  "SPLIT-A04-F06",
  "Keyboard shortcut trigger on primary action (shortcut)",
  "primaryShortcut runs the primary action from the keyboard and can be shown.",
  {
    setup: ({ d, log }) => {
      d.primaryShortcut = 'mod+s';
      d.showShortcut = true;
      d.addEventListener('war-click', () => log('primary ran'));
    },
    code: "d.primaryShortcut = 'mod+s';\nd.showShortcut = true;\nd.addEventListener('war-click', () => log('primary ran'));",
  },
);
