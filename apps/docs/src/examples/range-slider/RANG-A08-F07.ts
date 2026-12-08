import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A08-F07',
  'Brand theming kit',
  'One brand colour builds a theme with contrast results.',
  {
    setup: async ({ s, log, button }) => {
      const { WarRangeSlider } = await import('@warlockcode/warui');
      for (const color of ['#7c3aed', '#0f766e'])
        button(color, () => {
          s.brand = color;
          const theme = WarRangeSlider.createTheme({ color });
          for (const check of theme.contrast.slice(0, 3))
            log(
              `${check.name}: ${check.ratio.toFixed(2)} ${check.pass ? 'pass' : 'fail'}`,
            );
        });
    },
    code: "const { WarRangeSlider } = await import('@warlockcode/warui');\nfor (const color of ['#7c3aed', '#0f766e']) button(color, () => { s.brand = color; const theme = WarRangeSlider.createTheme({ color }); for (const check of theme.contrast.slice(0, 3)) log(`${check.name}: ${check.ratio.toFixed(2)} ${check.pass ? 'pass' : 'fail'}`); });",
  },
);
