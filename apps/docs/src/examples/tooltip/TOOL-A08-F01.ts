import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A08-F01',
    title: 'Design tokens',
    description:
      'Every colour, spacing, radius, border, type and elevation detail of the bubble reads a --war-tooltip-* token that cascades from the page, a theme or one element.',
    expectedBehavior:
      'Edit the token values. The bubble restyles live and the token list shows what is in effect.',
    controls: [
      numeric('radius', 'Radius (px)', 8, 0, 24),
      numeric('padding', 'Inline padding (px)', 12, 0, 32),
      choice('background', 'Background', 'default', [
        'default',
        'indigo',
        'green',
      ]),
      check('unstyled', 'Unstyled (drop the default skin)'),
    ],
    render(target, { radius, padding, background, unstyled }) {
      const { button, tip, output } = demo(target);
      const fills: Record<string, string> = {
        indigo: 'oklch(35% 0.12 265)',
        green: 'oklch(38% 0.1 150)',
      };
      const tokens: Record<string, string> = {
        '--war-tooltip-radius': `${Number(radius)}px`,
        '--war-tooltip-padding-inline': `${Number(padding)}px`,
      };
      const fill = fills[String(background)];
      if (fill) {
        tokens['--war-tooltip-background'] = fill;
        tokens['--war-tooltip-color'] = 'oklch(98% 0 0)';
      }
      tip(button('Save draft'), {
        content: 'Saves a copy you can restore later.',
        open: true,
        unstyled: unstyled === true,
        tokens,
      });
      output(
        Object.entries(tokens)
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n'),
      ).style.whiteSpace = 'pre';
    },
  },
  '<button type="button">Save draft</button>',
  [['content', 'Saves a copy you can restore later.']],
  'war-tooltip {\n  --war-tooltip-radius: 8px;\n  --war-tooltip-padding-inline: 12px;\n  --war-tooltip-background: oklch(35% 0.12 265);\n}',
);
