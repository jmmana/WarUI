import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  "SPEE-A06-F07",
  "Size presets (size=\"sm\" | \"md\" | \"lg\") for trigger & action buttons",
  "size scales trigger and actions.",
  {
    setup: ({ d, make }) => {
      for (const size of ['sm', 'md', 'lg'] as const) {
        const node = make({ label: size, icon: '+' });
        node.size = size;
        node.actions = d.actions;
      }
    },
    code: "for (const size of ['sm', 'md', 'lg'] as const) {\n  const node = make({ label: size, icon: '+' });\n  node.size = size;\n  node.actions = d.actions;\n}",
  },
);
