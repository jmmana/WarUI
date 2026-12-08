import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A08-F02',
  'Light, dark and auto themes',
  'Light, dark and auto themes switch immediately.',
  {
    attributes: [
      ['label', 'Theme'],
      ['prefix', '\ud83c\udfa8'],
    ],
    setup: ({ g, stage, button }) => {
      stage.style.background = 'var(--war-color-surface)';
      for (const theme of ['light', 'dark', 'auto'] as const)
        button(theme, () => {
          g.theme = theme;
        });
    },
    code: "stage.style.background = 'var(--war-color-surface)';\nfor (const theme of ['light', 'dark', 'auto'] as const) button(theme, () => { g.theme = theme; });",
  },
);
