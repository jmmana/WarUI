import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F01',
  'Styles, variants and sizes',
  'Variants and sizes change the look.',
  {
    setup: ({ d, button }) => {
      for (const variant of ['default', 'pills', 'underline', 'plain'] as const)
        button(variant, () => {
          d.variant = variant;
        });
      for (const size of ['sm', 'md', 'lg'] as const)
        button(size, () => {
          d.size = size;
        });
    },
    code: "for (const variant of ['default', 'pills', 'underline', 'plain'] as const)\n  button(variant, () => { d.variant = variant; });\nfor (const size of ['sm', 'md', 'lg'] as const)\n  button(size, () => { d.size = size; });",
  },
);
