import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F04',
  'Density and size scales',
  'density and control-size set how much room the control takes.',
  {
    setup: ({ make }) => {
      for (const density of ['compact', 'comfortable', 'spacious']) {
        const node = make({ label: density });
        node.density = density;
      }
    },
    code: "for (const density of ['compact', 'comfortable', 'spacious']) {\n  const node = make({ label: density });\n  node.density = density;\n}",
  },
);
