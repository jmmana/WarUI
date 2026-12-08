import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F02',
  'Light, dark and auto themes',
  'Light, dark and automatic themes switch without reload.',
  {
    setup: async ({ s, log, button, show }) => {
      show();
      for (const theme of ['light', 'dark', 'auto'] as const)
        button(theme, async () => {
          s.theme = theme;
          await s.updateComplete;
          log(`resolved: ${s.resolvedTheme}`);
        });
    },
    code: "show();\nfor (const theme of ['light', 'dark', 'auto'] as const) button(theme, async () => { s.theme = theme; await s.updateComplete; log(`resolved: ${s.resolvedTheme}`); });",
  },
);
