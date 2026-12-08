import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F02',
  'Light, dark and auto themes',
  'Light, dark and auto themes switch immediately.',
  {
    setup: ({ s, button }) => {
      for (const theme of ['auto', 'light', 'dark'] as const)
        button(theme, () => {
          s.theme = theme;
        });
    },
    code: "for (const theme of ['auto', 'light', 'dark'] as const) button(theme, () => { s.theme = theme; });",
  },
);
