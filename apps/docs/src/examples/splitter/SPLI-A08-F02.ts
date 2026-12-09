import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A08-F02',
  'Light, dark and auto themes',
  'theme follows the page or is set per splitter.',
  {
    setup: ({ s, log, button }) => {
      for (const theme of ['light', 'dark', 'auto'] as const)
        button(theme, async () => {
          s.theme = theme;
          await s.updateComplete;
          log(`resolved ${s.resolvedTheme}`);
        });
    },
    code: "for (const theme of ['light', 'dark', 'auto'] as const) button(theme, async () => { s.theme = theme; await s.updateComplete; log(`resolved ${s.resolvedTheme}`); });",
  },
);
