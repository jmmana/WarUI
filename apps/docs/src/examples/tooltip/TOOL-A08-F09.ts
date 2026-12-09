import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F09',
    title: 'Typography and number styling',
    description:
      'Font family, weight, line height and numeric style are tokens, and fontScale scales the rem based sizes. Figures are tabular by default.',
    expectedBehavior:
      'Change the font and the scale. The text changes, stays readable and the figures line up.',
    controls: [
      choice('font', 'Font', 'system', ['system', 'serif', 'monospace']),
      numeric('scale', 'Font scale', 1, 0.5, 3),
    ],
    render(target, { font, scale }) {
      const { button, tip } = demo(target);
      const families: Record<string, string> = {
        serif: 'Georgia, serif',
        monospace: 'ui-monospace, monospace',
      };
      const family = families[String(font)];
      tip(button('Totals'), {
        content: 'Subtotal 1,204.50 · Tax 96.36 · Total 1,300.86',
        fontScale: Number(scale),
        tokens: family ? { '--war-tooltip-font-family': family } : null,
        open: true,
      });
    },
  },
  '<button type="button">Totals</button>',
  [
    ['font-scale', '1.5'],
    ['content', 'Subtotal 1,204.50 · Tax 96.36 · Total 1,300.86'],
  ],
  'war-tooltip {\n  --war-tooltip-font-family: Georgia, serif;\n  --war-tooltip-numeric: tabular-nums;\n}',
);
