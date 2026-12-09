import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A08-F02',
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
