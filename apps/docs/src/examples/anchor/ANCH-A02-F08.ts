import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A02-F08',
  'Highlight styles and indicator',
  'Choose a bar, a dot or no indicator, and a highlight variant.',
  {
    setup: ({ d, button }) => {
      for (const indicator of ['bar', 'dot', 'none'] as const)
        button(indicator, () => {
          d.indicator = indicator;
        });
      for (const variant of ['pills', 'underline', 'default'] as const)
        button(variant, () => {
          d.variant = variant;
        });
    },
    code: "for (const indicator of ['bar', 'dot', 'none'] as const)\n  button(indicator, () => { d.indicator = indicator; });\nfor (const variant of ['pills', 'underline', 'default'] as const)\n  button(variant, () => { d.variant = variant; });",
  },
);
