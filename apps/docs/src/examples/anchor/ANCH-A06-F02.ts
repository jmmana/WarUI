import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A06-F02',
  'Light, dark and auto themes',
  'theme is light, dark or automatic.',
  {
    setup: ({ d, button }) => {
      d.style.background = 'var(--war-color-surface)';
      d.style.color = 'var(--war-color-on-surface)';
      for (const theme of ['auto', 'light', 'dark'] as const)
        button(theme, () => {
          d.theme = theme;
        });
    },
    code: "d.style.background = 'var(--war-color-surface)';\nd.style.color = 'var(--war-color-on-surface)';\nfor (const theme of ['auto', 'light', 'dark'] as const)\n  button(theme, () => { d.theme = theme; });",
  },
);
