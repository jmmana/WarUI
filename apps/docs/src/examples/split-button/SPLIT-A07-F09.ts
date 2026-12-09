import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A07-F09',
  'Localized shortcut modifier display (Cmd / Ctrl / Option / Alt)',
  'Shortcut hints use the modifier names of the platform.',
  {
    setup: ({ d, button }) => {
      d.primaryShortcut = 'mod+shift+s';
      d.showShortcut = true;
      for (const platform of ['mac', 'other'] as const)
        button(platform, () => {
          d.platformOverride = platform;
        });
    },
    code: "d.primaryShortcut = 'mod+shift+s';\nd.showShortcut = true;\nfor (const platform of ['mac', 'other'] as const)\n  button(platform, () => { d.platformOverride = platform; });",
  },
);
