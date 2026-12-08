import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  "SPEE-A04-F12",
  "Centered icon, badge & label alignment across sizes and directions",
  "Icons, badges and labels stay centred at every size.",
  {
    setup: ({ make }) => {
      for (const size of ['sm', 'md', 'lg'] as const) {
        const node = make({ label: size, icon: '✉', badge: '7' });
        node.size = size;
      }
    },
    code: "for (const size of ['sm', 'md', 'lg'] as const) {\n  const node = make({ label: size, icon: '✉', badge: '7' });\n  node.size = size;\n}",
  },
);
