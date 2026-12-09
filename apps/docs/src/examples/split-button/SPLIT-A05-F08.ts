import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A05-F08',
  'Minimum 4.5:1 / 3:1 WCAG contrast across variants, labels & menu items',
  'Every colour intent meets the contrast ratio for text.',
  {
    setup: async ({ log, make }) => {
      const { contrastRatio, themes } =
        await import('@warlockcode/warui-themes');
      for (const color of [
        'primary',
        'neutral',
        'success',
        'warning',
        'danger',
      ] as const) {
        make({ label: color, color });
        log(
          `${color}: ${contrastRatio(themes.light[`on-${color}`], themes.light[color])?.toFixed(1)}:1`,
        );
      }
    },
    code: "const { contrastRatio, themes } = await import('@warlockcode/warui-themes');\nfor (const color of ['primary', 'neutral', 'success', 'warning', 'danger'] as const) {\n  make({ label: color, color });\n  log(`${color}: ${contrastRatio(themes.light[`on-${color}`], themes.light[color])?.toFixed(1)}:1`);\n}",
  },
);
