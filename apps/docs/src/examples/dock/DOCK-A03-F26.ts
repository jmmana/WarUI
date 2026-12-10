import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F26',
  'Tab theming and density tokens',
  'Custom properties set the tab height, padding and width; density changes the defaults.',
  {
    setup: ({ s, button }) => {
      button('Tall tabs', () =>
        s.style.setProperty('--war-dock-tab-size', '3.5rem'),
      );
      button('Default tabs', () =>
        s.style.removeProperty('--war-dock-tab-size'),
      );
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, () => {
          s.density = density;
        });
    },
    code: "button('Tall tabs', () => s.style.setProperty('--war-dock-tab-size', '3.5rem'));\nbutton('Default tabs', () => s.style.removeProperty('--war-dock-tab-size'));\nfor (const density of ['compact', 'comfortable', 'spacious'] as const)\n  button(density, () => { s.density = density; });",
  },
);
