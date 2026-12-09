import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F02',
  'Light, dark and auto themes',
  'theme switches the control and its menu between light, dark and auto.',
  {
    setup: ({ d, button }) => {
      d.appearance = 'outline';
      for (const theme of ['auto', 'light', 'dark'] as const)
        button(theme, () => {
          d.theme = theme;
        });
    },
    code: "d.appearance = 'outline';\nfor (const theme of ['auto', 'light', 'dark'] as const)\n  button(theme, () => { d.theme = theme; });",
  },
);
