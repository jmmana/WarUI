import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F07',
    title: 'Brand theming kit',
    description:
      'createTooltipTheme() and the brand property build a full theme from a colour, a radius and a font, check contrast and return plain tokens.',
    expectedBehavior:
      'Type a brand colour and a radius. A themed bubble appears and the contrast checks list every failing pair.',
    controls: [
      {
        name: 'brand',
        label: 'Brand colour (#rrggbb)',
        type: 'text',
        default: '#1e3a8a',
      },
      numeric('radius', 'Radius (px)', 8, 0, 24),
    ],
    render(target, { brand, radius }) {
      const { button, tip, output } = demo(target);
      const tooltip = tip(button('Upgrade'), {
        content: 'Unlock the team plan.',
        brand: JSON.stringify({
          color: String(brand),
          radius: `${Number(radius)}px`,
        }),
        open: true,
      });
      void tooltip.getBrandReport().then((report) => {
        output(
          report?.error
            ? `Invalid brand: ${report.error}`
            : (report?.contrast ?? [])
                .map(
                  (row) =>
                    `${row.pass ? 'pass' : 'FAIL'} ${row.name} ${row.ratio}:1`,
                )
                .join('\n'),
        ).style.whiteSpace = 'pre';
      });
    },
  },
  '<button type="button">Upgrade</button>',
  [
    ['brand', '{"color":"#1e3a8a","radius":"8px"}'],
    ['content', 'Unlock the team plan.'],
  ],
);
