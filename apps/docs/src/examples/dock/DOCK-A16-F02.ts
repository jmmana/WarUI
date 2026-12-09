import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A16-F02',
  'Runtime dark theme',
  'The theme can change at any time without losing the layout.',
  {
    setup: ({ s, button }) => {
      for (const theme of ['light', 'dark', 'auto'] as const)
        button(theme, () => {
          s.theme = theme;
        });
    },
    code: "for (const theme of ['light', 'dark', 'auto'] as const)\n  button(theme, () => { s.theme = theme; });",
  },
);
