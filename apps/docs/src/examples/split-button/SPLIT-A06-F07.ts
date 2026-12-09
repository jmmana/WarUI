import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F07',
  'Menu item spacing & density customization',
  'Density and tokens set menu row spacing.',
  {
    setup: ({ d, button }) => {
      for (const density of ['compact', 'comfortable'] as const)
        button(density, () => {
          d.density = density;
          void d.show();
        });
      button('Wide padding', () => {
        d.style.setProperty('--war-split-menu-item-padding', '2rem');
        void d.show();
      });
    },
    code: "for (const density of ['compact', 'comfortable'] as const)\n  button(density, () => { d.density = density; void d.show(); });\nbutton('Wide padding', () => { d.style.setProperty('--war-split-menu-item-padding', '2rem'); void d.show(); });",
  },
);
