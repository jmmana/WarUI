import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A06-F02',
  'Automatic auto, light, dark & high-contrast theme support (theme)',
  'theme follows the system, or forces light, dark or high contrast.',
  {
    setup: ({ d, button }) => {
      for (const theme of ['auto', 'light', 'dark', 'high-contrast'] as const)
        button(theme, () => {
          d.theme = theme;
          d.openDial();
        });
    },
    code: "for (const theme of ['auto', 'light', 'dark', 'high-contrast'] as const)\n  button(theme, () => { d.theme = theme; d.openDial(); });",
  },
);
