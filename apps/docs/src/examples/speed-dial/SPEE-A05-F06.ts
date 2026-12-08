import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A05-F06',
  'WCAG 2.2 AA contrast on trigger surface, action buttons & static labels',
  'Trigger, actions and labels meet the contrast of the theme tokens.',
  {
    setup: async ({ d, log }) => {
      d.openDial();
      d.closeOnOutsideClick = false;
      const { contrastRatio } = await import('@warlockcode/warui-themes');
      const { themes } = await import('@warlockcode/warui-themes');
      for (const [name, theme] of Object.entries({
        light: themes.light,
        dark: themes.dark,
      }))
        log(
          `${name}: trigger ${contrastRatio(theme['on-primary'], theme.primary)?.toFixed(1)}:1, labels ${contrastRatio(theme['on-surface'], theme.surface)?.toFixed(1)}:1`,
        );
    },
    code: "d.openDial();\nd.closeOnOutsideClick = false;\nconst { contrastRatio } = await import('@warlockcode/warui-themes');\nconst { themes } = await import('@warlockcode/warui-themes');\nfor (const [name, theme] of Object.entries({ light: themes.light, dark: themes.dark }))\n  log(`${name}: trigger ${contrastRatio(theme['on-primary'], theme.primary)?.toFixed(1)}:1, labels ${contrastRatio(theme['on-surface'], theme.surface)?.toFixed(1)}:1`);",
  },
);
