import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { choice, demo } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F08',
    title: 'Colour scales and categorical palettes',
    description:
      'Palettes colour the bubble border and underline the trigger. Colour-blind safe palettes are marked, custom palettes are possible, and the text label always carries the meaning.',
    expectedBehavior:
      'Choose a palette. The border and the trigger underline change and the report names the accents and their contrast.',
    controls: [
      choice('palette', 'Palette', 'okabe-ito', [
        'blues',
        'orange-blue',
        'okabe-ito',
        'brand',
        'custom',
      ]),
    ],
    render(target, { palette }) {
      const { button, tip, output } = demo(target);
      const custom = palette === 'custom';
      const tooltip = tip(button('Revenue'), {
        content: 'Revenue by region, last 30 days.',
        type: 'info',
        palette: custom ? undefined : (palette as 'blues'),
        colorScale: custom
          ? ['oklch(55% 0.2 30)', 'oklch(60% 0.15 250)']
          : null,
        open: true,
      });
      void tooltip.getPaletteReport().then((report) =>
        output(
          report
            ? `${report.kind}, colour-blind safe: ${report.colorBlindSafe}; bubble accent ${report.accent} (${report.accentRatio}:1)`
            : 'No palette applied (custom colours must be hex).',
        ),
      );
    },
  },
  '<button type="button">Revenue</button>',
  [
    ['palette', 'okabe-ito'],
    ['content', 'Revenue by region, last 30 days.'],
  ],
);
