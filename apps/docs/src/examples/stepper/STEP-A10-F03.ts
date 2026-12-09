import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A10-F03',
  'Light and Dark Themes',
  'theme forces light or dark.',
  {
    setup: ({ s, log, button }) => {
      const color = () =>
        log(
          getComputedStyle(
            s.shadowRoot!.querySelector('li[data-status=active] .marker')!,
          ).backgroundColor,
        );
      for (const theme of ['light', 'dark'] as const)
        button(theme, async () => {
          s.theme = theme;
          await s.updateComplete;
          log(s.resolvedTheme);
          color();
        });
    },
    code: "const color = () => log(getComputedStyle(s.shadowRoot!.querySelector('li[data-status=active] .marker')!).backgroundColor);\nfor (const theme of ['light', 'dark'] as const) button(theme, async () => { s.theme = theme; await s.updateComplete; log(s.resolvedTheme); color(); });",
  },
);
