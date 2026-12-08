import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A04-F05',
  'Variants: filled, outlined, minimal',
  'Filled, outlined and minimal looks.',
  {
    setup: ({ s, button }) => {
      for (const variant of ['filled', 'outlined', 'minimal'] as const)
        button(variant, () => {
          s.variant = variant;
        });
    },
    code: "for (const variant of ['filled', 'outlined', 'minimal'] as const) button(variant, () => { s.variant = variant; });",
  },
);
