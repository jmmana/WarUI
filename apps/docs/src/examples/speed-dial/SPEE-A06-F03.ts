import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A06-F03',
  'Density presets (density="compact" | "comfortable" | "spacious")',
  'density sets how tightly the actions sit.',
  {
    setup: ({ d, button }) => {
      d.closeOnOutsideClick = false;
      d.openDial();
      for (const density of ['compact', 'comfortable', 'spacious'] as const)
        button(density, () => {
          d.density = density;
        });
    },
    code: "d.closeOnOutsideClick = false;\nd.openDial();\nfor (const density of ['compact', 'comfortable', 'spacious'] as const)\n  button(density, () => { d.density = density; });",
  },
);
