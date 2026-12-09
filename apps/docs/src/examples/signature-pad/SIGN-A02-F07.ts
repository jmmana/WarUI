import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A02-F07',
  'Themes and dark mode',
  'Ink follows the text colour, so it stays readable in light and dark.',
  {
    setup: ({ s, button }) => {
      s.addStroke([
        [60, 130],
        [120, 40],
        [180, 140],
        [260, 70],
        [340, 120],
        [420, 90],
      ]);
      for (const theme of ['light', 'dark'] as const)
        button(theme, () => {
          s.theme = theme;
        });
    },
    code: "s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]);\nfor (const theme of ['light', 'dark'] as const) button(theme, () => { s.theme = theme; });",
  },
);
