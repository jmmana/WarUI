import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A02-F09',
  'Primary and secondary variants',
  'Appearance, colour and size are attributes of the button.',
  {
    setup: ({ make }) => {
      for (const appearance of ['solid', 'outline', 'soft', 'ghost'] as const) {
        const node = make({ label: appearance });
        node.appearance = appearance;
      }
      for (const size of ['xs', 'md', 'xl'] as const) {
        const node = make({ label: size, color: 'neutral' });
        node.controlSize = size;
      }
    },
    code: "for (const appearance of ['solid', 'outline', 'soft', 'ghost'] as const) {\n  const node = make({ label: appearance });\n  node.appearance = appearance;\n}\nfor (const size of ['xs', 'md', 'xl'] as const) {\n  const node = make({ label: size, color: 'neutral' });\n  node.controlSize = size;\n}",
  },
);
