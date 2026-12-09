import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A08-F02',
  'Light, dark and auto themes',
  'theme follows the system, or forces light or dark.',
  {
    setup: async ({ s, log, button }) => {
      for (const theme of ['auto', 'light', 'dark'] as const)
        button(theme, async () => {
          s.theme = theme;
          await s.updateComplete;
          log(`resolved ${s.resolvedTheme}`);
        });
    },
    code: "for (const theme of ['auto', 'light', 'dark'] as const)\n  button(theme, async () => { s.theme = theme; await s.updateComplete; log(`resolved ${s.resolvedTheme}`); });",
  },
);
